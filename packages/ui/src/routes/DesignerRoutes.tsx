// Routes for the Designer
// - the objects and fields are edited w/ the standard views (model-driven,
//   see the models "object" and "field"); the JSON editor edits a whole model
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import Spinner from "components/ui/Spinner/Spinner";
import Designer from "pages/Designer/Designer";

// - the editor (CodeMirror) is only loaded when a model is edited
const ModelEdit = lazy(() => import("pages/Designer/ModelEdit/ModelEdit"));

const DesignerRoutes = () => (
  <Routes>
    <Route path="/" element={<Designer />} />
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
