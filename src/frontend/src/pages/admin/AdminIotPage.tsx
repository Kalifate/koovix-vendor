import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { IoTReading } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Battery, Clock, Thermometer, Wifi } from "lucide-react";
import { useMemo } from "react";

// Remove mock device list

interface DeviceSummary {
  deviceId: string;
  serialNumber: string;
  status: string;
  latestReading?: string;
}

export default function AdminIotPage() {
  const { actor, isFetching } = useActor(createActor);

  const { data: summaries = [], isLoading } = useQuery({
    queryKey: ["admin", "iot", "summary"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDeviceMetricsSummary() as Promise<DeviceSummary[]>;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });

  const { onlineCount, avgTemp, lowBatteryCount } = useMemo(() => {
    const online = summaries.filter(
      (d) =>
        d.status === "activated" ||
        d.status === "cooling" ||
        d.status === "charging",
    );
    const readings = summaries
      .filter((d) => d.latestReading)
      .map((d) => JSON.parse(d.latestReading!) as IoTReading);
    const temps = readings.map((r) => r.internalTemp);
    const avg =
      temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
    const lowBat = readings.filter((r) => r.batteryPercent < 20).length;
    return {
      onlineCount: online.length,
      avgTemp: avg,
      lowBatteryCount: lowBat,
    };
  }, [summaries]);

  const formatLastSeen = (reading: IoTReading) => {
    const diff = Date.now() - new Date(reading.timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <AuthGuard requiredRole="Admin">
      <Layout>
        <div className="p-4 md:p-6 space-y-6">
          <div>
            <h1 className="text-xl font-display font-bold text-foreground">
              IoT Monitor
            </h1>
            <p className="text-sm text-muted-foreground">
              {summaries.length} devices · updates every 30s
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <MetricCard
                label="Online"
                value={onlineCount.toString()}
                icon={Wifi}
                variant="primary"
                data-ocid="admin_iot.online_card"
              />
              <MetricCard
                label="Avg Temp"
                value={avgTemp !== null ? `${avgTemp.toFixed(1)}°C` : "—"}
                icon={Thermometer}
                variant="accent"
                data-ocid="admin_iot.temp_card"
              />
              <MetricCard
                label="Low Battery"
                value={lowBatteryCount.toString()}
                icon={Battery}
                variant="destructive"
                data-ocid="admin_iot.battery_card"
              />
            </div>
          )}

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : summaries.length === 0 ? (
            <p
              className="text-sm text-muted-foreground text-center py-8"
              data-ocid="admin_iot.empty_state"
            >
              No devices reporting yet
            </p>
          ) : (
            <div className="space-y-2" data-ocid="admin_iot.device_list">
              {summaries.map((d, i) => {
                const reading = d.latestReading
                  ? (JSON.parse(d.latestReading) as IoTReading)
                  : null;
                return (
                  <Card
                    key={d.deviceId}
                    className="p-3"
                    data-ocid={`admin_iot.device.item.${i + 1}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-mono font-medium text-foreground">
                            {d.serialNumber}
                          </p>
                          <StatusBadge
                            status={
                              d.status as
                                | "cooling"
                                | "idle"
                                | "charging"
                                | "offline"
                                | "connected"
                            }
                          />
                        </div>
                        {reading && (
                          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />{" "}
                            {formatLastSeen(reading)}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-4 text-xs shrink-0">
                        {reading ? (
                          <>
                            <span className="flex items-center gap-1">
                              <Thermometer className="w-3 h-3 text-primary" />
                              <span className="font-semibold text-primary">
                                {reading.internalTemp}°C
                              </span>
                            </span>
                            <span className="flex items-center gap-1">
                              <Battery
                                className={`w-3 h-3 ${reading.batteryPercent < 20 ? "text-destructive" : "text-primary"}`}
                              />
                              <span
                                className={`font-semibold ${reading.batteryPercent < 20 ? "text-destructive" : "text-primary"}`}
                              >
                                {reading.batteryPercent}%
                              </span>
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-foreground">No data</span>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </Layout>
    </AuthGuard>
  );
}
