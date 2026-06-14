import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { MetricCard } from "@/components/ui/MetricCard";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Payment } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

// Remove mock monthly data

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function AdminPaymentsPage() {
  const { actor, isFetching } = useActor(createActor);

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["admin", "payments"],
    queryFn: async () => {
      if (!actor) return [];
      // Pass 0 for admin-level fetch of all payments
      const raw = await actor.listPayments(BigInt(0));
      return raw.map((s) => JSON.parse(s) as Payment);
    },
    enabled: !!actor && !isFetching,
  });

  const { mtdRevenue, totalRevenue, totalCount, monthlyData } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const completed = payments.filter((p) => p.status === "completed");

    const mtd = completed
      .filter((p) => {
        const d = new Date(p.createdAt);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, p) => sum + p.amount, 0);

    const total = completed.reduce((sum, p) => sum + p.amount, 0);

    // Group by month for chart (last 6 months)
    const byMonth: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      byMonth[MONTHS[d.getMonth()]] = 0;
    }
    for (const p of completed) {
      const d = new Date(p.createdAt);
      const key = MONTHS[d.getMonth()];
      if (key in byMonth) byMonth[key] += p.amount;
    }

    const monthly = Object.entries(byMonth).map(([month, revenue]) => ({
      month,
      revenue,
    }));

    return {
      mtdRevenue: mtd,
      totalRevenue: total,
      totalCount: completed.length,
      monthlyData: monthly,
    };
  }, [payments]);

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
                Payment Management
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {totalCount} completed payments
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-primary/20 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              </div>
              <span className="text-xs font-medium text-primary">
                Revenue Tracking
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <MetricCard
                label="MTD Revenue"
                value={formatRevenue(mtdRevenue)}
                icon={CreditCard}
                variant="primary"
                className="bg-white rounded-2xl shadow-sm border border-border/50 hover:shadow-md"
                data-ocid="admin_payments.revenue_card"
              />
              <MetricCard
                label="Total Revenue"
                value={formatRevenue(totalRevenue)}
                icon={TrendingUp}
                variant="accent"
                className="bg-white rounded-2xl shadow-sm border border-border/50 hover:shadow-md"
                data-ocid="admin_payments.total_card"
              />
            </div>
          )}

          <div
            className="bg-white rounded-2xl shadow-sm border border-border/50 p-4"
            data-ocid="admin_payments.chart"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-5 rounded-full bg-primary" />
              <h3 className="text-sm font-semibold text-foreground">
                Monthly Revenue (NGN)
              </h3>
            </div>
            {isLoading ? (
              <Skeleton className="h-44 rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={monthlyData} barSize={24}>
                  <XAxis
                    dataKey="month"
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(v: number) => [
                      `₦${(v / 1_000_000).toFixed(2)}M`,
                      "Revenue",
                    ]}
                    contentStyle={{
                      background: "#ffffff",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      fontSize: 12,
                      color: "hsl(var(--foreground))",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                    }}
                    cursor={{ fill: "oklch(0.28 0.09 240 / 0.08)" }}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="oklch(0.28 0.09 240)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Recent Payments Table */}
          {!isLoading && payments.length > 0 && (
            <div
              className="bg-white rounded-2xl shadow-sm border border-border/50 p-4"
              data-ocid="admin_payments.table"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-5 rounded-full bg-primary/70" />
                <h3 className="text-sm font-semibold text-foreground">
                  Recent Payments
                </h3>
              </div>
              <div className="space-y-1">
                {payments.slice(0, 8).map((p, i) => (
                  <div
                    key={p.id}
                    className={cn(
                      "flex items-center justify-between py-2.5 px-3 rounded-xl text-sm",
                      i % 2 === 0 ? "bg-muted/30" : "bg-transparent",
                    )}
                    data-ocid={`admin_payments.payment.item.${i + 1}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {p.vendorId}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.method}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={cn(
                          "font-semibold text-sm",
                          p.status === "completed"
                            ? "text-primary"
                            : "text-muted-foreground",
                        )}
                      >
                        {formatRevenue(p.amount)}
                      </p>
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-0.5",
                          p.status === "completed"
                            ? "bg-primary/10 text-primary"
                            : p.status === "pending"
                              ? "bg-warning/10 text-warning"
                              : "bg-destructive/10 text-destructive",
                        )}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Layout>
    </AuthGuard>
  );
}
