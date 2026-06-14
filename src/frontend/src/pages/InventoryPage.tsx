import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { MetricCard } from "@/components/MetricCard";
import { PageTransition } from "@/components/PageTransition";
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
import { useBackend } from "@/hooks/useBackend";
import { useOffline } from "@/hooks/useOffline";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { useVendorData } from "@/hooks/useVendorData";
import type { InventoryCategory, InventoryItem } from "@/types";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Archive,
  Package,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";

const PRODUCT_TYPES = [
  { value: "fish", label: "Fish" },
  { value: "meat", label: "Meat" },
  { value: "fruit", label: "Fruit" },
  { value: "vegetables", label: "Vegetable" },
  { value: "beverages", label: "Beverage" },
  { value: "dairy", label: "Dairy" },
  { value: "ice_cream", label: "Ice Cream" },
];

interface FormState {
  productType: string;
  quantity: string;
  unitPrice: string;
  expiryDate: string;
  lowStockThreshold: string;
}

const EMPTY_FORM: FormState = {
  productType: "",
  quantity: "",
  unitPrice: "",
  expiryDate: "",
  lowStockThreshold: "5",
};

function StockBar({
  item,
  isCritical,
  isLow,
}: {
  item: InventoryItem;
  isCritical: boolean;
  isLow: boolean;
}) {
  const pct = isCritical
    ? 0
    : Math.min(
        100,
        (item.quantity / Math.max(item.lowStockThreshold * 3, 1)) * 100,
      );
  const color = isCritical
    ? "bg-destructive"
    : isLow
      ? "bg-warning"
      : "bg-success";
  return (
    <div className="flex items-center gap-2.5 mt-2">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[11px] font-semibold text-muted-foreground tabular-nums w-8 text-right">
        {Math.round(pct)}%
      </span>
    </div>
  );
}

