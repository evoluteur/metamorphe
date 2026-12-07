// Metamorphe
// https://github.com/evoluteur/metamorphe
// (c) 2026 Olivier Giulieri

import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import classnames from "classnames";
import { ToastContainer, Slide } from "react-toastify";
import config from "config";
import queryClient from "dao/queryClient";
import { lcRead, lcWrite } from "utils/localStorage";
import { evoPath } from "utils/format";

import SideBar from "components/shell/SideBar/SideBar";
import TopBar from "components/shell/TopBar/TopBar";
import NewRecordPanel from "components/shell/NewRecordPanel/NewRecordPanel";
import Footer from "components/shell/Footer/Footer";
import ChatPanel, {
  useChatPanelShown,
} from "components/shell/ChatPanel/ChatPanel";
import { useChatPanel } from "utils/chatPanel";
import ErrorBoundary from "components/ErrorBoundary";

import AuthGate from "components/shell/AuthGate/AuthGate";
import Home from "pages/Home/Home";
import Login from "pages/Login/Login";
import PageNotFound from "pages/PageNotFound/PageNotFound";
import DemoRoutes from "routes/DemoRoutes";
import Alert from "components/ui/Alert/Alert";
import Spinner from "components/ui/Spinner/Spinner";
import RequireRole from "components/shell/RequireRole/RequireRole";
import { i18n_errors } from "i18n/i18n";
import { modelsError, useModelsVersion } from "utils/moMa";

import "./App.scss";
import "./App-custom.scss";
import "react-toastify/ReactToastify.css";
import "rc-tooltip/assets/bootstrap_white.css";
import "components/ui/global.scss";

const baseName = config.baseName || "/";

// - documentation and Designer: loaded when needed
const DocRoutes = lazy(() => import("routes/DocRoutes"));
const DesignerRoutes = lazy(() => import("routes/DesignerRoutes"));
const Chat = lazy(() => import("pages/Chat/Chat"));
const Import = lazy(() => import("pages/Import/Import"));
const Users = lazy(() => import("pages/Users/Users"));
const Admin = lazy(() => import("pages/Admin/Admin"));
// - documentation of the models and of the database, OpenAPI spec
const Specs = lazy(() => import("pages/Designer/Specs/Specs"));
const OpenApi = lazy(() => import("pages/Designer/OpenApi/OpenApi"));
// - graph of the objects of a world and of their links (d3)
const Network = lazy(
  () => import("components/views/analytics/Network/Network"),
);
const Dashboards = lazy(() => import("pages/Dashboards/Dashboards"));
const Graph = lazy(() => import("pages/Dashboards/Graph"));
const Dashboard = lazy(() => import("pages/Dashboards/Dashboard"));
const Preferences = lazy(() => import("pages/Preferences/Preferences"));
const Profile = lazy(() => import("pages/Profile/Profile"));
const Setup = lazy(() => import("pages/Setup/Setup"));

// - login page for anonymous visitors (when the server allows them)
const LoginRoute = () => {
  const navigate = useNavigate();
  return <Login onLogin={() => navigate("/")} />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<LoginRoute />} />
    <Route
      path="/docs/*"
      element={
        <Suspense fallback={<Spinner />}>
          <DocRoutes />
        </Suspense>
      }
    />
    <Route path={`/${evoPath}/*`} element={<DemoRoutes />} />
    <Route
      path="/chat"
      element={
        <Suspense fallback={<Spinner />}>
          <Chat />
        </Suspense>
      }
    />
    <Route
      path="/profile"
      element={
        <Suspense fallback={<Spinner />}>
          <Profile />
        </Suspense>
      }
    />
    <Route
      path="/preferences"
      element={
        <Suspense fallback={<Spinner />}>
          <Preferences />
        </Suspense>
      }
    />
    <Route
      path="/dashboards"
      element={
        <Suspense fallback={<Spinner />}>
          <Dashboards />
        </Suspense>
      }
    />
    <Route
      path="/dashboards/graph/:world?/:object?/:field?"
      element={
        <Suspense fallback={<Spinner />}>
          <Graph />
        </Suspense>
      }
    />
    <Route
      path="/dashboards/:id"
      element={
        <Suspense fallback={<Spinner />}>
          <Dashboard />
        </Suspense>
      }
    />
    <Route
      path="/admin"
      element={
        <RequireRole role="admin">
          <Suspense fallback={<Spinner />}>
            <Admin />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/admin/specs"
      element={
        <RequireRole role="admin">
          <Suspense fallback={<Spinner />}>
            <Specs />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/admin/network"
      element={
        <RequireRole role="admin">
          <Suspense fallback={<Spinner />}>
            <Network />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/admin/openapi"
      element={
        <RequireRole role="admin">
          <Suspense fallback={<Spinner />}>
            <OpenApi />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/users"
      element={
        <RequireRole role="admin">
          <Suspense fallback={<Spinner />}>
            <Users />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/import"
      element={
        <RequireRole role="designer">
          <Suspense fallback={<Spinner />}>
            <Import />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/import/sheet"
      element={
        <RequireRole role="designer">
          <Suspense fallback={<Spinner />}>
            <Import key="sheet" source="sheet" />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/setup"
      element={
        <RequireRole role="designer">
          <Suspense fallback={<Spinner />}>
            <Setup />
          </Suspense>
        </RequireRole>
      }
    />
    <Route
      path="/designer/*"
      element={
        <RequireRole role="designer">
          <Suspense fallback={<Spinner />}>
            <DesignerRoutes />
          </Suspense>
        </RequireRole>
      }
    />
    <Route path="*" element={<PageNotFound />} />
  </Routes>
);

// - the page, w/ the chat panel (inline: the page gets narrower)
const Shell = () => {
  // - sidebar collapsed or not, kept in the browser
  const [isCollapsed, setIsCollapsed] = useState(
    () => lcRead("nav-collapsed") === "1",
  );
  const chatShown = useChatPanelShown();
  const { mode } = useChatPanel();
  useModelsVersion(); // - re-render when models change (or fail to load)

  const onClickToggle = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    try {
      lcWrite("nav-collapsed", next ? "1" : "0");
    } catch {
      // - no storage (private mode...): kept until reload
    }
  };

  const css = classnames("app", {
    "side-collapsed": isCollapsed,
    "chat-inline": chatShown && mode === "inline",
  });

  return (
    <div className={css} data-testid="app">
      <AuthGate>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <TopBar />
                <SideBar
                  collapsed={isCollapsed}
                  onClickToggle={onClickToggle}
                />
              </>
            }
          />
        </Routes>
        <div className="page-content" role="main">
          {modelsError && (
            <Alert title={i18n_errors.modelsError} message={modelsError} />
          )}
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </div>
        <NewRecordPanel />
        <ChatPanel />
        <Footer />
      </AuthGate>
      <ToastContainer autoClose={2000} transition={Slide} />
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter basename={baseName}>
      <Shell />
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
