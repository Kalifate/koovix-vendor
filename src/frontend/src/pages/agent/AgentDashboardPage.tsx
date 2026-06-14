import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { MetricCard } from "@/components/MetricCard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import type { Device, Vendor } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardCheck,
  CreditCard,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";

export default function AgentDashboardPage() {
  const { user } = useAuth();
  const { actor, isFetching } = useActor(createActor);

  const { data: vendors = [], isLoading: loadingVendors } = useQuery<Vendor[]>({
    queryKey: ["agent-vendors"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listVendors();
      return raw
        .map((s) => {
          try {
            return JSON.parse(s) as Vendor;
          } catch {
            return null;
          }
        })
        .filter((v): v is Vendor => v !== null);
    },
    enabled: !!actor && !isFetching,
  });

  const { data: devices = [], isLoading: loadingDevices } = useQuery<Device[]>({
    queryKey: ["agent-devices"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listDevices();
      return raw
        .map((s) => {
          try {
            return JSON.parse(s) as Device;
          } catch {
            return null;
          }
        })
        .filter((d): d is Device => d !== null);
    },
    enabled: !!actor && !isFetching,
  });

  const pendingKyc = vendors.filter((v) =>
    v.kycStatus?.includes("pending"),
  ).length;
  const isLoading = loadingVendors || loadingDevices;

  const QUICK_ACTIONS = [
    {
      label: "Verify KYC",
      href: "/agent/kyc",
      icon: ClipboardCheck,
      desc: "Review vendor docs",
      color: "primary" as const,
    },
    {
      label: "Activate Device",
      href: "/agent/devices",
      icon: Smartphone,
      desc: "Pair new hardware",
      color: "accent" as const,
    },
    {
      label: "View Vendors",
      href: "/agent/vendors",
      icon: Users,
      desc: "Manage vendor list",
      color: "success" as const,
    },
    {
      label: "Record Collection",
      href: "/agent/collections",
      icon: CreditCard,
      desc: "Log payments",
      color: "warning" as const,
    },
  ] as const;

  return (
    <AuthGuard requiredRole="FieldAgent">
      <Layout>
        <div className="min-h-screen bg-background">
          <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/95 to-accent/80 px-5 pt-8 pb-12">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/3" />
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-primary-foreground/60 uppercase tracking-widest">
                  Field Agent Portal
                </span>
                <span className="text-xs font-medium text-primary-foreground/80 bg-primary-foreground/15 px-3 py-1 rounded-full backdrop-blur-sm border border-primary-foreground/10">
                  ● Active
                </span>
              </div>
              <h1 className="text-2xl font-display font-bold text-primary-foreground">
                Welcome back, {user?.fullName?.split(" ")[0] ?? "Agent"} 👋
              </h1>
              <p className="text-sm text-primary-foreground/70 mt-1 max-w-md">
                Manage vendors, activate devices, and track collections across
                your territory.
              </p>
            </div>
          </div>

          <div className="px-4 -mt-7 mb-6">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((k) => (
                  <Skeleton key={k} className="h-32 rounded-3xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard
                  label="Total Vendors"
                  value={String(vendors.length)}
                  icon={Users}
                  variant="primary"
                  data-ocid="agent.vendors_card"
                />
                <MetricCard
                  label="Pending KYC"
                  value={String(pendingKyc)}
                  icon={ClipboardCheck}
                  variant={pendingKyc > 0 ? "warning" : "default"}
                  data-ocid="agent.kyc_card"
                />
                <MetricCard
                  label="Devices Active"
                  value={String(devices.length)}
                  icon={Smartphone}
                  variant="success"
                  data-ocid="agent.devices_card"
                />
                <MetricCard
                  label="Collections (MTD)"
                  value="₦0"
                  icon={CreditCard}
                  variant="default"
                  data-ocid="agent.collections_card"
                />
              </div>
            )}
          </div>

          <div className="px-4 space-y-4 mb-6">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Quick Actions
              </h2>
            </div>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              data-ocid="agent.quick_actions_card"
            >
              {QUICK_ACTIONS.map((action) => (
                <Link key={action.label} to={action.href}>
                  <button
                    type="button"
                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-card border border-border/40 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 text-left group"
                    data-ocid={`agent.${action.label.toLowerCase().replace(/\s+/g, "_")}_button`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                        action.color === "primary"
                          ? "bg-primary/10 text-primary"
                          : action.color === "accent"
                            ? "bg-accent/10 text-accent"
                            : action.color === "success"
                              ? "bg-success/10 text-success"
                              : "bg-warning/10 text-warning"
                      }`}
                    >
                      <action.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {action.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {action.desc}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </button>
                </Link>
              ))}
            </div>
          </div>

          <div className="px-4 mb-8">
            <div className="rounded-2xl p-5 bg-gradient-to-r from-primary/5 via-primary/3 to-transparent border border-primary/10 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Agent Tip
                </p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Complete KYC verifications promptly to help vendors access
                  full platform features. Each verified vendor unlocks device
                  activation and payment collection.
                </p>
              </div>
            </div>
          </div>
          <div className="h-8" />
        </div>
      </Layout>
    </AuthGuard>
  );
}
