import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import type { AuditLog } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";

function formatAction(action: string): string {
  return action.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const ROLE_COLORS: Record<string, string> = {
  Admin: "text-primary",
  FieldAgent: "text-primary/70",
  Vendor: "text-muted-foreground",
};

export default function AdminAuditPage() {
  const { actor, isFetching } = useActor(createActor);

  const { data: logs = [], isLoading } = useQuery<AuditLog[]>({
    queryKey: ["auditLogs"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listAuditLogs();
      return raw
        .flatMap((entry: string) => {
          try {
            return [JSON.parse(entry) as AuditLog];
          } catch {
            return [];
          }
        })
        .sort(
          (a: AuditLog, b: AuditLog) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    },
    enabled: !!actor && !isFetching,
  });

  return (
    <AuthGuard requiredRole="Admin">
      <Layout>
        <div className="p-4 md:p-6 space-y-6">
          <h1 className="text-xl font-display font-bold text-foreground">
            Audit Logs
          </h1>

          {isLoading ? (
            <div className="space-y-3" data-ocid="admin_audit.loading_state">
              {Array.from({ length: 5 }, (_, i) => i).map((i) => (
                <div key={`skel-${i}`} className="flex gap-3 items-start">
                  <Skeleton className="w-3 h-3 rounded-full mt-1.5 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-20 text-center"
              data-ocid="admin_audit.empty_state"
            >
              <ClipboardList className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-sm font-medium text-foreground">
                No audit logs yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                System actions will appear here as they occur.
              </p>
            </div>
          ) : (
            <div className="relative" data-ocid="admin_audit.list">
              <div className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />
              <div className="space-y-4 pl-6">
                {logs.map((log, i) => (
                  <div
                    key={log.id}
                    className="relative"
                    data-ocid={`admin_audit.item.${i + 1}`}
                  >
                    <div className="absolute -left-6 top-1.5 w-3 h-3 rounded-full bg-primary/30 border-2 border-primary shrink-0" />
                    <div className="bg-card border border-border rounded-xl p-3 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">
                          {formatAction(log.action)}
                        </p>
                        <p className="text-xs text-muted-foreground shrink-0">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs font-mono font-medium ${ROLE_COLORS[log.actorRole] ?? "text-muted-foreground"}`}
                        >
                          {log.actorId}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          [{log.actorRole}]
                        </span>
                        {log.targetId && (
                          <>
                            <span className="text-xs text-muted-foreground">
                              →
                            </span>
                            <span className="text-xs font-mono text-muted-foreground">
                              {log.targetId}
                            </span>
                            {log.targetType && (
                              <span className="text-xs text-muted-foreground/60">
                                ({log.targetType})
                              </span>
                            )}
                          </>
                        )}
                      </div>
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
