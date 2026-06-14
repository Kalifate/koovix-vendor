import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface MetricCardProps {
  label: string;
  value: string | number | React.ReactNode;
  icon: LucideIcon;
  variant?: "primary" | "accent" | "success" | "warning" | "default";
  "data-ocid"?: string;
  trend?: number;
  trendLabel?: string;
}

const VARIANT_STYLES: Record<string, string> = {
  primary:
    "bg-gradient-to-br from-primary/12 to-primary/5 text-primary border-primary/10",
  accent:
    "bg-gradient-to-br from-accent/12 to-accent/5 text-accent border-accent/10",
  success:
    "bg-gradient-to-br from-success/12 to-success/5 text-success border-success/10",
  warning:
    "bg-gradient-to-br from-warning/12 to-warning/5 text-warning border-warning/10",
  default:
    "bg-gradient-to-br from-muted/80 to-muted/40 text-muted-foreground border-border/40",
};

function AnimatedValue({
  value,
  className,
}: { value: string | number | React.ReactNode; className?: string }) {
  const [display, setDisplay] = useState<string | React.ReactNode>(value);
  const prevRef = useRef<string | number | React.ReactNode>(value);

  useEffect(() => {
    if (value === prevRef.current) return;
    if (typeof value !== "string") {
      setDisplay(value);
      prevRef.current = value;
      return;
    }
    const prev = prevRef.current;
    if (typeof prev !== "string") {
      setDisplay(value);
      prevRef.current = value;
      return;
    }
    const numericMatch = value.match(/[\d,.]+/);
    const prevNumericMatch = prev.match(/[\d,.]+/);
    if (!numericMatch || !prevNumericMatch) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }
    const target = Number.parseFloat(numericMatch[0].replace(/,/g, ""));
    const start = Number.parseFloat(prevNumericMatch[0].replace(/,/g, ""));
    if (Number.isNaN(target) || Number.isNaN(start)) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }
    const duration = 600;
    const startTime = performance.now();
    const prefix = value.slice(0, value.indexOf(numericMatch[0]));
    const suffix = value.slice(
      value.indexOf(numericMatch[0]) + numericMatch[0].length,
    );
    const decimals = (numericMatch[0].split(".")[1] ?? "").length;

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = start + (target - start) * eased;
      const formatted =
        decimals > 0
          ? current.toFixed(decimals)
          : Math.round(current).toLocaleString();
      setDisplay(prefix + formatted + suffix);
      if (progress < 1) requestAnimationFrame(tick);
      else prevRef.current = value;
    }
    requestAnimationFrame(tick);
  }, [value]);

  return <span className={className}>{display}</span>;
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  variant = "default",
  "data-ocid": dataOcid,
  trend,
  trendLabel,
}: MetricCardProps) {
  return (
    <Card
      className="group p-5 flex flex-col gap-3.5 rounded-2xl bg-card border border-border/40 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5"
      data-ocid={dataOcid}
    >
      <div className="flex items-start justify-between">
        <div
          className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center border shadow-sm transition-transform duration-300 group-hover:scale-105",
            VARIANT_STYLES[variant],
          )}
        >
          <Icon className="w-5 h-5" strokeWidth={2} />
        </div>
        {trend !== undefined && (
          <span
            className={cn(
              "text-[11px] font-semibold px-2.5 py-1 rounded-full border backdrop-blur-sm",
              trend >= 0
                ? "bg-success/8 text-success border-success/15"
                : "bg-destructive/8 text-destructive border-destructive/15",
            )}
          >
            {trend >= 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
      <div>
        <AnimatedValue
          value={value}
          className="text-[1.75rem] font-bold text-foreground leading-none font-display tracking-tight"
        />
        <p className="text-[13px] font-medium text-muted-foreground mt-2">
          {label}
        </p>
        {trendLabel && (
          <p className="text-[11px] text-muted-foreground/60 mt-1 leading-relaxed">
            {trendLabel}
          </p>
        )}
      </div>
    </Card>
  );
}
