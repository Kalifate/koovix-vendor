import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { SupportTicket } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Activity, CreditCard, Smartphone, Users } from "lucide-react";
import { useMemo } from "react";

const PRIORITY_CLASS: Record<string, string> = {
  high: "text-destructive bg-destructive/10",
  critical: "text-destructive bg-destructive/10",
  medium: "text-warning bg-warning/10",
  low: "text-muted-foreground bg-muted",
};

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-destructive",
  critical: "bg-destructive",
  medium: "bg-warning",
  low: "bg-muted-foreground",
};

export default function AdminDashboardPage() {
  const { actor, isFetching } = useActor(createActor);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAdminStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });

  const { data: ticketsRaw, isLoading: ticketsLoading } = useQuery({
    queryKey: ["admin", "tickets"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listSupportTickets();
      return raw.map((s) => JSON.parse(s) as SupportTicket);
    },
    enabled: !!actor && !isFetching,
  });

  const recentTickets = useMemo(() => {
    if (!ticketsRaw) return [];
    return [...ticketsRaw]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);
  }, [ticketsRaw]);

  const formatRevenue = (v: number) => {
    if (v >= 1_000_000) return `₦${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `₦${(v / 1_000).toFixed(0)}K`;
    return `₦${v}`;
  };

  return (
    <AuthGuard requiredRole="Admin">
      <Layout>
        <div className="p-4 md:p-6 space-y-6 bg-background min-h-screen">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                Admin Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Platform overview · All regions
              </p>
            </div>
            <div className="w-2 h-8 rounded-full bg-primary/70" />
          </div>

          {statsLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <MetricCard
                label="Total Vendors"
                value={
                  stats ? Number(stats.totalVendors).toLocaleString() : "—"
                }
                icon={Users}
                variant="primary"
                className="bg-white rounded-2xl shadow-sm border border-border/50 hover:shadow-md"
                data-ocid="admin.vendors_card"
              />
              <MetricCard
                label="Active Devices"
                value={
                  stats ? Number(stats.activeDevices).toLocaleString() : "—"
                }
                icon={Smartphone}
                variant="accent"
                className="bg-white rounded-2xl shadow-sm border border-border/50 hover:shadow-md"
                data-ocid="admin.devices_card"
              />
              <MetricCard
                label="Revenue (MTD)"
                value={stats ? formatRevenue(stats.totalRevenue) : "—"}
                icon={CreditCard}
                variant="primary"
                className="bg-white rounded-2xl shadow-sm border border-border/50 hover:shadow-md"
                data-ocid="admin.revenue_card"
              />
              <MetricCard
                label="Pending KYC"
                value={stats ? Number(stats.pendingKyc).toLocaleString() : "—"}
                icon={Activity}
                variant="accent"
                className="bg-white rounded-2xl shadow-sm border border-border/50 hover:shadow-md"
                data-ocid="admin.pending_kyc_card"
              />
            </div>
          )}

          <div
            className="bg-white rounded-2xl shadow-sm border border-border/50 p-4"
            data-ocid="admin.tickets_card"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-5 rounded-full bg-primary" />
              <h3 className="text-sm font-semibold text-foreground">
                Recent Support Tickets
              </h3>
            </div>
            {ticketsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((n) => (
                  <Skeleton key={n} className="h-10 rounded-lg" />
                ))}
              </div>
            ) : recentTickets.length === 0 ? (
              <p
                className="text-sm text-muted-foreground text-center py-4"
                data-ocid="admin.tickets_empty_state"
              >
                No support tickets yet
              </p>
            ) : (
              <div className="space-y-1">
                {recentTickets.map((t, i) => (
                  <div
                    key={t.id}
                    className={cn(
                      "flex items-center gap-3 py-2.5 px-3 rounded-xl border-b border-border/40 last:border-0",
                      i % 2 === 0 ? "bg-muted/30" : "bg-transparent",
                    )}
                    data-ocid={`admin.ticket.item.${i + 1}`}
                  >
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full shrink-0",
                        PRIORITY_DOT[t.priority] ?? "bg-muted-foreground",
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {t.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t.vendorId} ·{" "}
                        <span
                          className={cn(
                            "inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium",
                            PRIORITY_CLASS[t.priority] ??
                              "text-muted-foreground",
                          )}
                        >
                          {t.priority}
                        </span>
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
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
