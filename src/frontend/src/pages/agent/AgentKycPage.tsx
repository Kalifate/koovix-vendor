import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { Vendor } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Camera,
  CheckCircle,
  MapPin,
  Phone,
  Shield,
  Store,
  UserCheck,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function CapturePhotoModal({
  open,
  onClose,
  onCapture,
}: { open: boolean; onClose: () => void; onCapture: (b64: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [camError, setCamError] = useState(false);

  const stopStream = useCallback(() => {
    for (const t of streamRef.current?.getTracks() ?? []) {
      t.stop();
    }
    streamRef.current = null;
  }, []);
  const startStream = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = s;
      if (videoRef.current) videoRef.current.srcObject = s;
      setCamError(false);
    } catch {
      setCamError(true);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setPreview(null);
      startStream();
    } else {
      stopStream();
    }
    return stopStream;
  }, [open, startStream, stopStream]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const v = videoRef.current;
    const c = canvasRef.current;
    c.width = v.videoWidth || 320;
    c.height = v.videoHeight || 240;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0, c.width, c.height);
    setPreview(c.toDataURL("image/jpeg", 0.8));
    stopStream();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-sm rounded-3xl border border-border/50 shadow-card-hover"
        data-ocid="agent_kyc.capture_dialog"
      >
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <Camera className="w-4 h-4 text-primary" />
            </div>
            Capture Passport Photo
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {camError ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center mb-3 shadow-card">
                <Camera className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Camera access denied
              </p>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                Please allow camera permissions in your browser settings.
              </p>
            </div>
          ) : preview ? (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border-2 border-primary/30 aspect-[4/3] shadow-card">
                <img
                  src={preview}
                  alt="Captured"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-success text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Captured
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 rounded-xl h-11 font-medium"
                  onClick={() => {
                    setPreview(null);
                    startStream();
                  }}
                  data-ocid="agent_kyc.retake_button"
                >
                  Retake
                </Button>
                <Button
                  type="button"
                  className="flex-1 rounded-xl h-11 bg-primary hover:bg-primary/90 font-semibold"
                  onClick={() => {
                    onCapture(preview.split(",")[1] ?? preview);
                    onClose();
                  }}
                  data-ocid="agent_kyc.confirm_photo_button"
                >
                  Use Photo
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-foreground/90 aspect-[4/3] border-2 border-primary/30 shadow-card">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  aria-label="Live camera preview"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-32 h-40 border-2 border-primary/60 rounded-2xl shadow-[0_0_20px_rgba(0,0,0,0.3)]" />
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white text-[11px] font-medium px-3 py-1.5 rounded-full">
                  Position face within frame
                </div>
              </div>
              <Button
                type="button"
                className="w-full rounded-xl h-12 bg-primary hover:bg-primary/90 font-semibold shadow-elevated"
                onClick={handleCapture}
                data-ocid="agent_kyc.capture_button"
              >
                <Camera className="w-4 h-4 mr-2" /> Capture Photo
              </Button>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function KycCard({
  vendor,
  index,
  onRefresh,
}: { vendor: Vendor; index: number; onRefresh: () => void }) {
  const { actor } = useActor(createActor);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleApprove = async () => {
    if (!actor) return;
    setProcessing(true);
    try {
      if (photo)
        await actor.updateVendorKycDocuments(vendor.id, photo, vendor.id, null);
      await actor.verifyKyc(BigInt(vendor.id), "approved");
      toast.success(`${vendor.fullName} KYC approved`);
      onRefresh();
    } catch {
      toast.error("Failed to approve KYC.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!actor) return;
    setProcessing(true);
    try {
      await actor.verifyKyc(BigInt(vendor.id), "rejected");
      toast.success(`${vendor.fullName} KYC rejected`);
      onRefresh();
    } catch {
      toast.error("Failed to reject KYC.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08 }}
        className="bg-card rounded-3xl border border-border/40 shadow-card p-5 space-y-4 hover:shadow-card-hover transition-all duration-300"
        data-ocid={`agent_kyc.item.${index + 1}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0 shadow-md">
              <span className="text-sm font-bold text-white">
                {vendor.fullName?.[0] ?? "?"}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {vendor.fullName}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {vendor.phone}
                </span>
              </div>
            </div>
          </div>
          <StatusBadge status={vendor.kycStatus} />
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-muted/40 border border-border/20">
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
              Location
            </p>
            <p className="text-xs font-semibold text-foreground mt-1 truncate flex items-center gap-1">
              <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
              {vendor.businessLocation || "—"}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-muted/40 border border-border/20">
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
              Business
            </p>
            <p className="text-xs font-semibold text-foreground mt-1 capitalize flex items-center gap-1">
              <Store className="w-3 h-3 text-muted-foreground shrink-0" />
              {vendor.businessType}
            </p>
          </div>
        </div>

        {/* Photo status */}
        {photo && (
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-success/5 border border-success/20">
            <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-success" />
            </div>
            <p className="text-xs text-success font-semibold">
              Passport photo captured
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2.5">
          <Button
            size="sm"
            variant="outline"
            className="w-full rounded-xl h-10 border-primary/25 text-primary hover:bg-primary/5 font-medium"
            onClick={() => setCaptureOpen(true)}
            data-ocid={`agent_kyc.capture_photo_button.${index + 1}`}
          >
            <Camera className="w-3.5 h-3.5 mr-1.5" />
            {photo ? "Retake Photo" : "Capture Photo"}
          </Button>
          <div className="flex gap-2.5">
            <Button
              size="sm"
              className="flex-1 rounded-xl h-10 bg-primary hover:bg-primary/90 font-semibold shadow-elevated"
              onClick={handleApprove}
              disabled={processing}
              data-ocid={`agent_kyc.approve_button.${index + 1}`}
            >
              <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 rounded-xl h-10 border-destructive/25 text-destructive hover:bg-destructive/10 font-medium"
              onClick={handleReject}
              disabled={processing}
              data-ocid={`agent_kyc.reject_button.${index + 1}`}
            >
              <XCircle className="w-3.5 h-3.5 mr-1.5" /> Reject
            </Button>
          </div>
        </div>
      </motion.div>
      <CapturePhotoModal
        open={captureOpen}
        onClose={() => setCaptureOpen(false)}
        onCapture={(b64) => setPhoto(b64)}
      />
    </>
  );
}

export default function AgentKycPage() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  const {
    data: pendingVendors = [],
    isLoading,
    refetch,
  } = useQuery<Vendor[]>({
    queryKey: ["agent-kyc-vendors"],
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
        .filter((v): v is Vendor => v?.kycStatus?.includes("pending") === true);
    },
    enabled: !!actor && !isFetching,
  });

  const handleRefresh = () => {
    void refetch();
    void queryClient.invalidateQueries({ queryKey: ["agent-vendors"] });
  };

  return (
    <AuthGuard requiredRole="FieldAgent">
      <Layout>
        <div className="min-h-screen bg-background">
          {/* Modern gradient hero with decorative elements */}
          <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent/80 px-5 pt-8 pb-12 shadow-elevated">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5 blur-2xl" />
            <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-accent/10 blur-xl" />
            <div className="absolute top-1/2 right-1/4 w-20 h-20 rounded-full bg-white/5 blur-lg" />

            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
                  <Shield className="w-3.5 h-3.5 text-white" />
                </div>
                <p className="text-xs font-semibold text-white/70 uppercase tracking-widest">
                  Field Agent
                </p>
              </div>
              <div className="flex items-center justify-between">
                <h1 className="text-2xl md:text-3xl font-display font-bold text-white">
                  KYC Verification
                </h1>
                {pendingVendors.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-xs font-bold text-primary bg-white px-3 py-1.5 rounded-full shadow-lg"
                  >
                    {pendingVendors.length} pending
                  </motion.span>
                )}
              </div>
              <p className="text-sm text-white/70 mt-1">
                Review and verify vendor identity documents
              </p>
            </div>
          </div>

          <div className="px-4 -mt-6 space-y-4">
            {isLoading ? (
              <div className="space-y-4" data-ocid="agent_kyc.loading_state">
                {[1, 2].map((k) => (
                  <Skeleton key={k} className="h-56 rounded-3xl" />
                ))}
              </div>
            ) : pendingVendors.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card rounded-3xl border border-border/40 shadow-card flex flex-col items-center py-20 text-center"
                data-ocid="agent_kyc.empty_state"
              >
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-success/10 to-success/5 flex items-center justify-center mb-4 shadow-card">
                  <UserCheck className="w-10 h-10 text-success/60" />
                </div>
                <p className="text-lg font-semibold text-foreground">
                  All KYC up to date
                </p>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                  No pending verifications at this time. Great work!
                </p>
              </motion.div>
            ) : (
              <div className="space-y-4" data-ocid="agent_kyc.list">
                {pendingVendors.map((v, i) => (
                  <KycCard
                    key={v.id}
                    vendor={v}
                    index={i}
                    onRefresh={handleRefresh}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="h-8" />
        </div>
      </Layout>
    </AuthGuard>
  );
}
