import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useBackend } from "@/hooks/useBackend";
import { useVendorData } from "@/hooks/useVendorData";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Battery as BatteryLow,
  Bell,
  CreditCard,
  Sun,
  Thermometer,
} from "lucide-react";
import type React from "react";
import { useMemo } from "react";

export default function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.userId ?? "";
  const { backend } = useBackend();
  const { notifications, isLoading, refetch } = useVendorData(userId);
  const queryClient = useQueryClient();

  const sorted = useMemo(
    () =>
      [...notifications].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [notifications],
  );
  const unreadCount = sorted.filter((n) => !n.isRead).length;

  const markRead = async (notifId: string) => {
    if (!backend) return;
    await backend.markNotificationRead(BigInt(notifId));
    await refetch();
    void queryClient.invalidateQueries({ queryKey: ["vendorData", userId] });
  };

  const NOTIF_ICON: Record<string, React.ElementType> = {
    high_temperature: Thermometer,
    low_battery: BatteryLow,
    payment_due: CreditCard,
    payment_overdue: CreditCard,
    device_fault: AlertTriangle,
    solar_issue: Sun,
    compressor_issue: AlertTriangle,
    credit_low: CreditCard,
    credit_exhausted: CreditCard,
    general: Bell,
  };

  const NOTIF_ICON_STYLE: Record<string, string> = {
    high_temperature:
      "bg-destructive/10 text-destructive border-destructive/15",
    low_battery: "bg-warning/10 text-warning border-warning/15",
    payment_due: "bg-accent/10 text-accent border-accent/15",
    payment_overdue: "bg-destructive/10 text-destructive border-destructive/15",
    device_fault: "bg-destructive/10 text-destructive border-destructive/15",
    solar_issue: "bg-warning/10 text-warning border-warning/15",
    compressor_issue:
      "bg-destructive/10 text-destructive border-destructive/15",
    credit_low: "bg-warning/10 text-warning border-warning/15",
    credit_exhausted:
      "bg-destructive/10 text-destructive border-destructive/15",
    general: "bg-primary/10 text-primary border-primary/15",
  };

  const grouped = useMemo(() => {
    const groups: Record<string, typeof sorted> = {};
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    for (const n of sorted) {
      const d = new Date(n.createdAt).toDateString();
      let key: string;
      if (d === today) key = "Today";
      else if (d === yesterday) key = "Yesterday";
      else
        key = new Date(n.createdAt).toLocaleDateString(undefined, {
          weekday: "long",
          month: "short",
          day: "numeric",
        });
      groups[key] = groups[key] ?? [];
      groups[key].push(n);
    }
    return groups;
  }, [sorted]);

  return (
    <AuthGuard>
      <Layout unreadCount={unreadCount}>
        <PageTransition className="p-4 md:p-6 space-y-6 bg-background min-h-full">
          {/* Hero header */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 text-primary-foreground p-6 md:p-8 shadow-elevated">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
                  Notifications
                </h1>
                <p className="text-sm text-primary-foreground/70 mt-1.5 max-w-md leading-relaxed">
                  Device alerts, payment reminders, and account updates in one
                  place
                </p>
              </div>
              {unreadCount > 0 && (
                <Badge
                  className="bg-white/15 text-white border-white/20 hover:bg-white/20 rounded-full px-3 py-1 text-xs font-bold backdrop-blur-sm shrink-0"
                  data-ocid="notifications.unread_badge"
                >
                  {unreadCount} new
                </Badge>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3" data-ocid="notifications.loading_state">
              {[0, 1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-24 w-full rounded-3xl" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <Card
              className="flex flex-col items-center justify-center py-20 text-center rounded-3xl border border-border/40 shadow-card bg-card"
              data-ocid="notifications.empty_state"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center mb-5 shadow-sm">
                <Bell className="w-8 h-8 text-primary" />
              </div>
              <p className="text-base font-bold text-foreground">
                All caught up!
              </p>
              <p className="text-sm text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
                No notifications yet. We&apos;ll alert you when something needs
                attention.
              </p>
            </Card>
          ) : (
            <div className="space-y-6" data-ocid="notifications.list">
              {Object.entries(grouped).map(([date, items]) => (
                <div key={date} className="space-y-3">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-1">
                    {date}
                  </h3>
                  <div className="space-y-3">
                    {items.map((n, i) => {
                      const Icon = NOTIF_ICON[n.type] ?? Bell;
                      const iconStyle =
                        NOTIF_ICON_STYLE[n.type] ??
                        "bg-primary/10 text-primary border-primary/15";
                      return (
                        <Card
                          key={n.id}
                          className={`relative flex items-start gap-4 p-5 rounded-3xl border transition-all duration-300 hover:shadow-card-hover ${
                            n.isRead
                              ? "bg-card border-border/30 shadow-card"
                              : "bg-primary/[0.03] border-primary/20 shadow-card"
                          }`}
                          data-ocid={`notifications.item.${i + 1}`}
                        >
                          {!n.isRead && (
                            <div className="absolute left-0 top-4 bottom-4 w-1 rounded-full bg-primary" />
                          )}
                          <div
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 border shadow-sm ${iconStyle}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-bold text-foreground leading-snug">
                                {n.title}
                              </p>
                              {!n.isRead && (
                                <button
                                  type="button"
                                  onClick={() => markRead(n.id)}
                                  className="text-[11px] font-semibold text-primary hover:text-primary/80 hover:underline shrink-0 mt-0.5 bg-primary/8 px-2.5 py-1 rounded-full transition-colors border border-primary/10"
                                  data-ocid={`notifications.mark_read_button.${i + 1}`}
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                              {n.message}
                            </p>
                            <p className="text-[11px] text-muted-foreground/50 mt-2 font-medium">
                              {new Date(n.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          {!n.isRead && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary mt-3 shrink-0 shadow-sm" />
                          )}
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </PageTransition>
      </Layout>
    </AuthGuard>
  );
}
