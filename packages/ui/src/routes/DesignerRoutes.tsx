// Routes for the Designer
// - the objects and fields are edited w/ the standard views (model-driven,
//   see the models "object" and "field"); the JSON editor edits a whole model
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Spinner from "components/ui/Spinner/Spinner";
import Designer from "pages/Designer/Designer";

// - the editor (CodeMirror) is only loaded when a model is edited
const ModelEdit = lazy(() => import("pages/Designer/ModelEdit/ModelEdit"));
// - export of the models or of the data (objects to choose, preview)
const Export = lazy(() => import("pages/Designer/Export/Export"));
// - model for a table that is already in the database
const MapTable = lazy(() => import("pages/Designer/MapTable/MapTable"));
// - moved to the Admin section (w/ the world in the url: "?world=music")
const ToAdminNetwork = () => (
  <Navigate to={"/admin/network" + useLocation().search} replace />
);

const DesignerRoutes = () => (
  <Routes>
    <Route path="/" element={<Designer />} />
    {/* - moved to the Admin section */}
    <Route path="/specs" element={<Navigate to="/admin/specs" replace />} />
    <Route path="/openapi" element={<Navigate to="/admin/openapi" replace />} />
    <Route
      path="/map-table"
      element={
        <Suspense fallback={<Spinner />}>
          <MapTable />
        </Suspense>
      }
    />
    <Route
      path="/export/models"
      element={
        <Suspense fallback={<Spinner />}>
          <Export key="models" kind="models" />
        </Suspense>
      }
    />
    <Route
      path="/export/data"
      element={
        <Suspense fallback={<Spinner />}>
          <Export key="data" kind="data" />
        </Suspense>
      }
    />
    <Route path="/network" element={<ToAdminNetwork />} />
    <Route
      path="/:id"
      element={
        <Suspense fallback={<Spinner />}>
          <ModelEdit />
        </Suspense>
      }
    />
  </Routes>
);

export default DesignerRoutes;
