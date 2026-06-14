import { cn } from "@/lib/utils";
import type { DeviceStatus, KycStatus, TicketStatus } from "@/types";

type StatusVariant =
  | DeviceStatus
  | KycStatus
  | TicketStatus
  | "good"
  | "fair"
  | "poor"
  | "on"
  | "off"
  | "fault";

const STATUS_CONFIG: Record<
  StatusVariant,
  { label: string; className: string; dot: string }
> = {
  // Device status
  connected: {
    label: "Connected",
    className: "bg-primary/[0.08] text-primary border-primary/20",
    dot: "bg-primary",
  },
  offline: {
    label: "Offline",
    className: "bg-muted text-muted-foreground border-border/60",
    dot: "bg-muted-foreground",
  },
  cooling: {
    label: "Cooling",
    className: "bg-blue-500/[0.08] text-blue-500 border-blue-500/20",
    dot: "bg-blue-500",
  },
  idle: {
    label: "Idle",
    className: "bg-warning/[0.08] text-warning border-warning/20",
    dot: "bg-warning",
  },
  charging: {
    label: "Charging",
    className: "bg-accent/[0.08] text-accent border-accent/20",
    dot: "bg-accent",
  },
  // KYC status
  pending: {
    label: "Pending",
    className: "bg-warning/[0.08] text-warning border-warning/20",
    dot: "bg-warning",
  },
  verified: {
    label: "Verified",
    className: "bg-primary/[0.08] text-primary border-primary/20",
    dot: "bg-primary",
  },
  rejected: {
    label: "Rejected",
    className: "bg-destructive/[0.08] text-destructive border-destructive/20",
    dot: "bg-destructive",
  },
  not_submitted: {
    label: "Not Submitted",
    className: "bg-muted text-muted-foreground border-border/60",
    dot: "bg-muted-foreground",
  },
  // Ticket status
  open: {
    label: "Open",
    className: "bg-blue-500/[0.08] text-blue-500 border-blue-500/20",
    dot: "bg-blue-500",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-warning/[0.08] text-warning border-warning/20",
    dot: "bg-warning",
  },
  resolved: {
    label: "Resolved",
    className: "bg-primary/[0.08] text-primary border-primary/20",
    dot: "bg-primary",
  },
  closed: {
    label: "Closed",
    className: "bg-muted text-muted-foreground border-border/60",
    dot: "bg-muted-foreground",
  },
  // Health
  good: {
    label: "Good",
    className: "bg-success/[0.08] text-success border-success/20",
    dot: "bg-success",
  },
  fair: {
    label: "Fair",
    className: "bg-warning/[0.08] text-warning border-warning/20",
    dot: "bg-warning",
  },
  poor: {
    label: "Poor",
    className: "bg-destructive/[0.08] text-destructive border-destructive/20",
    dot: "bg-destructive",
  },
  // Compressor
  on: {
    label: "On",
    className: "bg-success/[0.08] text-success border-success/20",
    dot: "bg-success",
  },
  off: {
    label: "Off",
    className: "bg-muted text-muted-foreground border-border/60",
    dot: "bg-muted-foreground",
  },
  fault: {
    label: "Fault",
    className: "bg-destructive/[0.08] text-destructive border-destructive/20",
    dot: "bg-destructive",
  },
};

interface StatusBadgeProps {
  status: StatusVariant;
  className?: string;
  showDot?: boolean;
}

export function StatusBadge({
  status,
  className,
  showDot = true,
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground border-border/60",
    dot: "bg-muted-foreground",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border tracking-wide",
        config.className,
        className,
      )}
    >
      {showDot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            config.dot,
            (status === "connected" ||
              status === "cooling" ||
              status === "on") &&
              "animate-pulse",
          )}
        />
      )}
      {config.label}
    </span>
  );
}
