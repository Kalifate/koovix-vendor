import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { useOffline } from "@/hooks/useOffline";
import { useVendorData } from "@/hooks/useVendorData";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Settings,
  Shield,
  Smartphone,
  Sun,
  UserCheck,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useTheme } from "next-themes";
import { type ReactNode, useState } from "react";

function getVendorNav(paymentModel?: string | null): NavItem[] {
  const base: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    { label: "My Device", href: "/devices", icon: "Smartphone" },
    { label: "Analytics", href: "/analytics", icon: "Activity" },
    { label: "Inventory", href: "/inventory", icon: "Package" },
    { label: "Notifications", href: "/notifications", icon: "Bell" },
    { label: "Settings", href: "/settings", icon: "Settings" },
  ];
  // Show Payments for installment/subscription, or when unknown (legacy safe default)
  if (
    paymentModel === "installment" ||
    paymentModel === "subscription" ||
    !paymentModel
  ) {
    base.splice(2, 0, {
      label: "Payments",
      href: "/payments",
      icon: "CreditCard",
    });
  }
  return base;
}

const AGENT_NAV: NavItem[] = [
  { label: "Dashboard", href: "/agent", icon: "LayoutDashboard" },
  { label: "My Vendors", href: "/agent/vendors", icon: "Users" },
  { label: "KYC Verification", href: "/agent/kyc", icon: "UserCheck" },
  { label: "Device Activation", href: "/agent/devices", icon: "Smartphone" },
  { label: "Collections", href: "/agent/collections", icon: "CreditCard" },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: "LayoutDashboard" },
  { label: "User Management", href: "/admin/users", icon: "Users" },
  { label: "Device Management", href: "/admin/devices", icon: "Smartphone" },
  { label: "Payments", href: "/admin/payments", icon: "CreditCard" },
  { label: "IoT Monitor", href: "/admin/iot", icon: "Activity" },
  { label: "Support Tickets", href: "/admin/tickets", icon: "ClipboardCheck" },
  { label: "Audit Logs", href: "/admin/audit", icon: "FileText" },
  { label: "Settings", href: "/settings", icon: "Settings" },
];

const ICON_MAP: Record<string, ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="w-4 h-4" />,
  Smartphone: <Smartphone className="w-4 h-4" />,
  CreditCard: <CreditCard className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  Package: <Package className="w-4 h-4" />,
  Bell: <Bell className="w-4 h-4" />,
  Settings: <Settings className="w-4 h-4" />,
  Users: <Users className="w-4 h-4" />,
  UserCheck: <UserCheck className="w-4 h-4" />,
  ClipboardCheck: <ClipboardCheck className="w-4 h-4" />,
  FileText: <FileText className="w-4 h-4" />,
  Shield: <Shield className="w-4 h-4" />,
  Boxes: <Boxes className="w-4 h-4" />,
};

interface LayoutProps {
  children: ReactNode;
  unreadCount?: number;
}

