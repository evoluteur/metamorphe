/* eslint-disable react-hooks/exhaustive-deps */
/*
	Evolutility-UI-React :: /views/many.tsx

	Super-class for most Views for Many (List, Cards but not Charts).

	https://github.com/evoluteur/evolutility-ui-react
	(c) 2026 Olivier Giulieri
*/

// #region ---------------- Imports ----------------
import { getPageSize } from "utils/pageSize";
import { useEffect, useMemo, useCallback, type MouseEvent } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";

import { i18n_msg, i18n_errors } from "i18n/i18n";
import url from "utils/url";
import { clearFilters, filterFields, parseFilters } from "utils/advancedFilter";
import { capitalize } from "utils/format";
import { getModel, useModelsVersion } from "utils/moMa";
import { useMany } from "dao/queries";
import Spinner from "components/ui/Spinner/Spinner";
import Alert from "components/ui/Alert/Alert";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import InvalidRoute from "components/views/comfort/Overview/InvalidRoute";
import ErrorBoundary from "components/ErrorBoundary";
import List from "./List/List";
import Cards from "./Cards/Cards";
import Pagination from "./shared/Pagination/Pagination";
import {
  clickedPage,
  pageRangeText,
  queryWithPage,
} from "./shared/Pagination/paging";
import EmptyState from "./shared/EmptyState/EmptyState";
import FiltersBar from "./shared/FiltersBar/FiltersBar";
import type { ManyQueryOptions } from "types/api";
// #endregion

import "./Many.scss";

const Many = () => {
  // - records per page (Preferences)
  const pageSize = getPageSize();
  const { entity, view } = useParams<{ entity: string; view: string }>();
  const { search } = useLocation();
  const navigate = useNavigate();
  // - re-render when the models change (ex: "List and Cards fields")
  useModelsVersion();
  const model = getModel(entity);
  const title =
    view === "cards"
      ? i18n_msg.cardsTitle.replace("{0}", capitalize(model?.namePlural || ""))
      : model?.title || capitalize(model?.namePlural);

  const query = useMemo(
    () => (url.parseQuery(search) || {}) as ManyQueryOptions,
    [search],
  );

  // - sort from the url ("?order=title.desc"), first field by default
  const [orderField, orderDirection] = String(query.order || "").split(".");
  const sortField = query.order ? orderField : model?.fields?.[0]?.id;
  const sortDirection = query.order ? orderDirection || "asc" : "asc";

  const { data, isPending, error } = useMany(entity as string, query);
  const rows = data && data.entity === entity ? data.rows : null;
  const paginationCount =
    data && data.entity === entity ? data.fullCount : null;
  // - all the records (w/ filters or search only)
  const totalAll = data && data.entity === entity ? data.totalAll : undefined;

  let pageIndex = 0;
  if (paginationCount && paginationCount > pageSize) {
    pageIndex = parseInt(String(query?.page), 10) || 0;
  }

  useEffect(() => {
    document.title = title || "";
  }, [title]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [entity, search]);

  const onClickSort = useCallback(
    (evt: MouseEvent<HTMLElement>) => {
      const fid = evt.currentTarget.id;
      let direc;
      if (sortField === fid) {
        direc = sortDirection === "asc" ? "desc" : "asc";
      } else {
        // - favorites: first click puts them first
        direc = fid === "_favorite" ? "desc" : "asc";
      }
      const newQuery: ManyQueryOptions = {
        ...query,
        order: fid + "." + direc,
        page: 0,
      };
      navigate(`../${entity}/${view}?` + url.querySearch(newQuery));
    },
    [entity, query, view, sortField, sortDirection],
  );

  const clickPagination = useCallback(
    (evt: MouseEvent<HTMLElement>) => {
      const pageIdx = clickedPage(evt.currentTarget.textContent, query);
      navigate(
        `../${entity}/${view}?` +
          url.querySearch(queryWithPage(query, pageIdx)),
      );
    },
    [entity, query, view],
  );

  // - range of the page, beside the pages ("351 to 400 of 500 contacts")
  const pageRange = () =>
    pageRangeText(
      pageIndex,
      pageSize,
      paginationCount || 0,
      model?.namePlural || "",
    );

  const body = () => {
    if (!model) {
      return <InvalidRoute entity={entity} />;
    }
    if (error) {
      return <Alert title={i18n_errors.error} message={error.message} />;
    }
    if (isPending || !rows) {
      return <Spinner />;
    }
    if (rows.length === 0) {
      return (
        <EmptyState
          model={model}
          hasFilters={
            !!query.search ||
            parseFilters(query, filterFields(model)).length > 0
          }
          totalAll={totalAll}
          onClearFilters={() =>
            navigate(
              `../${entity}/${view}?` + url.querySearch(clearFilters(query)),
            )
          }
        />
      );
    }
    const viewProps = {
      entity: entity as string,
      model,
      data: rows,
      onClickSort,
      sortField,
      sortDirection,
    };
    return (
      <ErrorBoundary>
        {view === "list" ? <List {...viewProps} /> : <Cards {...viewProps} />}
        {!!paginationCount && paginationCount > pageSize && (
          <Pagination
            count={rows.length}
            fullCount={paginationCount || 0}
            onClick={clickPagination}
            pageIndex={pageIndex}
            summary={pageRange()}
          />
        )}
      </ErrorBoundary>
    );
  };

  return (
    <div className={"evol-many model_" + entity}>
      {model && (
        <ViewHeader
          entity={entity as string}
          title={title}
          count={
            // - filtered: matching / all ("8 / 19")
            totalAll !== undefined
              ? `${paginationCount ?? 0} / ${totalAll}`
              : paginationCount
          }
          view={view}
          params={search}
        />
      )}
      {model && (
        <FiltersBar
          key={entity}
          entity={entity as string}
          model={model}
          view={view as string}
          query={query}
        />
      )}
      {body()}
    </div>
  );
};

export default Many;