export default function InventoryPage() {
  const { user } = useAuth();
  const userId = user?.userId ?? "";
  const { backend } = useBackend();
  const { enqueue } = useOfflineQueue();
  const { isOffline } = useOffline();
  const { inventory, isLoading, refetch } = useVendorData(userId);
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const totalItems = inventory.length;
    const totalValue = inventory.reduce(
      (s, i) => s + i.quantity * i.sellingPrice,
      0,
    );
    const lowStock = inventory.filter(
      (i) => i.quantity > 0 && i.quantity <= i.lowStockThreshold,
    ).length;
    const outOfStock = inventory.filter((i) => i.quantity === 0).length;
    return { totalItems, totalValue, lowStock, outOfStock };
  }, [inventory]);

  const openAdd = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };
  const openEdit = (item: InventoryItem) => {
    setEditItem(item);
    setForm({
      productType: item.category,
      quantity: String(item.quantity),
      unitPrice: String(item.sellingPrice),
      expiryDate: item.expiryDate ?? "",
      lowStockThreshold: String(item.lowStockThreshold),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: Omit<InventoryItem, "id" | "createdAt" | "updatedAt"> = {
      vendorId: userId,
      name: form.productType,
      category: form.productType as InventoryCategory,
      quantity: Number(form.quantity),
      unit: "units",
      costPrice: Number(form.unitPrice),
      sellingPrice: Number(form.unitPrice),
      currency: "NGN",
      expiryDate: form.expiryDate || undefined,
      lowStockThreshold: Number(form.lowStockThreshold),
    };
    try {
      if (isOffline) {
        if (editItem) {
          enqueue({
            type: "updateInventoryItem",
            payload: { id: editItem.id, ...payload },
          });
        } else {
          enqueue({ type: "addInventoryItem", payload: payload });
        }
      } else if (backend) {
        if (editItem) {
          await backend.updateInventoryItem(
            BigInt(editItem.id),
            JSON.stringify({ ...payload, updatedAt: new Date().toISOString() }),
          );
        } else {
          await backend.addInventoryItem(
            JSON.stringify({
              ...payload,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }),
          );
        }
        await refetch();
        void queryClient.invalidateQueries({
          queryKey: ["vendorData", userId],
        });
      }
    } finally {
      setSaving(false);
      setModalOpen(false);
    }
  };

  const handleDelete = async (item: InventoryItem) => {
    if (!backend) return;
    if (isOffline) {
      enqueue({
        type: "updateInventoryItem",
        payload: { id: item.id, quantity: 0 },
      });
      return;
    }
    await backend.deleteInventoryItem(BigInt(item.id));
    await refetch();
  };

  return (
    <AuthGuard>
      <Layout>
        <PageTransition className="p-4 md:p-6 space-y-6 bg-background min-h-full">
          {/* Hero header */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 text-primary-foreground p-6 md:p-8 shadow-elevated">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
                  Inventory
                </h1>
                <p className="text-sm text-primary-foreground/70 mt-1.5 max-w-md leading-relaxed">
                  Track stock levels, monitor expiry dates, and prevent spoilage
                  with smart alerts
                </p>
              </div>
              <Button
                size="sm"
                onClick={openAdd}
                className="bg-white/15 hover:bg-white/25 text-white border border-white/20 rounded-xl shadow-sm backdrop-blur-sm shrink-0"
                data-ocid="inventory.add_button"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Add Item
              </Button>
            </div>
          </div>

          {/* Metric cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <MetricCard
              label="Total Items"
              value={String(stats.totalItems)}
              icon={Archive}
              variant="primary"
              data-ocid="inventory.metric_total_items"
            />
            <MetricCard
              label="Stock Value"
              value={`₦${stats.totalValue.toLocaleString()}`}
              icon={TrendingUp}
              variant="success"
              data-ocid="inventory.metric_stock_value"
            />
            <MetricCard
              label="Low Stock"
              value={String(stats.lowStock)}
              icon={AlertTriangle}
              variant="warning"
              data-ocid="inventory.metric_low_stock"
            />
            <MetricCard
              label="Out of Stock"
              value={String(stats.outOfStock)}
              icon={ShoppingCart}
              variant="default"
              data-ocid="inventory.metric_out_of_stock"
            />
          </div>

          {/* Inventory list */}
          {isLoading ? (
            <div className="space-y-3" data-ocid="inventory.loading_state">
              {[0, 1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-28 w-full rounded-3xl" />
              ))}
            </div>
          ) : inventory.length === 0 ? (
            <Card
              className="flex flex-col items-center justify-center py-20 text-center rounded-3xl border border-border/40 shadow-card bg-card"
              data-ocid="inventory.empty_state"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center mb-5 shadow-sm">
                <Package className="w-8 h-8 text-primary" />
              </div>
              <p className="text-base font-bold text-foreground">
                No inventory yet
              </p>
              <p className="text-sm text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
                Add your first product to start tracking stock levels and avoid
                spoilage
              </p>
              <Button
                size="sm"
                onClick={openAdd}
                className="mt-5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground"
                data-ocid="inventory.empty_add_button"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Add First Item
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {inventory.map((item, i) => {
                const isCritical = item.quantity === 0;
                const isLow =
                  !isCritical && item.quantity <= item.lowStockThreshold;
                const isHealthy = !isCritical && !isLow;

                return (
                  <Card
                    key={item.id}
                    className="group p-5 rounded-3xl border border-border/40 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5 bg-card"
                    data-ocid={`inventory.item.${i + 1}`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                          isCritical
                            ? "bg-destructive/10 text-destructive"
                            : isLow
                              ? "bg-warning/10 text-warning"
                              : "bg-success/10 text-success"
                        }`}
                      >
                        <Package className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-bold text-foreground truncate">
                                {item.name}
                              </p>
                              {isCritical && (
                                <span
                                  className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-destructive/10 text-destructive border border-destructive/15 shrink-0"
                                  data-ocid={`inventory.critical_badge.${i + 1}`}
                                >
                                  Out of Stock
                                </span>
                              )}
                              {isLow && (
                                <span
                                  className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-warning/10 text-warning border border-warning/15 shrink-0"
                                  data-ocid={`inventory.low_stock_badge.${i + 1}`}
                                >
                                  Low Stock
                                </span>
                              )}
                              {isHealthy && (
                                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-success/10 text-success border border-success/15 shrink-0">
                                  In Stock
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {item.quantity} {item.unit}
                              {item.expiryDate
                                ? ` · Expires ${item.expiryDate}`
                                : ""}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <p className="text-sm font-bold text-foreground">
                              ₦{item.sellingPrice.toLocaleString()}
                            </p>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5"
                                onClick={() => openEdit(item)}
                                data-ocid={`inventory.edit_button.${i + 1}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                                onClick={() => handleDelete(item)}
                                data-ocid={`inventory.delete_button.${i + 1}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                        <StockBar
                          item={item}
                          isCritical={isCritical}
                          isLow={isLow}
                        />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </PageTransition>

        {/* Add/Edit Modal */}
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent
            className="max-w-sm rounded-3xl border border-border/40 shadow-elevated"
            data-ocid="inventory.dialog"
          >
            <DialogHeader>
              <DialogTitle className="text-lg font-display font-bold">
                {editItem ? "Edit Item" : "Add Inventory Item"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="productType"
                  className="text-sm font-medium text-foreground"
                >
                  Product Type
                </Label>
                <Select
                  value={form.productType}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, productType: v }))
                  }
                >
                  <SelectTrigger
                    id="productType"
                    className="rounded-xl h-10"
                    data-ocid="inventory.product_type_select"
                  >
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="quantity"
                    className="text-sm font-medium text-foreground"
                  >
                    Quantity
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, quantity: e.target.value }))
                    }
                    className="rounded-xl h-10"
                    data-ocid="inventory.quantity_input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="unitPrice"
                    className="text-sm font-medium text-foreground"
                  >
                    Unit Price (₦)
                  </Label>
                  <Input
                    id="unitPrice"
                    type="number"
                    min="0"
                    value={form.unitPrice}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, unitPrice: e.target.value }))
                    }
                    className="rounded-xl h-10"
                    data-ocid="inventory.unit_price_input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="expiryDate"
                    className="text-sm font-medium text-foreground"
                  >
                    Expiry Date
                  </Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, expiryDate: e.target.value }))
                    }
                    className="rounded-xl h-10"
                    data-ocid="inventory.expiry_date_input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="lowStockThreshold"
                    className="text-sm font-medium text-foreground"
                  >
                    Low Stock At
                  </Label>
                  <Input
                    id="lowStockThreshold"
                    type="number"
                    min="0"
                    value={form.lowStockThreshold}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        lowStockThreshold: e.target.value,
                      }))
                    }
                    className="rounded-xl h-10"
                    data-ocid="inventory.low_stock_threshold_input"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 rounded-xl h-10"
                  onClick={() => setModalOpen(false)}
                  data-ocid="inventory.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground h-10"
                  disabled={saving || !form.productType}
                  data-ocid="inventory.save_button"
                >
                  {saving ? "Saving…" : editItem ? "Update" : "Add Item"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </Layout>
    </AuthGuard>
  );
}
