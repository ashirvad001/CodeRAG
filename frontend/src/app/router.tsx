import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { Landing } from "../pages/Landing";
import { Overview } from "../pages/Overview";
import { Assistant } from "../pages/Assistant";
import { Files } from "../pages/Files";
import { IndexStatus } from "../pages/IndexStatus";
import { Settings } from "../pages/Settings";
import { LoadingState } from "../components/ui/LoadingState";

// Route-level code splitting for heavy visualizations per §23 & §39
const Architecture = lazy(() =>
  import("../pages/Architecture").then((m) => ({ default: m.Architecture }))
);
const Retrieval = lazy(() =>
  import("../pages/Retrieval").then((m) => ({ default: m.Retrieval }))
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <Landing />,
      },
      {
        path: "repository/:repoId",
        element: <Overview />,
      },
      {
        path: "repository/:repoId/chat",
        element: <Assistant />,
      },
      {
        path: "repository/:repoId/files",
        element: <Files />,
      },
      {
        path: "repository/:repoId/architecture",
        element: (
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center">
                <LoadingState title="Loading relationship graph..." />
              </div>
            }
          >
            <Architecture />
          </Suspense>
        ),
      },
      {
        path: "repository/:repoId/retrieval",
        element: (
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center">
                <LoadingState title="Loading retrieval telemetry..." />
              </div>
            }
          >
            <Retrieval />
          </Suspense>
        ),
      },
      {
        path: "repository/:repoId/index",
        element: <IndexStatus />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
