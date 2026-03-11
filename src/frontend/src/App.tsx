import { Layout } from "@/components/Layout";
import { Toaster } from "@/components/ui/sonner";
import { Badges } from "@/pages/Badges";
import { Blocklist } from "@/pages/Blocklist";
import { Dashboard } from "@/pages/Dashboard";
import { Stats } from "@/pages/Stats";
import { Streak } from "@/pages/Streak";
import { Tasks } from "@/pages/Tasks";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { useCallback, useState } from "react";

const queryClient = new QueryClient();

let globalSetFocus: ((v: boolean) => void) | null = null;

function AppRoot() {
  const [isFocusActive, setIsFocusActive] = useState(false);
  globalSetFocus = setIsFocusActive;

  return (
    <Layout isFocusActive={isFocusActive}>
      <Outlet />
    </Layout>
  );
}

const rootRoute = createRootRoute({
  component: AppRoot,
});

function DashboardWrapper() {
  const handleFocusChange = useCallback((active: boolean) => {
    if (globalSetFocus) globalSetFocus(active);
  }, []);

  return <Dashboard onFocusChange={handleFocusChange} />;
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DashboardWrapper,
});

const blocklistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/blocklist",
  component: Blocklist,
});

const tasksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks",
  component: Tasks,
});

const statsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/stats",
  component: Stats,
});

const badgesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/badges",
  component: Badges,
});

const streakRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/streak",
  component: Streak,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  blocklistRoute,
  tasksRoute,
  statsRoute,
  badgesRoute,
  streakRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "bg-card border-border text-foreground",
            description: "text-muted-foreground",
          },
        }}
      />
    </QueryClientProvider>
  );
}
