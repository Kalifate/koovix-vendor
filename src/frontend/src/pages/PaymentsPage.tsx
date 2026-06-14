import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useBackend } from "@/hooks/useBackend";
import { useVendorData } from "@/hooks/useVendorData";
import type { LeaseContract, PAYGAccount } from "@/types";
import {
  Activity,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";

const STATUS_MAP: Record<string, "resolved" | "pending" | "rejected"> = {
  completed: "resolved",
  pending: "pending",
  failed: "rejected",
  overdue: "rejected",
};

function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export default function PaymentsPage() {
  const { user } = useAuth();
  const { vendor, payments, isLoading } = useVendorData(user?.userId);
  const { backend } = useBackend();
  const [lease, setLease] = useState<LeaseContract | null>(null);
  const [payg, _setPayg] = useState<PAYGAccount | null>(null);

  useEffect(() => {
    if (!backend || !user?.userId) return;
    const numId = BigInt(user.userId.replace(/\D/g, "") || "1");
    backend.getLeaseContract(numId).then((raw) => setLease(parseJson(raw)));
  }, [backend, user?.userId]);

  const completedPayments = payments.filter((p) => p.status === "completed");
  const amountPaid = completedPayments.reduce((s, p) => s + p.amount, 0);
  const devicePrice = lease?.devicePrice ?? 100_000;
  const outstanding =
    lease?.outstandingBalance ?? Math.max(devicePrice - amountPaid, 0);
  const leasePercent = Math.min(
    Math.round(((lease?.amountPaid ?? amountPaid) / devicePrice) * 100),
    100,
  );
  const nextPaymentDate = lease?.nextPaymentDate
    ? new Date(lease.nextPaymentDate).toLocaleDateString()
    : null;

  if (vendor?.paymentModel === "outright") {
    return (
      <AuthGuard>
        <Layout>
          <div className="p-5 md:p-8 bg-background min-h-full flex items-center justify-center">
            <div
              className="max-w-md w-full text-center space-y-6"
              data-ocid="payments.outright_message"
            >
              <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-display font-bold text-foreground">
                  You Own Your Device
                </h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  You paid outright for your Koolvix-Bike, so there are no lease
                  or subscription payments to manage. Your device is fully yours
                  — enjoy uninterrupted refrigeration and focus on growing your
                  business.
                </p>
              </div>
            </div>
          </div>
        </Layout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <Layout>
        <div className="p-5 md:p-8 space-y-8 bg-background min-h-full">
          {/* Modern hero header */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-white p-7 shadow-elevated">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.04] rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/[0.03] rounded-full translate-y-1/2 -translate-x-1/4" />
            <div className="relative flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Wallet className="w-4 h-4 text-white/70" />
                  <span className="text-xs font-medium text-white/70 uppercase tracking-wider">
                    Financial
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                  Payments
                </h1>
                <p className="text-white/60 text-sm mt-1.5">
                  {payments.length} transaction
                  {payments.length !== 1 ? "s" : ""} on record
                </p>
              </div>
              <button
                type="button"
                className="flex items-center gap-2 bg-white text-primary font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg hover:bg-white/90 hover:shadow-xl transition-all duration-300"
                data-ocid="payments.recharge_button"
              >
                <CreditCard className="w-4 h-4" /> Make Payment
              </button>
            </div>
          </div>

          {/* Lease summary */}
          {isLoading ? (
            <Skeleton className="h-56 rounded-3xl" />
          ) : (
            <Card
              className="p-6 rounded-3xl shadow-card border border-border/40 bg-gradient-to-br from-card to-muted/30"
              data-ocid="payments.lease_card"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Lease-to-Own
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Device financing progress
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-muted/40 border border-border/30">
                  <p className="text-xs text-muted-foreground font-medium mb-1">
                    Device Price
                  </p>
                  <p className="text-lg font-display font-bold text-foreground">
                    ₦<AnimatedCounter value={devicePrice} />
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-primary/[0.04] border border-primary/15">
                  <p className="text-xs text-muted-foreground font-medium mb-1">
                    Amount Paid
                  </p>
                  <p className="text-lg font-display font-bold text-primary">
                    ₦<AnimatedCounter value={lease?.amountPaid ?? amountPaid} />
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-accent/[0.04] border border-accent/15">
                  <p className="text-xs text-muted-foreground font-medium mb-1">
                    Outstanding
                  </p>
                  <p className="text-lg font-display font-bold text-accent">
                    ₦<AnimatedCounter value={outstanding} />
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-muted/40 border border-border/30">
                  <p className="text-xs text-muted-foreground font-medium mb-1">
                    Next Payment
                  </p>
                  <p className="text-lg font-display font-bold text-foreground flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    {nextPaymentDate ?? "—"}
                  </p>
                </div>
              </div>

              <div className="relative mb-3">
                <div className="h-4 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-700"
                    style={{ width: `${leasePercent}%` }}
                  />
                </div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground font-medium mb-4">
                <span>{leasePercent}% paid</span>
                <span>{100 - leasePercent}% remaining</span>
              </div>

              {payg && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl px-4 py-3">
                  <ArrowUpRight className="w-3.5 h-3.5 text-primary" />
                  <span>
                    PAYG Credit:{" "}
                    <span className="font-semibold text-foreground">
                      ₦{payg.creditBalance.toLocaleString()}
                    </span>{" "}
                    · {payg.remainingUsageDays} days remaining
                  </span>
                </div>
              )}
            </Card>
          )}

          {/* History */}
          <div data-ocid="payments.history_section">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Payment History
                </h3>
                <p className="text-xs text-muted-foreground">
                  Recent transactions
                </p>
              </div>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((k) => (
                  <Skeleton key={k} className="h-20 rounded-2xl" />
                ))}
              </div>
            ) : payments.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center bg-card rounded-3xl border border-border/40 shadow-card"
                data-ocid="payments.empty_state"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
                  <Wallet className="w-7 h-7 text-primary" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  No payment records yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Your payment history will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {payments.map((p, i) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-card border border-border/40 shadow-card hover:shadow-card-hover transition-all duration-300"
                    data-ocid={`payments.item.${i + 1}`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <CreditCard className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        ₦<AnimatedCounter value={p.amount} />
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(p.createdAt).toLocaleDateString()} ·{" "}
                        {p.method}
                      </p>
                    </div>
                    <StatusBadge status={STATUS_MAP[p.status] ?? "pending"} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Layout>
    </AuthGuard>
  );
}
