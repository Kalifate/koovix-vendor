import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { MetricCard } from "@/components/ui/MetricCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useBackend } from "@/hooks/useBackend";
import type { Payment } from "@/types";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Lightbulb,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import React from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const userId = user?.userId ?? "";
  const { backend } = useBackend();

  const { data: rawPayments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ["vendorPayments", userId],
    queryFn: async () => {
      if (!backend || !userId) return [];
      const strs = await backend.getVendorPayments(userId);
      return strs.flatMap((s) => {
        try {
          return [JSON.parse(s) as Payment];
        } catch {
          return [];
        }
      });
    },
    enabled: !!backend && !!userId,
  });

  const completed = rawPayments.filter((p) => p.status === "completed");

  function getWeek(date: Date): number {
    const d = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  }

  const now = new Date();
  const weekData = Array.from({ length: 8 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - 7 * (7 - i));
    return {
      week: getWeek(d),
      year: d.getFullYear(),
      label: `W${getWeek(d)}`,
      revenue: 0,
      secondary: 0,
    };
  });

  for (const p of completed) {
    const d = new Date(p.createdAt);
    const w = getWeek(d);
    const y = d.getFullYear();
    const entry = weekData.find((x) => x.week === w && x.year === y);
    if (entry) {
      entry.revenue += p.amount;
      entry.secondary += p.amount * 0.3;
    }
  }

  const totalRevenue = completed.reduce((s, p) => s + p.amount, 0);
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthlyRevenue = completed
    .filter((p) => {
      const d = new Date(p.createdAt);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((s, p) => s + p.amount, 0);

  const avgRevenue =
    weekData.length > 0
      ? Math.round(
          weekData.reduce((s, w) => s + w.revenue, 0) / weekData.length,
        )
      : 0;

  const prevMonthRevenue = completed
    .filter((p) => {
      const d = new Date(p.createdAt);
      return (
        d.getMonth() === (currentMonth === 0 ? 11 : currentMonth - 1) &&
        d.getFullYear() === (currentMonth === 0 ? currentYear - 1 : currentYear)
      );
    })
    .reduce((s, p) => s + p.amount, 0);

  const monthGrowth =
    prevMonthRevenue > 0
      ? Math.round(
          ((monthlyRevenue - prevMonthRevenue) / prevMonthRevenue) * 100,
        )
      : 0;

  const totalTransactions = completed.length;
  const avgTransaction =
    totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

  return (
    <AuthGuard>
      <Layout>
        <div className="p-5 md:p-8 space-y-8 bg-background min-h-full">
          {/* Modern hero header */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-white p-7 shadow-elevated">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.04] rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/[0.03] rounded-full translate-y-1/2 -translate-x-1/4" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-white/70" />
                <span className="text-xs font-medium text-white/70 uppercase tracking-wider">
                  Financial Analytics
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                Business Analytics
              </h1>
              <p className="text-white/60 text-sm mt-1.5 max-w-md">
                Track revenue trends, monitor growth, and make data-driven
                decisions for your business
              </p>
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
                label="Total Revenue"
                value={
                  <span className="flex items-center gap-1">
                    ₦<AnimatedCounter value={totalRevenue} />
                  </span>
                }
                icon={BarChart3}
                variant="primary"
                trend={monthGrowth}
                trendLabel="vs last month"
                data-ocid="analytics.total_revenue_card"
              />
              <MetricCard
                label="This Month"
                value={
                  <span className="flex items-center gap-1">
                    ₦<AnimatedCounter value={monthlyRevenue} />
                  </span>
                }
                icon={TrendingUp}
                variant="accent"
                trend={monthGrowth}
                trendLabel="monthly growth"
                data-ocid="analytics.monthly_revenue_card"
              />
              <MetricCard
                label="Weekly Average"
                value={
                  <span className="flex items-center gap-1">
                    ₦<AnimatedCounter value={avgRevenue} />
                  </span>
                }
                icon={TrendingDown}
                variant="success"
                data-ocid="analytics.avg_revenue_card"
              />
              <MetricCard
                label="Transactions"
                value={<AnimatedCounter value={totalTransactions} />}
                icon={ArrowUpRight}
                variant="muted"
                trend={avgTransaction}
                trendLabel={`avg ₦${avgTransaction.toLocaleString()}`}
                data-ocid="analytics.transactions_card"
              />
            </div>
          )}

          {/* Bar Chart Card */}
          <div
            className="bg-card rounded-3xl shadow-card border border-border/40 p-6"
            data-ocid="analytics.chart_section"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Weekly Revenue
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Last 8 weeks performance
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />
                  Revenue
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-sm bg-accent inline-block" />
                  Secondary
                </span>
              </div>
            </div>
            {isLoading ? (
              <Skeleton className="h-[220px] w-full rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={weekData} barSize={18} barGap={4}>
                  <XAxis
                    dataKey="label"
                    tick={{
                      fill: "var(--color-muted-foreground, #888)",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `₦${value.toLocaleString()}`,
                      name === "revenue" ? "Revenue" : "Secondary",
                    ]}
                    contentStyle={{
                      background: "oklch(var(--card))",
                      border: "1px solid oklch(var(--border))",
                      borderRadius: "12px",
                      fontSize: 12,
                      color: "oklch(var(--foreground))",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                    cursor={{ fill: "oklch(var(--primary) / 0.06)" }}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="oklch(var(--primary))"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="secondary"
                    fill="oklch(var(--accent) / 0.65)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Trend insight */}
          <div className="bg-gradient-to-br from-primary/[0.04] to-accent/[0.02] border border-primary/15 rounded-3xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground mb-1">
                  Revenue Insight
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Keep your fridge running during peak hours (7am–10am, 5pm–8pm)
                  to maximise daily sales and reduce spoilage costs. Your
                  average weekly revenue is
                  <span className="text-primary font-semibold">
                    {" "}
                    ₦{avgRevenue.toLocaleString()}
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </AuthGuard>
  );
}
