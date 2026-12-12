// Evolutility-UI-React :: /views/custom/CustomViewPage.tsx

// Custom view of several records ("/{entity}/v/{viewId}"):
// - Handful: the records checked in a list ("?ids=1,2,3", 2 to 10),
// - Many: the records of the list, w/ the shell of List and Cards: count in
//   the header, the same filters bar (search, filters), pages (search,
//   filters, order and page in the url); the view can ask for others too
//   (evol.setQuery, ex: another order).
// Changes asked by the view (evol.update) are saved at once.

// https://github.com/evoluteur/evolutility-ui-react
// (c) 2026 Olivier Giulieri

import { useCallback, useMemo, type MouseEvent } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useMany, useOne, useSome } from "dao/queries";
import { i18n_errors } from "i18n/i18n";
import { capitalize, toRecordId } from "utils/format";
import { getModel, useModelsVersion } from "utils/moMa";
import { getPageSize } from "utils/pageSize";
import { useCan } from "utils/session";
import url from "utils/url";
import {
  handfulIds,
  viewKindOf,
  viewKinds,
  viewQuerySearch,
  type ViewDef,
} from "utils/customViews";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import FiltersBar from "components/views/many/shared/FiltersBar/FiltersBar";
import Pagination from "components/views/many/shared/Pagination/Pagination";
import {
  clickedPage,
  pageRangeText,
  queryWithPage,
} from "components/views/many/shared/Pagination/paging";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import CustomView from "./CustomView";
import { useViewUpdate } from "./useViewUpdate";
import type { ManyQueryOptions } from "types/api";
import type { Model, RecordData } from "types/model";

interface BodyProps {
  def: ViewDef;
  model: Model;
  canEdit: boolean;
  /** "v/{viewId}": the view in the url and the views menu */
  view: string;
  title: string;
}

const none: RecordData[] = [];

// - records the view can show, and change
const Body = ({
  def,
  model,
  canEdit,
  records,
  extra,
  onQuery,
}: BodyProps & {
  records: RecordData[];
  extra?: Parameters<typeof CustomView>[0]["extra"];
  onQuery?: (query: unknown) => void;
}) => {
  const onUpdate = useViewUpdate(model, records, canEdit);
  const all = useMemo(() => ({ canEdit, ...extra }), [canEdit, extra]);
  return (
    <CustomView
      def={def}
      model={model}
      records={records}
      extra={all}
      onUpdate={onUpdate}
      onQuery={onQuery}
    />
  );
};

// - Handful: the records in the url
const Handful = (props: BodyProps) => {
  const [searchParams] = useSearchParams();
  const ids = useMemo(
    () => handfulIds(searchParams.get("ids")).map(toRecordId),
    [searchParams],
  );
  const { data, isLoading, error } = useSome(props.model.id, ids);
  return (
    <>
      <ViewHeader
        entity={props.model.id}
        title={props.title}
        view={props.view}
      />
      {isLoading ? (
        <Spinner />
      ) : error ? (
        <Alert title={i18n_errors.serverError} message={error.message} />
      ) : (
        <Body {...props} records={data || none} />
      )}
    </>
  );
};

// - Many: the records of the list (query in the url), in the shell of
//   List and Cards (count, filters bar, pages)
const Many = (props: BodyProps) => {
  const { model, view, title } = props;
  const { search } = useLocation();
  const navigate = useNavigate();
  const pageSize = getPageSize();
  const query = useMemo(
    () => (url.parseQuery(search) || {}) as ManyQueryOptions,
    [search],
  );
  const { data, isPending, error } = useMany(model.id, query);
  const total = data?.fullCount ?? 0;
  const totalAll = data?.totalAll;
  const pageIndex =
    total > pageSize ? parseInt(String(query.page), 10) || 0 : 0;
  const extra = useMemo(
    () => ({ query, total, pageSize }),
    [query, total, pageSize],
  );
  const clickPagination = useCallback(
    (evt: MouseEvent<HTMLElement>) =>
      navigate(
        `../${model.id}/${view}?` +
          url.querySearch(
            queryWithPage(
              query,
              clickedPage(evt.currentTarget.textContent, query),
            ),
          ),
      ),
    [navigate, model.id, view, query],
  );
  return (
    <>
      <ViewHeader
        entity={model.id}
        title={title}
        // - filtered: matching / all ("8 / 19")
        count={totalAll !== undefined ? `${total} / ${totalAll}` : total}
        view={view}
        params={search}
      />
      <FiltersBar
        key={model.id}
        entity={model.id}
        model={model}
        view={view}
        query={query}
      />
      {isPending ? (
        <Spinner />
      ) : error ? (
        <Alert title={i18n_errors.serverError} message={error.message} />
      ) : (
        <>
          <Body
            {...props}
            records={data?.rows || none}
            extra={extra}
            onQuery={(q) => navigate({ search: viewQuerySearch(model, q) })}
          />
          {total > pageSize && (
            <Pagination
              count={data?.rows.length || 0}
              fullCount={total}
              onClick={clickPagination}
              pageIndex={pageIndex}
              summary={pageRangeText(
                pageIndex,
                pageSize,
                total,
                model.namePlural,
              )}
            />
          )}
        </>
      )}
    </>
  );
};

const CustomViewPage = () => {
  const { entity, viewId = "" } = useParams<{
    entity: string;
    viewId: string;
  }>();
  useModelsVersion();
  const model = getModel(entity);
  const canEdit = useCan("editor") && !model?.readOnly && !model?.dataSource;
  const { data, isLoading, error } = useOne("view", toRecordId(viewId));
  const def = data as ViewDef | null | undefined;
  const title = def?.label || capitalize(model?.namePlural || "");

  const view = "v/" + viewId;
  const header = (
    <ViewHeader entity={entity as string} title={title} view={view} />
  );
  const body = () => {
    if (!model) {
      return (
        <Alert
          title={i18n_errors.error}
          message={i18n_errors.badEntity.replace("{0}", String(entity))}
        />
      );
    }
    if (isLoading) {
      return (
        <>
          {header}
          <Spinner />
        </>
      );
    }
    if (error) {
      return (
        <>
          {header}
          <Alert title={i18n_errors.serverError} message={error.message} />
        </>
      );
    }
    const kind = def ? viewKindOf(def) : 0;
    // - a view of another object, or of one record: not here
    if (
      !def ||
      (def.entity && def.entity !== model.id) ||
      kind === viewKinds.one
    ) {
      return (
        <>
          {header}
          <Alert
            title={i18n_errors.error}
            message={i18n_errors.badView.replace("{0}", viewId)}
          />
        </>
      );
    }
    // - Handful and Many have their header (Many: w/ the count)
    const props = { def, model, canEdit, view, title };
    return kind === viewKinds.handful ? (
      <Handful {...props} />
    ) : (
      <Many {...props} />
    );
  };

  return <div className={`evol-many model_${entity}`}>{body()}</div>;
};

export default CustomViewPage;
