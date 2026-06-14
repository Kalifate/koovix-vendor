import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

type MetricVariant =
  | "default"
  | "primary"
  | "accent"
  | "destructive"
  | "muted"
  | "success"
  | "warning";

interface MetricCardProps {
  label: string;
  value: string | number | React.ReactNode;
  unit?: string;
  icon?: LucideIcon;
  trend?: number;
  trendLabel?: string;
  variant?: MetricVariant;
  className?: string;
  "data-ocid"?: string;
}

const VARIANT_STYLES: Record<
  MetricVariant,
  { icon: string; value: string; gradient: string }
> = {
  default: {
    icon: "bg-muted text-muted-foreground",
    value: "text-foreground",
    gradient: "from-card to-muted/50",
  },
  primary: {
    icon: "bg-primary/10 text-primary",
    value: "text-primary",
    gradient: "from-primary/[0.03] to-primary/[0.01]",
  },
  accent: {
    icon: "bg-accent/10 text-accent",
    value: "text-accent",
    gradient: "from-accent/[0.03] to-accent/[0.01]",
  },
  destructive: {
    icon: "bg-destructive/10 text-destructive",
    value: "text-destructive",
    gradient: "from-destructive/[0.03] to-destructive/[0.01]",
  },
  muted: {
    icon: "bg-muted text-muted-foreground",
    value: "text-muted-foreground",
    gradient: "from-muted/60 to-muted/30",
  },
  success: {
    icon: "bg-success/10 text-success",
    value: "text-success",
    gradient: "from-success/[0.03] to-success/[0.01]",
  },
  warning: {
    icon: "bg-warning/10 text-warning",
    value: "text-warning",
    gradient: "from-warning/[0.03] to-warning/[0.01]",
  },
};

export function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  trend,
  trendLabel,
  variant = "default",
  className,
  "data-ocid": dataOcid,
}: MetricCardProps) {
  const styles = VARIANT_STYLES[variant];
  const isPositiveTrend = trend !== undefined && trend >= 0;

  return (
    <div
      className={cn(
        "relative flex flex-col gap-3 p-5 rounded-2xl border border-border/60 bg-gradient-to-br shadow-card hover:shadow-card-hover transition-all duration-300 group",
        styles.gradient,
        className,
      )}
      data-ocid={dataOcid}
    >
      {/* Subtle top accent line */}
      <div
        className={cn(
          "absolute top-0 left-5 right-5 h-[2px] rounded-full opacity-60",
          styles.icon.replace("bg-", "").replace("/10", ""),
        )}
      />

      <div className="flex items-start justify-between">
        {Icon && (
          <div
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
              styles.icon,
            )}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
        {trend !== undefined && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
              isPositiveTrend
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive",
            )}
          >
            {isPositiveTrend ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            <span>
              {isPositiveTrend ? "+" : ""}
              {trend}%
            </span>
          </div>
        )}
      </div>

      <div>
        <div
          className={cn(
            "text-3xl font-display font-bold tracking-tight",
            styles.value,
          )}
        >
          {value}
          {unit && (
            <span className="text-sm font-normal text-muted-foreground ml-1.5">
              {unit}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground font-medium mt-1.5">
          {label}
        </p>
        {trendLabel && (
          <p className="text-[11px] text-muted-foreground/60 mt-0.5">
            {trendLabel}
          </p>
        )}
      </div>
    </div>
  );
}
