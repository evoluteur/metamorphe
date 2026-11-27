// Routes for the Designer
// - the objects and fields are edited w/ the standard views (model-driven,
//   see the models "object" and "field"); the JSON editor edits a whole model
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import Spinner from "components/ui/Spinner/Spinner";
import Designer from "pages/Designer/Designer";

// - the editor (CodeMirror) is only loaded when a model is edited
const ModelEdit = lazy(() => import("pages/Designer/ModelEdit/ModelEdit"));
// - documentation of the models and of the database
const Specs = lazy(() => import("pages/Designer/Specs/Specs"));
// - OpenAPI spec generated from the models
const OpenApi = lazy(() => import("pages/Designer/OpenApi/OpenApi"));
// - model for a table that is already in the database
const MapTable = lazy(() => import("pages/Designer/MapTable/MapTable"));
// - graph of the objects of a world (d3)
const Network = lazy(
  () => import("components/views/analytics/Network/Network"),
);

const DesignerRoutes = () => (
  <Routes>
    <Route path="/" element={<Designer />} />
    <Route
      path="/specs"
      element={
        <Suspense fallback={<Spinner />}>
          <Specs />
        </Suspense>
      }
    />
    <Route
      path="/openapi"
      element={
        <Suspense fallback={<Spinner />}>
          <OpenApi />
        </Suspense>
      }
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
