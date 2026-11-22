// Routes for Evolutility views
import { lazy, Suspense, type ReactNode } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import config from "config";
import Spinner from "components/ui/Spinner/Spinner";
import { useCan } from "utils/session";

import One from "components/views/one/One";
import Many from "components/views/many/Many";

// - views w/ charts (nivo) and less used views: loaded when needed
const MassUpdate = lazy(
  () => import("components/views/many/MassUpdate/MassUpdate"),
);
const Stats = lazy(() => import("components/views/analytics/Stats/Stats"));
const Charts = lazy(() => import("components/views/analytics/Charts/Charts"));
const Network = lazy(
  () => import("components/views/analytics/Network/Network"),
);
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

// - views which need the editor role (others go back to the list)
const RequireEditor = ({ children }: { children: ReactNode }) => {
  const canWrite = useCan("editor");
  const { entity } = useParams();
  return canWrite ? children : <Navigate to={`../${entity}/list`} replace />;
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
    <Route path="/:entity/:view/:id" element={<OneRoute />} />
    <Route path="/:entity/:view" element={<Many />} />
    <Route
      path="/:entity/massupdate"
      element={<RequireEditor>{later(<MassUpdate />)}</RequireEditor>}
    />
    <Route path="/:entity/charts" element={later(<Charts />)} />
    <Route path="/:entity/network" element={later(<Network />)} />
    <Route path="/:entity/stats" element={later(<Stats />)} />
    {config.withActivity && (
      <Route path="/:entity/activity" element={later(<Activity />)} />
    )}
  </Routes>
);

export default EvolRoutes;
