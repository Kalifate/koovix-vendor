import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Bell,
  ChevronRight,
  Globe,
  Lock,
  Moon,
  Shield,
  Smartphone,
  Sun,
  User,
} from "lucide-react";
import { useState } from "react";

const SECTIONS = [
  {
    icon: Shield,
    label: "Security",
    description: "Change PIN and manage active sessions",
    badge: null,
    color: "bg-success/10 text-success border-success/15",
  },
  {
    icon: Smartphone,
    label: "Device Settings",
    description: "Temperature thresholds and auto-cooling",
    badge: null,
    color: "bg-primary/10 text-primary border-primary/15",
  },
  {
    icon: Lock,
    label: "Privacy",
    description: "Data sharing and account permissions",
    badge: null,
    color: "bg-warning/10 text-warning border-warning/15",
  },
  {
    icon: Globe,
    label: "Language",
    description: "English, Hausa, Yoruba, Igbo",
    badge: "English",
    color: "bg-accent/10 text-accent border-accent/15",
  },
];

const ALERT_TOGGLES = [
  {
    id: "temp_alert",
    label: "High Temperature Alert",
    description: "Alert when temp exceeds 10°C",
    default: true,
  },
  {
    id: "battery_alert",
    label: "Low Battery Alert",
    description: "Alert when battery drops below 20%",
    default: true,
  },
  {
    id: "payment_alert",
    label: "Payment Reminders",
    description: "Notify before payment due dates",
    default: true,
  },
  {
    id: "solar_alert",
    label: "Solar Charging Issues",
    description: "Alert on solar panel faults",
    default: false,
  },
];

export default function SettingsPage() {
  const [toggles, setToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(ALERT_TOGGLES.map((t) => [t.id, t.default])),
  );
  const [profileSaved, setProfileSaved] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const handleSave = () => {
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <AuthGuard>
      <Layout>
        <PageTransition className="p-4 md:p-6 space-y-6 bg-background min-h-full">
          {/* Hero header */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 text-primary-foreground p-6 md:p-8 shadow-elevated">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
            <div className="relative z-10">
              <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
                Settings
              </h1>
              <p className="text-sm text-primary-foreground/70 mt-1.5 max-w-md leading-relaxed">
                Manage your account, alerts, and app preferences
              </p>
            </div>
          </div>

          {/* Profile Card */}
          <Card
            className="rounded-3xl border border-border/40 shadow-card bg-card overflow-hidden"
            data-ocid="settings.profile_section"
          >
            <div className="px-6 py-5 border-b border-border/30 bg-gradient-to-r from-muted/40 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/10 shadow-sm">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Profile Information
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Your personal and business details
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="fullName"
                    className="text-xs font-semibold text-foreground"
                  >
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    defaultValue="Solar Solutions Ltd."
                    className="h-10 text-sm rounded-xl bg-muted/30 border-border/40 focus-visible:ring-primary/30"
                    data-ocid="settings.full_name_input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="phone"
                    className="text-xs font-semibold text-foreground"
                  >
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    defaultValue="+234 800 000 0000"
                    className="h-10 text-sm rounded-xl bg-muted/30 border-border/40 focus-visible:ring-primary/30"
                    data-ocid="settings.phone_input"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="text-xs font-semibold text-foreground"
                >
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue="vendor@koovix.com"
                  className="h-10 text-sm rounded-xl bg-muted/30 border-border/40 focus-visible:ring-primary/30"
                  data-ocid="settings.email_input"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="business"
                  className="text-xs font-semibold text-foreground"
                >
                  Business Location
                </Label>
                <Input
                  id="business"
                  defaultValue="Lagos, Nigeria"
                  className="h-10 text-sm rounded-xl bg-muted/30 border-border/40 focus-visible:ring-primary/30"
                  data-ocid="settings.business_location_input"
                />
              </div>
              <div className="pt-1">
                <Button
                  onClick={handleSave}
                  className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-semibold shadow-sm"
                  data-ocid="settings.save_profile_button"
                >
                  {profileSaved ? "✓ Saved!" : "Save Profile Changes"}
                </Button>
              </div>
            </div>
          </Card>

          {/* Appearance */}
          <Card className="rounded-3xl border border-border/40 shadow-card bg-card overflow-hidden">
            <div className="px-6 py-5 border-b border-border/30 bg-gradient-to-r from-muted/40 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center border border-accent/10 shadow-sm">
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Appearance
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Customize how the app looks
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-muted/50 flex items-center justify-center">
                    {darkMode ? (
                      <Moon className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Sun className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Dark Mode
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Switch between light and dark themes
                    </p>
                  </div>
                </div>
                <Switch
                  checked={darkMode}
                  onCheckedChange={setDarkMode}
                  data-ocid="settings.dark_mode_switch"
                />
              </div>
            </div>
          </Card>

          {/* Alert Preferences Card */}
          <Card
            className="rounded-3xl border border-border/40 shadow-card bg-card overflow-hidden"
            data-ocid="settings.alert_preferences_section"
          >
            <div className="px-6 py-5 border-b border-border/30 bg-gradient-to-r from-muted/40 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center border border-warning/10 shadow-sm">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Alert Preferences
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Choose which notifications you receive
                  </p>
                </div>
              </div>
            </div>
            <div className="divide-y divide-border/20">
              {ALERT_TOGGLES.map((t, i) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-muted/20 transition-colors"
                  data-ocid={`settings.alert_toggle.${i + 1}`}
                >
                  <div className="min-w-0 mr-4">
                    <p className="text-sm font-semibold text-foreground">
                      {t.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t.description}
                    </p>
                  </div>
                  <Switch
                    checked={toggles[t.id]}
                    onCheckedChange={(v) =>
                      setToggles((prev) => ({ ...prev, [t.id]: v }))
                    }
                    data-ocid={`settings.${t.id}_switch`}
                  />
                </div>
              ))}
            </div>
          </Card>

          {/* Other Settings Links */}
          <Card className="rounded-3xl border border-border/40 shadow-card bg-card overflow-hidden">
            <div className="px-6 py-5 border-b border-border/30 bg-gradient-to-r from-muted/40 to-transparent">
              <h2 className="text-sm font-bold text-foreground">
                More Settings
              </h2>
            </div>
            <div className="divide-y divide-border/20">
              {SECTIONS.map((s) => (
                <button
                  type="button"
                  key={s.label}
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-muted/20 transition-colors text-left group"
                  data-ocid={`settings.${s.label.toLowerCase().replace(/\s+/g, "_")}_link`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-sm ${s.color}`}
                  >
                    <s.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {s.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.description}
                    </p>
                  </div>
                  {s.badge && (
                    <Badge className="bg-primary/8 text-primary border-none text-[10px] mr-1 rounded-full px-2.5">
                      {s.badge}
                    </Badge>
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>
          </Card>

          {/* Version info */}
          <div className="text-center pb-2">
            <p className="text-[11px] text-muted-foreground/50 font-medium">
              Koovix-Vendor v1.0.0 · © {new Date().getFullYear()}
            </p>
          </div>
        </PageTransition>
      </Layout>
    </AuthGuard>
  );
}
