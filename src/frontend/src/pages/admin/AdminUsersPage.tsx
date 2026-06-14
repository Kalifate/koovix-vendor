import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Vendor } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Search, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";

const KYC_FILTER_OPTIONS = [
  "all",
  "pending",
  "verified",
  "rejected",
  "not_submitted",
] as const;
type KycFilter = (typeof KYC_FILTER_OPTIONS)[number];

// Remove mock data

export default function AdminUsersPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [kycFilter, setKycFilter] = useState<KycFilter>("all");

  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ["admin", "vendors"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listVendors();
      return raw.map((s) => JSON.parse(s) as Vendor);
    },
    enabled: !!actor && !isFetching,
  });

  const suspendMutation = useMutation({
    mutationFn: async (vendorId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.suspendVendor(BigInt(vendorId));
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "vendors"] }),
  });

  const verifyKycMutation = useMutation({
    mutationFn: async (vendorId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.verifyKyc(BigInt(vendorId), "approved");
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "vendors"] }),
  });

  const filtered = useMemo(() => {
    return vendors.filter((v) => {
      const matchSearch =
        search === "" ||
        v.fullName.toLowerCase().includes(search.toLowerCase()) ||
        v.phone.includes(search);
      const matchKyc = kycFilter === "all" || v.kycStatus === kycFilter;
      return matchSearch && matchKyc;
    });
  }, [vendors, search, kycFilter]);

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
                User Management
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {vendors.length} vendors registered
              </p>
            </div>
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-sm"
              data-ocid="admin_users.add_button"
            >
              <UserPlus className="w-4 h-4 mr-2" /> Add User
            </Button>
          </div>

          {/* Search + Filter */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or phone"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-white border-border/60 rounded-xl focus-visible:ring-primary"
                data-ocid="admin_users.search_input"
              />
            </div>
            <select
              value={kycFilter}
              onChange={(e) => setKycFilter(e.target.value as KycFilter)}
              className="text-sm bg-white border border-border/60 rounded-xl px-3 py-2 text-foreground focus:ring-2 focus:ring-primary/40 outline-none"
              data-ocid="admin_users.kyc_filter.select"
            >
              {KYC_FILTER_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f === "all" ? "All KYC" : f.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p
              className="text-sm text-muted-foreground text-center py-8"
              data-ocid="admin_users.empty_state"
            >
              No vendors match your filters
            </p>
          ) : (
            <div className="space-y-2" data-ocid="admin_users.list">
              {filtered.map((v, i) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl shadow-sm border border-border/50 p-4 hover:shadow-md transition-shadow"
                  data-ocid={`admin_users.item.${i + 1}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 ring-2 ring-primary/20">
                      <span className="text-sm font-bold text-primary">
                        {v.fullName[0]}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-foreground">
                          {v.fullName}
                        </p>
                        <StatusBadge status={v.kycStatus} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {v.phone} · {v.businessType} · Joined{" "}
                        {formatDate(v.createdAt)}
                      </p>
                      {(
                        v as Vendor & {
                          passportPhotoKey?: string;
                          nationalIdKey?: string;
                        }
                      ).passportPhotoKey && (
                        <div className="flex gap-3 mt-1">
                          <a
                            href={
                              (v as Vendor & { passportPhotoKey?: string })
                                .passportPhotoKey
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-primary flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" /> Passport
                          </a>
                          {(v as Vendor & { nationalIdKey?: string })
                            .nationalIdKey && (
                            <a
                              href={
                                (v as Vendor & { nationalIdKey?: string })
                                  .nationalIdKey
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-primary flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> National ID
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      {v.kycStatus === "pending" && (
                        <Button
                          size="sm"
                          className="h-7 text-xs bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"
                          onClick={() => verifyKycMutation.mutate(v.id)}
                          disabled={verifyKycMutation.isPending}
                          data-ocid={`admin_users.verify_kyc_button.${i + 1}`}
                        >
                          Verify KYC
                        </Button>
                      )}
                      <Button
                        variant="destructive"
                        size="sm"
                        className="h-7 text-xs rounded-lg"
                        onClick={() => suspendMutation.mutate(v.id)}
                        disabled={suspendMutation.isPending}
                        data-ocid={`admin_users.suspend_button.${i + 1}`}
                      >
                        Suspend
                      </Button>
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
