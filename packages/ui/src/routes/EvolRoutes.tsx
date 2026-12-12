// Routes for Evolutility views
import { lazy, Suspense, type ReactNode } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import config from "config";
import Spinner from "components/ui/Spinner/Spinner";
import { useCan } from "utils/session";

import One from "components/views/one/One";
import Many from "components/views/many/Many";
import CustomViewPage from "components/views/custom/CustomViewPage";

// - views w/ charts (nivo) and less used views: loaded when needed
const MassUpdate = lazy(
  () => import("components/views/many/MassUpdate/MassUpdate"),
);
const Stats = lazy(() => import("components/views/analytics/Stats/Stats"));
const Charts = lazy(() => import("components/views/analytics/Charts/Charts"));
const Calendar = lazy(() => import("components/views/many/Calendar/Calendar"));
const Compare = lazy(() => import("components/views/handful/compare/Compare"));
const Graph = lazy(() => import("pages/Dashboards/Graph"));

// - view "Graph" of an object (the page Graph for this object only)
const GraphRoute = () => {
  const { entity } = useParams();
  return <Graph key={entity} entity={entity} />;
};
const Overview = lazy(
  () => import("components/views/comfort/Overview/Overview"),
);
const Activity = lazy(
  () => import("components/views/comfort/Activity/Activity"),
);

const later = (view: ReactNode) => (
  <Suspense fallback={<Spinner />}>{view}</Suspense>
);

// - Browse or Edit: Edit needs the editor role (others see Browse, or the
//   list for a new record)
const OneRoute = () => {
  const { entity, view, id } = useParams();
  const canWrite = useCan("editor");
  if (view === "edit" && !canWrite) {
    return (
      <Navigate
        to={
          id && id !== "0" ? `../${entity}/browse/${id}` : `../${entity}/list`
        }
        replace
      />
    );
  }
  return <One />;
};

// - views which need the admin role (others go back to the list)
const RequireAdmin = ({ children }: { children: ReactNode }) => {
  const isAdmin = useCan("admin");
  const { entity } = useParams();
  return isAdmin ? children : <Navigate to={`../${entity}/list`} replace />;
};

const EvolRoutes = () => (
  <Routes>
    <Route
      path="/:entity/"
      element={
        config.entityRoot === "overview" ? (
          later(<Overview />)
        ) : (
          <Navigate to="list" replace />
        )
      }
    />
    <Route path="/:entity/overview" element={later(<Overview />)} />
    {/* - custom view of a record (model "view") */}
    <Route path="/:entity/v/:viewId/:id" element={<One />} />
    {/* - custom view of several records: Handful or Many */}
    <Route path="/:entity/v/:viewId" element={<CustomViewPage />} />
    <Route path="/:entity/:view/:id" element={<OneRoute />} />
    <Route path="/:entity/:view" element={<Many />} />
    <Route
      path="/:entity/massupdate"
      element={<RequireAdmin>{later(<MassUpdate />)}</RequireAdmin>}
    />
    <Route path="/:entity/charts" element={later(<Charts />)} />
    <Route path="/:entity/calendar" element={later(<Calendar />)} />
    <Route path="/:entity/compare" element={later(<Compare />)} />
    <Route path="/:entity/graph/:field?" element={later(<GraphRoute />)} />
    <Route path="/:entity/stats" element={later(<Stats />)} />
    {config.withActivity && (
      <Route path="/:entity/activity" element={later(<Activity />)} />
    )}
  </Routes>
);

export default EvolRoutes;
