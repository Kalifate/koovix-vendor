import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import type { Role } from "@/types";
import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Eye,
  EyeOff,
  Refrigerator,
  Shield,
  Smartphone,
  Snowflake,
  Zap,
} from "lucide-react";
import { useState } from "react";

const DEMO_SHORTCUTS: {
  role: Role;
  label: string;
  desc: string;
  icon: typeof BookOpen;
}[] = [
  {
    role: "Vendor",
    label: "Vendor",
    desc: "Fish seller · Lagos",
    icon: BookOpen,
  },
  {
    role: "FieldAgent",
    label: "Field Agent",
    desc: "Device activation",
    icon: Smartphone,
  },
  { role: "Admin", label: "Admin", desc: "Full platform access", icon: Shield },
];

export default function LoginPage() {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!phone.trim()) {
      setError("Enter your phone number.");
      return;
    }
    if (pin.length < 4) {
      setError("PIN must be at least 4 digits.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const ok = login(phone.trim(), pin);
    setLoading(false);
    if (ok) navigate({ to: "/dashboard" });
    else setError("Invalid credentials. Please try again.");
  };

  const handleDemo = (role: Role) => {
    loginAsDemo(role);
    if (role === "Admin") navigate({ to: "/admin" });
    else if (role === "FieldAgent") navigate({ to: "/agent" });
    else navigate({ to: "/dashboard" });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-mesh"
      data-ocid="login.page"
    >
      {/* Animated background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-[0.07] blur-[100px] pointer-events-none animate-blob bg-primary" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-[0.06] blur-[120px] pointer-events-none animate-blob bg-accent [animation-delay:-4s]" />
      <div className="absolute top-[40%] left-[60%] w-[300px] h-[300px] rounded-full opacity-[0.05] blur-[80px] pointer-events-none animate-blob bg-primary [animation-delay:-2s]" />

      {/* Subtle grid pattern overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, oklch(var(--foreground)) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="w-full max-w-[440px] relative z-10">
        {/* Glass card */}
        <div className="glass-card-strong rounded-[2rem] shadow-2xl overflow-hidden animate-scale-in">
          {/* Header with gradient */}
          <div className="relative px-8 pt-10 pb-8 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-accent/80" />
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-xl" />
            </div>

            <div className="relative z-10 flex flex-col items-center">
              {/* Animated logo */}
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-sm flex items-center justify-center shadow-lg animate-float">
                  <div className="flex items-center gap-1">
                    <Snowflake
                      className="w-6 h-6 text-white/90"
                      strokeWidth={2}
                    />
                    <span className="text-2xl font-display font-extrabold text-white">
                      K
                    </span>
                  </div>
                </div>
                {/* Glow ring */}
                <div className="absolute -inset-2 rounded-2xl border border-white/10 animate-ping [animation-duration:3s]" />
              </div>

              <h1 className="text-2xl font-display font-bold text-white leading-tight tracking-tight">
                Koovix-Vendor
              </h1>
              <p className="text-white/70 text-sm mt-1.5 font-medium flex items-center gap-1.5">
                <Refrigerator className="w-3.5 h-3.5" />
                Smart Refrigeration Platform
                <Zap className="w-3.5 h-3.5" />
              </p>
            </div>
          </div>

          {/* Form body */}
          <div className="px-8 py-8 space-y-6">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                Welcome back
              </p>
              <p className="text-xs text-muted-foreground">
                Sign in to manage your refrigeration business
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="lp-phone"
                  className="text-[11px] font-bold text-foreground/60 uppercase tracking-widest"
                >
                  Phone Number
                </Label>
                <div className="relative">
                  <Input
                    id="lp-phone"
                    type="tel"
                    placeholder="+2348012345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField(null)}
                    className="h-12 rounded-xl bg-muted/40 border-border/50 text-sm transition-all duration-300 input-glow focus:border-primary/50"
                    data-ocid="login.phone_input"
                  />
                  {focusedField === "phone" && (
                    <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full animate-shimmer" />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="lp-pin"
                    className="text-[11px] font-bold text-foreground/60 uppercase tracking-widest"
                  >
                    PIN
                  </Label>
                  <button
                    type="button"
                    className="text-[11px] text-primary/70 hover:text-primary font-medium transition-colors"
                  >
                    Forgot PIN?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="lp-pin"
                    type={showPin ? "text" : "password"}
                    placeholder="Enter your PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    onFocus={() => setFocusedField("pin")}
                    onBlur={() => setFocusedField(null)}
                    maxLength={6}
                    className="h-12 rounded-xl bg-muted/40 border-border/50 text-sm pr-12 transition-all duration-300 input-glow focus:border-primary/50"
                    data-ocid="login.pin_input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((s) => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-muted/60"
                    aria-label={showPin ? "Hide PIN" : "Show PIN"}
                  >
                    {showPin ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  {focusedField === "pin" && (
                    <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full animate-shimmer" />
                  )}
                </div>
              </div>

              {error && (
                <div
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium animate-slide-up"
                  data-ocid="login.error_state"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl font-semibold text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 bg-gradient-to-r from-primary to-primary/90"
                data-ocid="login.submit_button"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
                or try a demo
              </span>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
            </div>

            {/* Demo shortcuts */}
            <div className="grid grid-cols-3 gap-2.5">
              {DEMO_SHORTCUTS.map(({ role, label, desc, icon: Icon }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleDemo(role)}
                  className="flex flex-col items-center gap-2 p-3.5 rounded-2xl bg-muted/30 border border-border/30 hover:bg-primary/5 hover:border-primary/20 hover:shadow-md transition-all duration-300 text-center group"
                  data-ocid={`login.demo_${role.toLowerCase()}_button`}
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/15 flex items-center justify-center group-hover:from-primary/20 group-hover:to-accent/10 group-hover:border-primary/25 transition-all duration-300">
                    <Icon className="w-4 h-4 text-primary group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <span className="text-[11px] font-semibold text-foreground leading-tight">
                    {label}
                  </span>
                  <span className="text-[10px] text-muted-foreground leading-tight">
                    {desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-[11px] text-foreground/30">
            © {new Date().getFullYear()} Koovix-Vendor · Secure IoT Platform
          </p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-[10px] text-foreground/20">Privacy</span>
            <span className="w-0.5 h-0.5 rounded-full bg-foreground/20" />
            <span className="text-[10px] text-foreground/20">Terms</span>
            <span className="w-0.5 h-0.5 rounded-full bg-foreground/20" />
            <span className="text-[10px] text-foreground/20">Support</span>
          </div>
        </div>
      </div>
    </div>
  );
}
