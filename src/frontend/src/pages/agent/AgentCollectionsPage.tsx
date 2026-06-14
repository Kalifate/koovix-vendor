import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import type { Payment, Vendor } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const STATUS_MAP = {
  completed: "resolved",
  pending: "pending",
  failed: "rejected",
  overdue: "rejected",
} as const;
const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "mobile_money", label: "Mobile Money" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "ussd", label: "USSD" },
] as const;

export default function AgentCollectionsPage() {
  const { user } = useAuth();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ vendorId: "", amount: "", method: "" });

  const { data: vendors = [] } = useQuery<Vendor[]>({
    queryKey: ["agent-vendors"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listVendors();
      return raw
        .map((s) => {
          try {
            return JSON.parse(s) as Vendor;
          } catch {
            return null;
          }
        })
        .filter((v): v is Vendor => v !== null);
    },
    enabled: !!actor && !isFetching,
  });

  const {
    data: payments = [],
    isLoading,
    refetch,
  } = useQuery<Payment[]>({
    queryKey: ["agent-payments"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listPayments(BigInt(0));
      return raw
        .map((s) => {
          try {
            return JSON.parse(s) as Payment;
          } catch {
            return null;
          }
        })
        .filter((p): p is Payment => p !== null);
    },
    enabled: !!actor && !isFetching,
  });

  const vendorMap = Object.fromEntries(vendors.map((v) => [v.id, v]));

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor || !form.vendorId || !form.amount || !form.method) return;
    setSaving(true);
    try {
      await actor.createPayment(
        JSON.stringify({
          vendorId: form.vendorId,
          amount: Number(form.amount),
          currency: "NGN",
          status: "completed",
          method: form.method,
          reference: `COL-${Date.now()}`,
          description: `Collection by agent ${user?.userId ?? ""}`,
          createdAt: new Date().toISOString(),
        }),
      );
      toast.success("Collection recorded!");
      setModalOpen(false);
      setForm({ vendorId: "", amount: "", method: "" });
      await refetch();
      void queryClient.invalidateQueries({ queryKey: ["agent-payments"] });
    } catch {
      toast.error("Failed to record collection.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard requiredRole="FieldAgent">
      <Layout>
        <div className="p-4 md:p-6 space-y-6">
          {/* Green hero header with inline Record button */}
          <div className="bg-gradient-to-r from-primary to-primary/80 text-white p-6 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-display font-bold text-white">
                    Collections
                  </h1>
                  <p className="text-white/70 text-xs">
                    {payments.length} record{payments.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-1.5 bg-white text-primary font-semibold text-sm px-4 py-2 rounded-xl shadow-sm hover:bg-white/90 transition-colors"
                data-ocid="agent_collections.record_button"
              >
                <Plus className="w-4 h-4" />
                Record
              </button>
            </div>
          </div>
          {isLoading ? (
            <div
              className="space-y-2"
              data-ocid="agent_collections.loading_state"
            >
              {[1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div
              className="flex flex-col items-center py-16 text-center"
              data-ocid="agent_collections.empty_state"
            >
              <Plus className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-sm font-medium text-foreground">
                No collections yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Record your first collection above.
              </p>
            </div>
          ) : (
            <div
              className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden"
              data-ocid="agent_collections.list"
            >
              {payments.map((p, i) => (
                <div
                  key={p.id}
                  className={`p-3 flex items-center gap-3 ${
                    i < payments.length - 1 ? "border-b border-border/50" : ""
                  }`}
                  data-ocid={`agent_collections.item.${i + 1}`}
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <CreditCard className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {vendorMap[p.vendorId]?.fullName ?? "Unknown Vendor"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.createdAt).toLocaleDateString()} · {p.method}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-primary">
                      ₦{p.amount.toLocaleString()}
                    </p>
                    <StatusBadge
                      status={
                        STATUS_MAP[p.status as keyof typeof STATUS_MAP] ??
                        "pending"
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent
            className="max-w-sm"
            data-ocid="agent_collections.dialog"
          >
            <DialogHeader>
              <DialogTitle>Record Collection</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleRecord} className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label>Vendor</Label>
                <Select
                  value={form.vendorId}
                  onValueChange={(v) => setForm((f) => ({ ...f, vendorId: v }))}
                >
                  <SelectTrigger data-ocid="agent_collections.vendor_select">
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="col-amount">Amount (₦)</Label>
                <Input
                  id="col-amount"
                  type="number"
                  min="1"
                  placeholder="5000"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, amount: e.target.value }))
                  }
                  data-ocid="agent_collections.amount_input"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Payment Method</Label>
                <Select
                  value={form.method}
                  onValueChange={(v) => setForm((f) => ({ ...f, method: v }))}
                >
                  <SelectTrigger data-ocid="agent_collections.method_select">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setModalOpen(false)}
                  data-ocid="agent_collections.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={
                    saving || !form.vendorId || !form.amount || !form.method
                  }
                  data-ocid="agent_collections.submit_button"
                >
                  {saving ? "Saving…" : "Record"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </Layout>
    </AuthGuard>
  );
}
