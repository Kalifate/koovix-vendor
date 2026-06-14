import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Device } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, Play, Unlock } from "lucide-react";

// Remove mock data

export default function AdminDevicesPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  const { data: devices = [], isLoading } = useQuery({
    queryKey: ["admin", "devices"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listDevices();
      return raw.map((s) => JSON.parse(s) as Device);
    },
    enabled: !!actor && !isFetching,
  });

  const lockMutation = useMutation({
    mutationFn: async (deviceId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.lockDevice(BigInt(deviceId));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "devices"] }),
  });

  const unlockMutation = useMutation({
    mutationFn: async (deviceId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.unlockDevice(BigInt(deviceId));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "devices"] }),
  });

  const activateMutation = useMutation({
    mutationFn: async (deviceId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.activateDevice(BigInt(deviceId));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "devices"] }),
  });

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Unknown";
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <AuthGuard requiredRole="Admin">
      <Layout>
        <div className="p-4 md:p-6 space-y-6 bg-background min-h-screen">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                Device Management
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {devices.length} devices registered
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
              <span className="text-xs text-muted-foreground">Live</span>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : devices.length === 0 ? (
            <p
              className="text-sm text-muted-foreground text-center py-8"
              data-ocid="admin_devices.empty_state"
            >
              No devices registered yet
            </p>
          ) : (
            <div className="space-y-2" data-ocid="admin_devices.list">
              {devices.map((d, i) => (
                <div
                  key={d.id}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-2xl border shadow-sm transition-shadow hover:shadow-md",
                    d.status === "offline"
                      ? "bg-white border-border/50"
                      : "bg-white border-l-4 border-border/50 border-l-primary/60",
                  )}
                  data-ocid={`admin_devices.item.${i + 1}`}
                >
                  <div
                    className={cn(
                      "w-2.5 h-2.5 rounded-full shrink-0",
                      d.status === "offline"
                        ? "bg-muted-foreground"
                        : "bg-primary",
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-mono font-semibold text-foreground">
                        {d.serialNumber}
                      </p>
                      <StatusBadge status={d.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Vendor: {d.vendorId} · FW {d.firmwareVersion} · Last seen{" "}
                      {formatDate(d.activatedAt)}
                    </p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    {d.status === "connected" ||
                    d.status === "idle" ||
                    d.status === "cooling" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 border-destructive/30 text-destructive hover:bg-destructive/10 rounded-lg"
                        onClick={() => lockMutation.mutate(d.id)}
                        disabled={lockMutation.isPending}
                        data-ocid={`admin_devices.lock_button.${i + 1}`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </Button>
                    ) : null}
                    {d.status === "offline" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 border-primary/30 text-primary hover:bg-primary/10 rounded-lg"
                          onClick={() => unlockMutation.mutate(d.id)}
                          disabled={unlockMutation.isPending}
                          data-ocid={`admin_devices.unlock_button.${i + 1}`}
                        >
                          <Unlock className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 px-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"
                          onClick={() => activateMutation.mutate(d.id)}
                          disabled={activateMutation.isPending}
                          data-ocid={`admin_devices.activate_button.${i + 1}`}
                        >
                          <Play className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </AuthGuard>
  );
}
