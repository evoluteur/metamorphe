// #region ---------------- Imports ----------------
import { useState, useEffect, type ReactNode, type ChangeEvent } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "components/ui/Icon/Icon";
import { getModel } from "utils/moMa";
import { useCan } from "utils/session";
import { chartCountFields, fieldInCharts, fieldTypes as ft } from "utils/dico";
import { views } from "utils/dicoViews";
import { childObjects } from "components/shell/SideBar/appMenus";
import { capitalize } from "utils/format";
import { lcWrite, lcRead } from "utils/localStorage";
import ErrorBoundary from "components/ErrorBoundary";
import { i18n_actions as i18n, i18n_charts } from "i18n/i18n";
import ViewHeader from "components/views/ViewHeader/ViewHeader";
import Chart from "components/views/analytics/Charts/Chart";
import SearchBox from "./SearchBox";
import Activity from "./Activity";
import Picks from "./Picks";
import InvalidRoute from "./InvalidRoute";
import type { Model } from "types/model";
// #endregion

import "./Overview.scss";

// - link to a view of the object (outside the component: not re-created
//   on every render)
const ViewLink = ({
  urlBegin,
  id,
  label,
  icon,
}: {
  urlBegin: string;
  id: string;
  label: string;
  icon: string;
}): ReactNode => (
  <Link to={urlBegin + id}>
    <Icon name={icon} theme="light" />
    <span>{label}</span>
  </Link>
);

const Actions = ({
  model: m,
  urlBegin,
  canWrite,
}: {
  model: Model;
  urlBegin: string;
  canWrite: boolean;
}) => (
  <div className="ovw-actions">
    <div>
      <ViewLink urlBegin={urlBegin} {...views.list} />
      <ViewLink urlBegin={urlBegin} {...views.cards} />
    </div>
    <div>
      {!m.noCharts && <ViewLink urlBegin={urlBegin} {...views.charts} />}
      {!m.noStats && <ViewLink urlBegin={urlBegin} {...views.stats} />}
    </div>
    {canWrite && !m.readOnly && (
      <div>
        <ViewLink
          urlBegin={urlBegin}
          id="edit/0"
          label={"New " + m.name}
          icon="add"
        />
      </div>
    )}
  </div>
);

const Overview = () => {
  const { entity } = useParams<{ entity: string }>();
  const m = getModel(entity);
  const canWrite = useCan("editor");
  const title = capitalize(m?.namePlural) + " " + i18n.overview;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = title;
  }, [title]);

  // - graph: of this object or of one of its children (ex: the sets of the
  //   workouts), picked in a dropdown; the fields adapt to it
  const chartObjects = m ? [m, ...childObjects(m.id)] : [];
  const lcObjKey = `../${entity}-overview-chart-object`;
  const [chartEntity, setChartEntity] = useState<string>(
    () => lcRead(lcObjKey) || entity || "",
  );
  const curModel =
    chartObjects.find((o) => o.id === chartEntity) || m || undefined;
  const curEntity = curModel?.id || entity || "";
  // - field picked: kept for each object of the graph
  const lcKeyOf = (oid: string) =>
    oid === entity
      ? `../${entity}-overview-chart`
      : `../${entity}-overview-chart-${oid}`;
  const [pickedFid, setPickedFid] = useState<string | null>(() =>
    lcRead(lcKeyOf(curEntity)),
  );
  // - fields of the graph, and the number of records of each collection
  //   (ex: the albums of the artists)
  const chartFields = [
    ...(curModel?.fields.filter(fieldInCharts) || []),
    ...chartCountFields(curModel, (t) => i18n_charts.countOf.replace("{0}", t)),
  ];
  // - default graph: the first list of values, else the first number, else
  //   the first field of the charts
  const defaultChartField =
    chartFields.find((f) => f.type === ft.lov) ||
    chartFields.find(
      (f) => f.type === ft.int || f.type === ft.dec || f.type === ft.money,
    ) ||
    chartFields[0];
  const chartField =
    chartFields.find((f) => f.id === pickedFid) || defaultChartField;

  if (m === null) {
    return <InvalidRoute entity={entity} />;
  } else {
    const chartFieldChanged = (evt: ChangeEvent<HTMLSelectElement>) => {
      const fid = evt.currentTarget.value;
      lcWrite(lcKeyOf(curEntity), fid);
      setPickedFid(fid);
    };
    const chartObjectChanged = (evt: ChangeEvent<HTMLSelectElement>) => {
      const oid = evt.currentTarget.value;
      lcWrite(lcObjKey, oid);
      setChartEntity(oid);
      setPickedFid(lcRead(lcKeyOf(oid)));
    };

    const urlBegin = `../${entity}/`;

    const placeHolder = i18n.searchX.replace("{0}", m.namePlural);
    const body = (
      <div className="ovw-body">
        <Actions model={m} urlBegin={urlBegin} canWrite={canWrite} />
        <SearchBox entity={entity as string} placeHolder={placeHolder} />
        <Picks entity={entity as string} />
        <div className="ovw-text"></div>
        <div className="cols-2">
          <Activity entity={entity as string} />
          {!m.noCharts && (
            <ErrorBoundary>
              <div className="ovw-chart">
                {chartField && (
                  <Chart
                    key={curEntity}
                    entity={curEntity}
                    field={chartField}
                    title=""
                    chartType="pie"
                    size="small"
                    className="panel"
                  />
                )}
                <div className="ovw-chart-pickers">
                  {chartObjects.length > 1 && (
                    <select
                      value={curEntity}
                      onChange={chartObjectChanged}
                      className="form-control"
                      aria-label={i18n.object}
                    >
                      {chartObjects.map((o) => (
                        <option key={o.id} value={o.id}>
                          {capitalize(o.namePlural || o.title || o.id)}
                        </option>
                      ))}
                    </select>
                  )}
                  <select
                    value={chartField?.id || ""}
                    onChange={chartFieldChanged}
                    className="form-control"
                    aria-label={i18n.field}
                  >
                    {chartFields.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </ErrorBoundary>
          )}
        </div>
      </div>
    );

    return (
      <div className="evol-overview">
        <ViewHeader entity={entity as string} title={title} view="overview" />
        {body}
      </div>
    );
  }
};

export default Overview;
