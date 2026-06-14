import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useBackend } from "@/hooks/useBackend";
import { useIoTPolling } from "@/hooks/useIoTPolling";
import { useVendorData } from "@/hooks/useVendorData";
import type { Device } from "@/types";
import jsQR from "jsqr";
import {
  Activity,
  Battery,
  CheckCircle2,
  Cpu,
  QrCode,
  ScanLine,
  Signal,
  Smartphone,
  Thermometer,
  Wifi,
  WifiOff,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function DeviceCard({ device, index }: { device: Device; index: number }) {
  const { reading, isLoading } = useIoTPolling(device.id);
  const isActive = device.status === "connected" || device.status === "cooling";
  const isWarning = device.status === "charging" || device.status === "idle";
  return (
    <Card
      className={`p-5 space-y-5 rounded-3xl shadow-card border border-border/40 bg-gradient-to-br from-card to-muted/20 transition-all duration-300 hover:shadow-card-hover ${
        isActive
          ? "ring-1 ring-primary/15"
          : isWarning
            ? "ring-1 ring-warning/15"
            : ""
      }`}
      data-ocid={`devices.item.${index + 1}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isActive
                ? "bg-success/10"
                : isWarning
                  ? "bg-warning/10"
                  : "bg-muted"
            }`}
          >
            {isActive ? (
              <Signal className="w-5 h-5 text-success" />
            ) : isWarning ? (
              <Wifi className="w-5 h-5 text-warning" />
            ) : (
              <WifiOff className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">
              {device.model || "Koolvix-Bike"}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">
              {device.serialNumber}
            </p>
          </div>
        </div>
        <StatusBadge status={device.status} />
      </div>
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((k) => (
            <Skeleton key={k} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard
            label="Internal Temp"
            value={
              reading ? (
                <AnimatedCounter value={Math.round(reading.internalTemp)} />
              ) : (
                "—"
              )
            }
            icon={Thermometer}
            variant="primary"
          />
          <MetricCard
            label="External Temp"
            value={
              reading ? (
                <AnimatedCounter value={Math.round(reading.externalTemp)} />
              ) : (
                "—"
              )
            }
            icon={Thermometer}
            variant="default"
          />
          <MetricCard
            label="Battery"
            value={
              reading ? (
                <AnimatedCounter value={Math.round(reading.batteryPercent)} />
              ) : (
                "—"
              )
            }
            icon={Battery}
            variant="accent"
          />
          <MetricCard
            label="Solar Input"
            value={
              reading ? (
                <AnimatedCounter value={Math.round(reading.solarInputWatts)} />
              ) : (
                "—"
              )
            }
            icon={Zap}
            variant="success"
          />
        </div>
      )}
    </Card>
  );
}

function QrScannerModal({
  open,
  onClose,
  onDecoded,
}: {
  open: boolean;
  onClose: () => void;
  onDecoded: (text: string) => void;
}) {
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
        data-ocid="devices.qr_dialog"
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
                Please enter the serial number manually.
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

function RegisterDeviceModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { user } = useAuth();
  const { backend } = useBackend();
  const [serial, setSerial] = useState("");
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"qr" | "manual">("qr");
  const [scanned, setScanned] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backend || !serial.trim()) return;
    setSaving(true);
    try {
      const result = await backend.registerDevice(
        serial.trim(),
        user?.userId ?? "",
        user?.userId ?? "",
      );
      if (result.__kind__ === "ok") {
        toast.success("Device registered successfully!");
        setSerial("");
        setScanned(false);
        onSuccess();
        onClose();
      } else {
        toast.error(`Registration failed: ${result.err}`);
      }
    } catch {
      toast.error("Failed to register device. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const onQrDecoded = (text: string) => {
    setSerial(text);
    setScanned(true);
    setQrOpen(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
        <DialogContent
          className="max-w-md rounded-3xl border border-border/50 shadow-card-hover"
          data-ocid="devices.register_dialog"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <Smartphone className="w-4 h-4 text-primary" />
              </div>
              Connect Device
            </DialogTitle>
          </DialogHeader>

          <Tabs value={tab} onValueChange={(v) => setTab(v as "qr" | "manual")}>
            <TabsList className="w-full bg-muted/50 rounded-2xl p-1.5 h-auto mt-2">
              <TabsTrigger
                value="qr"
                className="flex-1 rounded-xl py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
                data-ocid="devices.qr_tab"
              >
                <QrCode className="w-4 h-4 mr-2" />
                Scan QR Code
              </TabsTrigger>
              <TabsTrigger
                value="manual"
                className="flex-1 rounded-xl py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all"
                data-ocid="devices.manual_tab"
              >
                <Zap className="w-4 h-4 mr-2" />
                Enter Serial
              </TabsTrigger>
            </TabsList>

            <TabsContent value="qr" className="space-y-4 mt-5">
              {!scanned ? (
                <button
                  type="button"
                  className="w-full flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border-2 border-dashed border-primary/25 cursor-pointer hover:border-primary/50 hover:bg-primary/10 transition-all duration-300"
                  onClick={() => setQrOpen(true)}
                  data-ocid="devices.qr_button"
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
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-success/5 border border-success/20"
                >
                  <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">
                      Scanned serial
                    </p>
                    <p className="text-sm font-mono font-semibold text-success truncate">
                      {serial}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="shrink-0 text-xs h-8"
                    onClick={() => {
                      setSerial("");
                      setScanned(false);
                    }}
                    data-ocid="devices.rescan_button"
                  >
                    Rescan
                  </Button>
                </motion.div>
              )}
            </TabsContent>

            <TabsContent value="manual" className="space-y-4 mt-5">
              <div className="space-y-1.5">
                <Label htmlFor="reg-serial">Serial Number</Label>
                <Input
                  id="reg-serial"
                  placeholder="KVX-20240301-XXX"
                  value={serial}
                  onChange={(e) => {
                    setSerial(e.target.value);
                    setScanned(false);
                  }}
                  className="font-mono rounded-2xl h-12 bg-muted/30 border-border/40 focus:border-primary/40"
                  data-ocid="devices.serial_input"
                />
              </div>
            </TabsContent>
          </Tabs>

          <form onSubmit={handleActivate} className="space-y-4 mt-2">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 rounded-2xl h-11"
                onClick={onClose}
                data-ocid="devices.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 rounded-2xl h-11"
                disabled={saving || !serial.trim()}
                data-ocid="devices.submit_button"
              >
                <Smartphone className="w-4 h-4 mr-1.5" />
                {saving ? "Registering…" : "Register"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <QrScannerModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        onDecoded={onQrDecoded}
      />
    </>
  );
}

export default function DevicesPage() {
  const { user } = useAuth();
  const { devices, isLoading, refetch } = useVendorData(user?.userId);
  const [registerOpen, setRegisterOpen] = useState(false);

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
                  <Activity className="w-4 h-4 text-white/70" />
                  <span className="text-xs font-medium text-white/70 uppercase tracking-wider">
                    Device Management
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                  My Devices
                </h1>
                <p className="text-white/60 text-sm mt-1.5">
                  {devices.length} device{devices.length !== 1 ? "s" : ""}{" "}
                  paired to your account
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRegisterOpen(true)}
                className="flex items-center gap-2 bg-white text-primary font-semibold text-sm px-5 py-2.5 rounded-xl shadow-lg hover:bg-white/90 hover:shadow-xl transition-all duration-300"
                data-ocid="devices.register_button"
              >
                <QrCode className="w-4 h-4" /> Connect Device
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-5">
              {[1, 2].map((k) => (
                <Skeleton key={k} className="h-56 rounded-3xl" />
              ))}
            </div>
          ) : devices.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-3xl border border-border/40 shadow-card"
              data-ocid="devices.empty_state"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Cpu className="w-8 h-8 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                No devices registered
              </p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                Register your Koolvix-Bike to start monitoring temperature,
                battery, and solar metrics
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {devices.map((device, i) => (
                <DeviceCard key={device.id} device={device} index={i} />
              ))}
            </div>
          )}
        </div>

        <RegisterDeviceModal
          open={registerOpen}
          onClose={() => setRegisterOpen(false)}
          onSuccess={() => refetch()}
        />
      </Layout>
    </AuthGuard>
  );
}
