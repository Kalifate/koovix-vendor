import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { SupportTicket } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Remove mock tickets

const PRIORITY_BADGE: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border border-destructive/20",
  critical: "bg-destructive/10 text-destructive border border-destructive/20",
  medium: "bg-warning/10 text-warning border border-warning/20",
  low: "bg-muted text-muted-foreground border border-border/50",
};

const PRIORITY_ICON: Record<string, string> = {
  high: "bg-destructive",
  critical: "bg-destructive",
  medium: "bg-warning",
  low: "bg-muted-foreground",
};

export default function AdminTicketsPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["admin", "tickets"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listSupportTickets();
      return raw
        .map((s) => JSON.parse(s) as SupportTicket)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    },
    enabled: !!actor && !isFetching,
  });

  const resolveMutation = useMutation({
    mutationFn: async (ticketId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.updateSupportTicket(
        BigInt(ticketId),
        JSON.stringify({ status: "resolved" }),
      );
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "tickets"] }),
  });

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-NG", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <AuthGuard requiredRole="Admin">
      <Layout>
        <div className="p-4 md:p-6 space-y-6 bg-background min-h-screen">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                Support Tickets
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {tickets.length} tickets total
              </p>
            </div>
            <div className="w-1.5 h-8 rounded-full bg-primary/70" />
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <p
              className="text-sm text-muted-foreground text-center py-8"
              data-ocid="admin_tickets.empty_state"
            >
              No support tickets yet
            </p>
          ) : (
            <div className="space-y-2" data-ocid="admin_tickets.list">
              {tickets.map((t, i) => (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl shadow-sm border border-border/50 p-4 hover:shadow-md transition-shadow"
                  data-ocid={`admin_tickets.item.${i + 1}`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-2.5 h-2.5 mt-1.5 rounded-full shrink-0",
                        PRIORITY_ICON[t.priority] ?? "bg-muted-foreground",
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {t.title}
                      </p>
                      <div className="flex items-center flex-wrap gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {t.vendorId} · {formatDate(t.createdAt)}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                            PRIORITY_BADGE[t.priority] ??
                              "bg-muted text-muted-foreground",
                          )}
                        >
                          {t.priority}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={t.status} />
                      {t.status !== "resolved" && t.status !== "closed" && (
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30 rounded-lg"
                          onClick={() => resolveMutation.mutate(t.id)}
                          disabled={resolveMutation.isPending}
                          data-ocid={`admin_tickets.resolve_button.${i + 1}`}
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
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
