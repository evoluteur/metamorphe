// Routes for the Designer
// - the objects and fields are edited w/ the standard views (model-driven,
//   see the models "object" and "field"); the JSON editor edits a whole model
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Spinner from "components/ui/Spinner/Spinner";
import Designer from "pages/Designer/Designer";

// - the editor (CodeMirror) is only loaded when a model is edited
const ModelEdit = lazy(() => import("pages/Designer/ModelEdit/ModelEdit"));
// - model for a table that is already in the database
const MapTable = lazy(() => import("pages/Designer/MapTable/MapTable"));
// - graph of the objects of a world (d3)
const Network = lazy(
  () => import("components/views/analytics/Network/Network"),
);

const DesignerRoutes = () => (
  <Routes>
    <Route path="/" element={<Designer />} />
    {/* - moved to the Admin section */}
    <Route path="/specs" element={<Navigate to="/admin/specs" replace />} />
    <Route
      path="/openapi"
      element={<Navigate to="/admin/openapi" replace />}
    />
    <Route
      path="/map-table"
      element={
        <Suspense fallback={<Spinner />}>
          <MapTable />
        </Suspense>
      }
    />
    <Route
      path="/network"
      element={
        <Suspense fallback={<Spinner />}>
          <Network />
        </Suspense>
      }
    />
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
