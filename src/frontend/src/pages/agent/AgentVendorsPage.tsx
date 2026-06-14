import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import type { Vendor } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Phone, Search, Store, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const BUSINESS_LABELS: Record<string, string> = {
  fish: "Fish Vendor",
  meat: "Meat Vendor",
  fruit: "Fruit Vendor",
  vegetables: "Vegetable Vendor",
  ice_cream: "Ice Cream Vendor",
  dairy: "Dairy Vendor",
  beverages: "Beverage Vendor",
  other: "Vendor",
};

const BUSINESS_ICONS: Record<string, React.ReactNode> = {
  fish: <Store className="w-3.5 h-3.5" />,
  meat: <Store className="w-3.5 h-3.5" />,
  fruit: <Store className="w-3.5 h-3.5" />,
  vegetables: <Store className="w-3.5 h-3.5" />,
  ice_cream: <Store className="w-3.5 h-3.5" />,
  dairy: <Store className="w-3.5 h-3.5" />,
  beverages: <Store className="w-3.5 h-3.5" />,
  other: <Store className="w-3.5 h-3.5" />,
};

function VendorField({
  label,
  value,
  icon,
}: { label: string; value?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-border/40 last:border-b-0">
      <div className="flex items-center gap-2">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <span className="text-xs text-muted-foreground font-medium">
          {label}
        </span>
      </div>
      <span className="text-sm font-semibold text-foreground">
        {value || "—"}
      </span>
    </div>
  );
}

export default function AgentVendorsPage() {
  const { actor, isFetching } = useActor(createActor);
  const [search, setSearch] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const { data: vendors = [], isLoading } = useQuery<Vendor[]>({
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

  const filtered = vendors.filter(
    (v) =>
      !search ||
      v.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      v.phone?.includes(search),
  );

  return (
    <AuthGuard requiredRole="FieldAgent">
      <Layout>
        <div className="p-4 md:p-6 space-y-5">
          {/* Modern gradient hero header with decorative circles */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-accent/80 p-6 md:p-8 shadow-elevated">
            {/* Decorative circles */}
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5 blur-2xl" />
            <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-accent/10 blur-xl" />
            <div className="absolute top-1/2 right-1/4 w-20 h-20 rounded-full bg-white/5 blur-lg" />

            <div className="relative flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/10">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-display font-bold text-white">
                  My Vendors
                </h1>
                <p className="text-white/70 text-sm mt-0.5">
                  {vendors.length} vendor{vendors.length !== 1 ? "s" : ""}{" "}
                  registered
                </p>
              </div>
            </div>
          </div>

          {/* Modern search bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 h-12 rounded-2xl bg-card border-border/60 shadow-card focus:border-primary/40 focus:ring-primary/10 transition-all"
              data-ocid="agent_vendors.search_input"
            />
          </div>

          {isLoading ? (
            <div className="space-y-3" data-ocid="agent_vendors.loading_state">
              {[1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-20 rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center py-20 text-center"
              data-ocid="agent_vendors.empty_state"
            >
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/5 flex items-center justify-center mb-4 shadow-card">
                <Users className="w-10 h-10 text-primary/60" />
              </div>
              <p className="text-base font-semibold text-foreground">
                {search ? "No vendors match your search" : "No vendors yet"}
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                {search
                  ? "Try a different search term"
                  : "Vendors you onboard will appear here"}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3" data-ocid="agent_vendors.list">
              {filtered.map((v, i) => (
                <motion.button
                  key={v.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  type="button"
                  className="w-full text-left p-4 flex items-center gap-4 cursor-pointer bg-card rounded-2xl border border-border/40 shadow-card hover:shadow-card-hover hover:border-primary/20 transition-all duration-300"
                  onClick={() => setSelectedVendor(v)}
                  data-ocid={`agent_vendors.item.${i + 1}`}
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0 shadow-md">
                    <span className="text-sm font-bold text-white">
                      {v.fullName?.[0] ?? "?"}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {v.fullName}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        {BUSINESS_ICONS[v.businessType]}
                        {BUSINESS_LABELS[v.businessType] ?? "Vendor"}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        ·
                      </span>
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {v.phone}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={v.kycStatus} />
                </motion.button>
              ))}
            </div>
          )}
        </div>

        <Sheet
          open={!!selectedVendor}
          onOpenChange={(o) => !o && setSelectedVendor(null)}
        >
          <SheetContent
            side="bottom"
            className="max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-border/50"
            data-ocid="agent_vendors.detail_sheet"
          >
            {selectedVendor && (
              <>
                <SheetHeader className="mb-5 pb-4 border-b border-border/30">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                      <span className="text-lg font-bold text-white">
                        {selectedVendor.fullName?.[0] ?? "?"}
                      </span>
                    </div>
                    <div>
                      <SheetTitle className="text-lg">
                        {selectedVendor.fullName}
                      </SheetTitle>
                      <StatusBadge
                        status={selectedVendor.kycStatus}
                        size="md"
                      />
                    </div>
                  </div>
                </SheetHeader>
                <div className="space-y-1">
                  <VendorField
                    label="Phone"
                    value={selectedVendor.phone}
                    icon={<Phone className="w-3.5 h-3.5" />}
                  />
                  <VendorField label="Email" value={selectedVendor.email} />
                  <VendorField
                    label="Business Type"
                    value={BUSINESS_LABELS[selectedVendor.businessType] ?? "—"}
                    icon={<Store className="w-3.5 h-3.5" />}
                  />
                  <VendorField
                    label="Business Location"
                    value={selectedVendor.businessLocation}
                    icon={<MapPin className="w-3.5 h-3.5" />}
                  />
                  <VendorField
                    label="Store Location"
                    value={selectedVendor.storeLocation}
                    icon={<MapPin className="w-3.5 h-3.5" />}
                  />
                  <VendorField
                    label="Member Since"
                    value={new Date(
                      selectedVendor.createdAt,
                    ).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  />
                  {selectedVendor.deviceId && (
                    <VendorField
                      label="Device ID"
                      value={selectedVendor.deviceId}
                    />
                  )}
                  <div className="pt-3">
                    <Badge
                      variant="outline"
                      className="text-[11px] font-mono text-muted-foreground px-3 py-1 rounded-lg"
                    >
                      ID: {selectedVendor.id}
                    </Badge>
                  </div>
                </div>
              </>
            )}
          </SheetContent>
        </Sheet>
      </Layout>
    </AuthGuard>
  );
}
