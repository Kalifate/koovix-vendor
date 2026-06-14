import { createActor } from "@/backend";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import type { Vendor } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import jsQR from "jsqr";
import {
  CheckCircle2,
  Cpu,
  QrCode,
  ScanLine,
  Smartphone,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function QrScannerModal({
  open,
  onClose,
  onDecoded,
}: { open: boolean; onClose: () => void; onDecoded: (text: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const [camError, setCamError] = useState(false);

  const stopAll = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    for (const t of streamRef.current?.getTracks() ?? []) t.stop();
    streamRef.current = null;
  }, []);

  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(tick);
      return;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imgData.data, imgData.width, imgData.height, {
      inversionAttempts: "dontInvert",
    });
    if (code?.data) {
      stopAll();
      onDecoded(code.data);
      onClose();
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [stopAll, onDecoded, onClose]);

  const startStream = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = s;
      if (videoRef.current) videoRef.current.srcObject = s;
      setCamError(false);
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setCamError(true);
    }
  }, [tick]);

  useEffect(() => {
    if (open) {
      startStream();
    } else {
      stopAll();
      setCamError(false);
    }
    return stopAll;
  }, [open, startStream, stopAll]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-sm rounded-3xl border border-border/50 shadow-card-hover"
        data-ocid="agent_devices.qr_dialog"
      >
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <ScanLine className="w-4 h-4 text-primary" />
            </div>
            Scan QR Code
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {camError ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center mb-3 shadow-card">
                <QrCode className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Camera access denied
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Please allow camera permissions and try again.
              </p>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-foreground/90 aspect-square border-2 border-primary/30 shadow-card">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="relative w-52 h-52">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-[3px] border-l-[3px] border-primary rounded-tl-xl" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-[3px] border-r-[3px] border-primary rounded-tr-xl" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-[3px] border-l-[3px] border-primary rounded-bl-xl" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-[3px] border-r-[3px] border-primary rounded-br-xl" />
                  <div className="absolute inset-x-0 top-1/2 h-0.5 bg-primary/60 animate-pulse" />
                </div>
              </div>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white text-[11px] font-medium px-4 py-1.5 rounded-full">
                Align QR code within frame
              </div>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AgentDevicesPage() {
  const { user } = useAuth();
  const { actor, isFetching } = useActor(createActor);
  const [serial, setSerial] = useState("");
  const [scanned, setScanned] = useState(false);
  const [vendorId, setVendorId] = useState("");
  const [saving, setSaving] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [success, setSuccess] = useState(false);

  const { data: vendors = [], isLoading: loadingVendors } = useQuery<Vendor[]>({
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

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor || !serial.trim() || !vendorId) return;
    setSaving(true);
    try {
      const result = await actor.registerDevice(
        serial.trim(),
        vendorId,
        user?.userId ?? "",
      );
      if (result.__kind__ === "ok") {
        toast.success("Device activated successfully!");
        setSuccess(true);
        setSerial("");
        setVendorId("");
        setScanned(false);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        toast.error(`Activation failed: ${result.err}`);
      }
    } catch {
      toast.error("Failed to activate device.");
    } finally {
      setSaving(false);
    }
  };

  const selectedVendor = vendors.find((v) => v.id === vendorId);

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
                  <Cpu className="w-3.5 h-3.5 text-white" />
                </div>
                <p className="text-xs font-semibold text-white/70 uppercase tracking-widest">
                  Field Agent
                </p>
              </div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-white">
                Device Activation
              </h1>
              <p className="text-sm text-white/70 mt-1">
                Scan or enter serial number to pair a device
              </p>
            </div>
          </div>

          <div className="px-4 -mt-6 space-y-4">
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="flex items-center gap-3 p-4 rounded-2xl bg-success text-white shadow-elevated"
                data-ocid="agent_devices.success_state"
              >
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold">Device Activated!</p>
                  <p className="text-xs text-white/80">
                    Device successfully paired to vendor
                  </p>
                </div>
              </motion.div>
            )}

            <div
              className="bg-card rounded-3xl border border-border/40 shadow-card p-6 space-y-6"
              data-ocid="agent_devices.activation_card"
            >
              <Tabs defaultValue="qr">
                <TabsList className="w-full bg-muted/50 rounded-2xl p-1.5 h-auto">
                  <TabsTrigger
                    value="qr"
                    className="flex-1 rounded-xl py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
                    data-ocid="agent_devices.qr_tab"
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    QR Scan
                  </TabsTrigger>
                  <TabsTrigger
                    value="manual"
                    className="flex-1 rounded-xl py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
                    data-ocid="agent_devices.manual_tab"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Manual Entry
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="qr" className="space-y-4 mt-5">
                  <button
                    type="button"
                    className="w-full flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border-2 border-dashed border-primary/25 cursor-pointer hover:border-primary/50 hover:bg-primary/10 transition-all duration-300"
                    onClick={() => setQrOpen(true)}
                    data-ocid="agent_devices.qr_button"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center shrink-0 shadow-card">
                      <QrCode className="w-7 h-7 text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-foreground">
                        Scan Device QR Code
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Tap to open camera scanner
                      </p>
                    </div>
                    <span className="ml-auto text-primary text-xl font-light">
                      ›
                    </span>
                  </button>
                  {serial && scanned && (
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-success/5 border border-success/20">
                      <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                      <Input
                        value={serial}
                        readOnly
                        className="font-mono border-0 bg-transparent p-0 h-auto text-sm font-semibold text-success focus-visible:ring-0"
                        data-ocid="agent_devices.scanned_serial_input"
                      />
                      <Badge
                        variant="outline"
                        className="shrink-0 text-success border-success/30 text-xs font-semibold px-2.5 py-1 rounded-lg"
                      >
                        Scanned
                      </Badge>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="manual" className="space-y-4 mt-5">
                  <div className="space-y-2">
                    <Label
                      htmlFor="serial-manual"
                      className="text-sm font-semibold"
                    >
                      Serial Number
                    </Label>
                    <Input
                      id="serial-manual"
                      placeholder="KVX-20240301-XXX"
                      value={serial}
                      onChange={(e) => {
                        setSerial(e.target.value);
                        setScanned(false);
                      }}
                      className="font-mono rounded-2xl h-12 bg-muted/30 border-border/40 focus:border-primary/40"
                      data-ocid="agent_devices.serial_input"
                    />
                  </div>
                </TabsContent>
              </Tabs>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Assign to Vendor
                </Label>
                {loadingVendors ? (
                  <Skeleton className="h-12 rounded-2xl" />
                ) : (
                  <Select value={vendorId} onValueChange={setVendorId}>
                    <SelectTrigger
                      className="rounded-2xl h-12 bg-muted/30 border-border/40"
                      data-ocid="agent_devices.vendor_select"
                    >
                      <SelectValue placeholder="Select vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      {vendors.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.fullName} —{" "}
                          <span className="text-muted-foreground text-xs">
                            {v.phone}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {selectedVendor && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/15"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0 shadow-md">
                    <span className="text-sm font-bold text-white">
                      {selectedVendor.fullName[0]}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {selectedVendor.fullName}
                    </p>
                    <StatusBadge
                      status={selectedVendor.kycStatus ?? "not_submitted"}
                    />
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-primary ml-auto shrink-0" />
                </motion.div>
              )}

              <Button
                type="button"
                className="w-full rounded-2xl h-12 text-sm font-semibold shadow-elevated"
                disabled={saving || !serial.trim() || !vendorId}
                onClick={
                  handleActivate as unknown as React.MouseEventHandler<HTMLButtonElement>
                }
                data-ocid="agent_devices.activate_button"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                {saving ? "Activating…" : "Activate Device"}
              </Button>
            </div>
          </div>
          <div className="h-8" />
        </div>
        <QrScannerModal
          open={qrOpen}
          onClose={() => setQrOpen(false)}
          onDecoded={(text) => {
            setSerial(text);
            setScanned(true);
          }}
        />
      </Layout>
    </AuthGuard>
  );
}
