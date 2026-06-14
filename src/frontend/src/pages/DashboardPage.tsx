import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { MetricCard } from "@/components/ui/MetricCard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useIoTPolling } from "@/hooks/useIoTPolling";
import { useOffline } from "@/hooks/useOffline";
import { useVendorData } from "@/hooks/useVendorData";
import {
  Activity,
  ArrowUpRight,
  Battery,
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  Thermometer,
  TrendingUp,
  WifiOff,
  Zap,
} from "lucide-react";
import React from "react";

export default function DashboardPage() {
  const { user } = useAuth();
  const { vendor, devices, payments, notifications, isLoading } = useVendorData(
    user?.userId,
  );
  const firstDevice = devices[0];
  const { reading, lastUpdated } = useIoTPolling(firstDevice?.id);
  const { isOffline } = useOffline();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const lastUpdatedStr = lastUpdated ? lastUpdated.toLocaleTimeString() : null;

  // Lease progress from payments
  const completedTotal = payments
    .filter((p) => p.status === "completed")
    .reduce((s, p) => s + p.amount, 0);
  const LEASE_PRICE = 100_000;
  const leasePercent = Math.min(
    Math.round((completedTotal / LEASE_PRICE) * 100),
    100,
  );
  const outstanding = Math.max(LEASE_PRICE - completedTotal, 0);
  const nextPayment = payments.find((p) => p.status === "pending");
  const recentAlerts = notifications.slice(0, 3);

  return (
    <AuthGuard>
      <Layout unreadCount={unreadCount}>
        {isOffline && (
          <div
            className="flex items-center gap-2 px-5 py-2.5 bg-destructive/[0.06] border-b border-destructive/15 text-xs text-destructive font-medium"
            data-ocid="dashboard.offline_banner"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>You're offline. Showing cached data.</span>
          </div>
        )}
        <div className="p-5 md:p-8 space-y-8 bg-background min-h-full">
          {/* Modern hero header */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-white p-7 shadow-elevated">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.04] rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/[0.03] rounded-full translate-y-1/2 -translate-x-1/4" />

            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-white/70" />
                <span className="text-xs font-medium text-white/70 uppercase tracking-wider">
                  Live Overview
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                Vendor Dashboard
              </h1>
              <p className="text-white/60 text-sm mt-1.5 max-w-md">
                {firstDevice ? firstDevice.serialNumber : "No device paired"}
                {lastUpdatedStr && (
                  <span className="ml-2 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span className="text-white/80 font-medium">
                      {lastUpdatedStr}
                    </span>
                  </span>
                )}
              </p>

              {/* IoT Status indicator */}
              <div className="mt-5 flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      firstDevice?.status === "connected" ||
                      firstDevice?.status === "cooling"
                        ? "bg-emerald-400 animate-pulse"
                        : firstDevice?.status === "charging"
                          ? "bg-amber-300 animate-pulse"
                          : "bg-white/30"
                    }`}
                  />
                  <span className="text-sm font-medium text-white/90">
                    {firstDevice?.status === "connected" ||
                    firstDevice?.status === "cooling"
                      ? "System Operational"
                      : firstDevice?.status === "charging"
                        ? "Charging"
                        : firstDevice?.status === "idle"
                          ? "Idle"
                          : "Offline"}
                  </span>
                </div>
                {isLoading && (
                  <Skeleton className="h-8 w-24 bg-white/10 rounded-full" />
                )}
              </div>
            </div>
          </div>

          {/* Metric grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((k) => (
                <Skeleton key={k} className="h-32 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                label="Internal Temp"
                value={
                  reading ? (
                    <AnimatedCounter value={Math.round(reading.internalTemp)} />
                  ) : (
                    "—"
                  )
                }
                icon={Thermometer}
                variant="primary"
                data-ocid="dashboard.temp_card"
              />
              <MetricCard
                label="Battery Level"
                value={
                  reading ? (
                    <AnimatedCounter
                      value={Math.round(reading.batteryPercent)}
                    />
                  ) : (
                    "—"
                  )
                }
                icon={Battery}
                variant="accent"
                data-ocid="dashboard.battery_card"
              />
              <MetricCard
                label="Solar Input"
                value={
                  reading ? (
                    <AnimatedCounter
                      value={Math.round(reading.solarInputWatts)}
                    />
                  ) : (
                    "—"
                  )
                }
                icon={Zap}
                variant="success"
                data-ocid="dashboard.solar_card"
              />
              <MetricCard
                label="Compressor"
                value={
                  reading
                    ? reading.compressorStatus === "on"
                      ? "On"
                      : reading.compressorStatus === "fault"
                        ? "Fault"
                        : "Off"
                    : "—"
                }
                icon={TrendingUp}
                variant={
                  reading?.compressorStatus === "on"
                    ? "success"
                    : reading?.compressorStatus === "fault"
                      ? "warning"
                      : "default"
                }
                data-ocid="dashboard.compressor_card"
              />
            </div>
          )}

          {/* Payment tracking — only for installment / subscription */}
          {vendor?.paymentModel === "outright" ? (
            <Card
              className="p-6 rounded-3xl shadow-card border border-border/40 bg-gradient-to-br from-card to-muted/30"
              data-ocid="dashboard.ownership_card"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    You Own Your Device
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Full ownership — no payments needed
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-success/[0.04] border border-success/15">
                <p className="text-sm text-foreground leading-relaxed">
                  Congratulations! You paid outright for your Koolvix-Bike, so
                  there are no ongoing lease or subscription payments. Your
                  device is fully yours — focus on growing your business and
                  keeping your products fresh.
                </p>
              </div>
            </Card>
          ) : (
            <Card
              className="p-6 rounded-3xl shadow-card border border-border/40 bg-gradient-to-br from-card to-muted/30"
              data-ocid="dashboard.payment_card"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      Payment Tracking
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Lease-to-own progress
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Outstanding</p>
                  <p className="text-lg font-display font-bold text-accent">
                    ₦<AnimatedCounter value={outstanding} />
                  </p>
                </div>
              </div>

              {isLoading ? (
                <Skeleton className="h-16 w-full rounded-xl" />
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Lease balance collected
                    </span>
                    <span className="text-primary font-semibold">
                      ₦<AnimatedCounter value={completedTotal} /> / ₦
                      <AnimatedCounter value={LEASE_PRICE} />
                    </span>
                  </div>
                  <div className="relative">
                    <div className="h-3 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-700"
                        style={{ width: `${leasePercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-2">
                      <span className="text-[11px] text-muted-foreground font-medium">
                        {leasePercent}% paid
                      </span>
                      <span className="text-[11px] text-muted-foreground font-medium">
                        {100 - leasePercent}% remaining
                      </span>
                    </div>
                  </div>
                  {nextPayment && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl px-4 py-2.5">
                      <ArrowUpRight className="w-3.5 h-3.5 text-primary" />
                      <span>
                        Next payment due{" "}
                        <span className="text-foreground font-medium">
                          {new Date(nextPayment.createdAt).toLocaleDateString()}
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}

          {/* Alerts */}
          <div data-ocid="dashboard.alerts_section">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Recent Alerts
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    System notifications
                  </p>
                </div>
              </div>
              {unreadCount > 0 && (
                <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                  {unreadCount} unread
                </span>
              )}
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((k) => (
                  <Skeleton key={k} className="h-16 rounded-2xl" />
                ))}
              </div>
            ) : recentAlerts.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-12 text-center bg-card rounded-3xl border border-border/40 shadow-card"
                data-ocid="dashboard.alerts_empty_state"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
                  <Bell className="w-7 h-7 text-primary" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  All caught up
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  No alerts — all systems normal
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAlerts.map((alert, i) => (
                  <div
                    key={alert.id}
                    className={`flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 hover:shadow-card ${
                      alert.isRead
                        ? "bg-card border-border/40 shadow-card"
                        : "bg-primary/[0.03] border-primary/20 shadow-card"
                    }`}
                    data-ocid={`dashboard.alert.item.${i + 1}`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-2 shrink-0 ${alert.isRead ? "bg-muted-foreground/30" : "bg-primary"}`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {alert.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {alert.message}
                      </p>
                      <p className="text-[11px] text-muted-foreground/50 mt-2">
                        {new Date(alert.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!alert.isRead && (
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Layout>
    </AuthGuard>
  );
}
