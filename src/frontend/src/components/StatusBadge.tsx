import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status?: string;
  size?: "sm" | "md";
}

const STATUS_CONFIG: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  approved: {
    label: "Approved",
    className: "bg-success/8 text-success border-success/15",
    dot: "bg-success",
  },
  verified: {
    label: "Verified",
    className: "bg-success/8 text-success border-success/15",
    dot: "bg-success",
  },
  resolved: {
    label: "Resolved",
    className: "bg-success/8 text-success border-success/15",
    dot: "bg-success",
  },
  completed: {
    label: "Completed",
    className: "bg-success/8 text-success border-success/15",
    dot: "bg-success",
  },
  active: {
    label: "Active",
    className: "bg-primary/8 text-primary border-primary/15",
    dot: "bg-primary",
  },
  pending: {
    label: "Pending",
    className: "bg-warning/8 text-warning border-warning/15",
    dot: "bg-warning",
  },
  pending_review: {
    label: "Pending",
    className: "bg-warning/8 text-warning border-warning/15",
    dot: "bg-warning",
  },
  not_submitted: {
    label: "Not Submitted",
    className: "bg-muted/60 text-muted-foreground border-border/40",
    dot: "bg-muted-foreground",
  },
  rejected: {
    label: "Rejected",
    className: "bg-destructive/8 text-destructive border-destructive/15",
    dot: "bg-destructive",
  },
  failed: {
    label: "Failed",
    className: "bg-destructive/8 text-destructive border-destructive/15",
    dot: "bg-destructive",
  },
  overdue: {
    label: "Overdue",
    className: "bg-destructive/8 text-destructive border-destructive/15",
    dot: "bg-destructive",
  },
  offline: {
    label: "Offline",
    className: "bg-muted/60 text-muted-foreground border-border/40",
    dot: "bg-muted-foreground",
  },
  cooling: {
    label: "Cooling",
    className: "bg-primary/8 text-primary border-primary/15",
    dot: "bg-primary",
  },
  charging: {
    label: "Charging",
    className: "bg-accent/8 text-accent border-accent/15",
    dot: "bg-accent",
  },
};

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const key = status?.toLowerCase().replace(/[^a-z_]/g, "_") ?? "";
  const config = STATUS_CONFIG[key] ?? {
    label: status ?? "Unknown",
    className: "bg-muted/60 text-muted-foreground border-border/40",
    dot: "bg-muted-foreground",
  };
  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1.5 shrink-0 font-medium backdrop-blur-sm",
        size === "sm"
          ? "text-[10px] px-2 py-0.5 rounded-full"
          : "text-xs px-2.5 py-1 rounded-full",
        config.className,
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", config.dot)} />
      {config.label}
    </Badge>
  );
}