export function Layout({ children, unreadCount = 0 }: LayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { vendor } = useVendorData(user?.userId);
  const { isOffline } = useOffline();
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const navItems =
    user?.role === "Admin"
      ? ADMIN_NAV
      : user?.role === "FieldAgent"
        ? AGENT_NAV
        : getVendorNav(vendor?.paymentModel);

  const roleLabel =
    user?.role === "FieldAgent" ? "Field Agent" : (user?.role ?? "Vendor");

  const roleBadgeClass =
    user?.role === "Admin"
      ? "bg-destructive/10 text-destructive border-destructive/20"
      : user?.role === "FieldAgent"
        ? "bg-accent/10 text-accent border-accent/20"
        : "bg-primary/10 text-primary border-primary/20";

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-foreground/30 backdrop-blur-sm md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setMobileSidebarOpen(false);
          }}
          role="presentation"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed md:relative z-30 flex flex-col h-full bg-card dark:bg-sidebar border-r border-border/50 shadow-elevated transition-smooth",
          sidebarOpen ? "w-64" : "w-16",
          mobileSidebarOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0",
        )}
      >
        {/* Sidebar header */}
        <div className="flex items-center h-[4.5rem] px-4 border-b border-border/40 shrink-0">
          {sidebarOpen ? (
            <Link to="/" className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0 shadow-elevated">
                <span className="text-sm font-display font-extrabold text-primary-foreground">
                  K
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-display font-bold text-[15px] text-foreground leading-none tracking-tight">
                  Koovix-Vendor
                </span>
                <span className="text-[11px] text-muted-foreground leading-tight font-medium tracking-wide mt-0.5">
                  Smart Refrigeration
                </span>
              </div>
            </Link>
          ) : (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mx-auto shadow-elevated">
              <span className="text-sm font-display font-extrabold text-primary-foreground">
                K
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((p) => !p)}
            className="hidden md:flex ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors shrink-0"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Nav links */}
        <nav
          className="flex-1 overflow-y-auto py-5 px-3 space-y-0.5"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? currentPath === "/"
                : currentPath.startsWith(item.href);
            return (
              <Link
                key={item.href}
                to={item.href}
                data-ocid={`nav.${item.label.toLowerCase().replace(/\s+/g, "_")}.link`}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-elevated font-semibold"
                    : "text-foreground/60 hover:text-foreground hover:bg-muted/60",
                )}
              >
                <span
                  className={cn(
                    "shrink-0 transition-transform duration-200",
                    isActive && "scale-110",
                  )}
                >
                  {ICON_MAP[item.icon]}
                </span>
                {sidebarOpen && <span className="truncate">{item.label}</span>}
                {sidebarOpen && item.badge ? (
                  <Badge className="ml-auto text-[10px] px-1.5 py-0 bg-primary-foreground/20 text-primary-foreground border-0">
                    {item.badge}
                  </Badge>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar footer — user info */}
        {sidebarOpen && (
          <div className="p-3 border-t border-border/40 shrink-0">
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gradient-to-r from-muted/60 to-muted/30 border border-border/30">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/15 to-accent/10 border-2 border-primary/20 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-primary">
                  {user?.fullName?.[0] ?? "U"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {user?.fullName}
                </p>
                <span
                  className={cn(
                    "inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border leading-tight mt-0.5",
                    roleBadgeClass,
                  )}
                >
                  {roleLabel}
                </span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Offline banner */}
        {isOffline && (
          <div
            className="flex items-center justify-center gap-2 py-2 px-4 bg-destructive/10 border-b border-destructive/20 text-destructive text-xs font-medium"
            data-ocid="offline.banner"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>You are offline — data from cache</span>
            <Wifi className="w-3.5 h-3.5 shrink-0 opacity-40" />
          </div>
        )}

        {/* Header */}
        <header className="flex items-center h-[4.5rem] px-5 border-b border-border/40 bg-card/80 dark:bg-card/60 backdrop-blur-xl shrink-0 gap-3 shadow-subtle">
          {/* Mobile menu toggle */}
          <button
            type="button"
            className="md:hidden p-2 rounded-xl text-foreground/60 hover:text-foreground hover:bg-muted/60 transition-colors"
            onClick={() => setMobileSidebarOpen((p) => !p)}
            aria-label="Open navigation"
            data-ocid="header.mobile_menu_button"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1" />

          {/* Dark mode toggle */}
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-xl text-foreground/50 hover:text-foreground hover:bg-muted/60 transition-colors"
            aria-label="Toggle dark mode"
            data-ocid="header.theme_toggle"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* Notification bell */}
          <Link
            to="/notifications"
            className="relative p-2 rounded-xl text-foreground/50 hover:text-foreground hover:bg-muted/60 transition-colors"
            data-ocid="header.notifications_button"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center shadow-sm">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-border/50 hover:bg-muted/50 transition-colors min-w-0 bg-card shadow-subtle"
                data-ocid="header.user_menu_button"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/25 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary">
                    {user?.fullName?.[0] ?? "U"}
                  </span>
                </div>
                <div className="hidden sm:flex flex-col items-start min-w-0">
                  <span className="text-xs font-semibold text-foreground truncate max-w-24 leading-tight">
                    {user?.fullName}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-1.5 rounded-full border leading-tight mt-0.5",
                      roleBadgeClass,
                    )}
                  >
                    {roleLabel}
                  </span>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 rounded-xl shadow-card-hover border-border/50"
            >
              <DropdownMenuItem asChild className="rounded-lg">
                <Link to="/settings" data-ocid="user_menu.settings_link">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  logout();
                  navigate({ to: "/auth/login" });
                }}
                className="text-destructive focus:text-destructive rounded-lg"
                data-ocid="user_menu.logout_button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-background">{children}</main>

        {/* Footer */}
        <footer className="shrink-0 px-5 py-3 border-t border-border/40 bg-card/50 dark:bg-card/40 backdrop-blur-sm text-center">
          <p className="text-[11px] text-muted-foreground/70">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary/80 font-medium hover:text-primary transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
