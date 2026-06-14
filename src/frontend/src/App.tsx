import { AuthGuard } from "@/components/AuthGuard";
import AnalyticsPage from "@/pages/AnalyticsPage";
import DashboardPage from "@/pages/DashboardPage";
import DevicesPage from "@/pages/DevicesPage";
import InventoryPage from "@/pages/InventoryPage";
import NotificationsPage from "@/pages/NotificationsPage";
import OnboardingPage from "@/pages/OnboardingPage";
import PaymentsPage from "@/pages/PaymentsPage";
import SettingsPage from "@/pages/SettingsPage";
import AdminAuditPage from "@/pages/admin/AdminAuditPage";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage";
import AdminDevicesPage from "@/pages/admin/AdminDevicesPage";
import AdminIotPage from "@/pages/admin/AdminIotPage";
import AdminPaymentsPage from "@/pages/admin/AdminPaymentsPage";
import AdminTicketsPage from "@/pages/admin/AdminTicketsPage";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";
import AgentCollectionsPage from "@/pages/agent/AgentCollectionsPage";
import AgentDashboardPage from "@/pages/agent/AgentDashboardPage";
import AgentDevicesPage from "@/pages/agent/AgentDevicesPage";
import AgentKycPage from "@/pages/agent/AgentKycPage";
import AgentVendorsPage from "@/pages/agent/AgentVendorsPage";
import LoginPage from "@/pages/auth/LoginPage";
import {
  Navigate,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";

// ── Root ────────────────────────────────────────────────────────────────────
const rootRoute = createRootRoute();

// ── Auth ────────────────────────────────────────────────────────────────────
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <Navigate to="/auth/login" />,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth/login",
  component: LoginPage,
});

const setupPinRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth/setup-pin",
  component: LoginPage,
});

// ── Vendor ──────────────────────────────────────────────────────────────────
const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/onboarding",
  component: () => (
    <AuthGuard>
      <OnboardingPage />
    </AuthGuard>
  ),
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const devicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/devices",
  component: DevicesPage,
});

const paymentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/payments",
  component: PaymentsPage,
});

const analyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/analytics",
  component: AnalyticsPage,
});

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/inventory",
  component: InventoryPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/notifications",
  component: NotificationsPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: SettingsPage,
});

// ── Admin ────────────────────────────────────────────────────────────────────
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboardPage,
});

const adminUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/users",
  component: AdminUsersPage,
});

const adminDevicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/devices",
  component: AdminDevicesPage,
});

const adminPaymentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/payments",
  component: AdminPaymentsPage,
});

const adminIotRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/iot",
  component: AdminIotPage,
});

const adminTicketsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/tickets",
  component: AdminTicketsPage,
});

const adminAuditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/audit",
  component: AdminAuditPage,
});

// ── Agent ────────────────────────────────────────────────────────────────────
const agentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/agent",
  component: AgentDashboardPage,
});

const agentVendorsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/agent/vendors",
  component: AgentVendorsPage,
});

const agentKycRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/agent/kyc",
  component: AgentKycPage,
});

const agentDevicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/agent/devices",
  component: AgentDevicesPage,
});

const agentCollectionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/agent/collections",
  component: AgentCollectionsPage,
});

// ── Router ──────────────────────────────────────────────────────────────────
const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  setupPinRoute,
  onboardingRoute,
  dashboardRoute,
  devicesRoute,
  paymentsRoute,
  analyticsRoute,
  inventoryRoute,
  notificationsRoute,
  settingsRoute,
  adminRoute,
  adminUsersRoute,
  adminDevicesRoute,
  adminPaymentsRoute,
  adminIotRoute,
  adminTicketsRoute,
  adminAuditRoute,
  agentRoute,
  agentVendorsRoute,
  agentKycRoute,
  agentDevicesRoute,
  agentCollectionsRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
