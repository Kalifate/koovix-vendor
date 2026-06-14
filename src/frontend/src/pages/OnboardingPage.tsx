import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useBackend } from "@/hooks/useBackend";
import type { BusinessType } from "@/types";
import { useNavigate } from "@tanstack/react-router";
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileCheck,
  MapPin,
  ShieldCheck,
  Store,
  User,
  Wallet,
  Zap,
} from "lucide-react";
import { useState } from "react";

const STEPS = [
  { label: "Personal", icon: User, desc: "Your details" },
  { label: "Business", icon: Building2, desc: "Business info" },
  { label: "Store", icon: Store, desc: "Store location" },
  { label: "Identity", icon: ShieldCheck, desc: "KYC verification" },
  { label: "Payment Plan", icon: CreditCard, desc: "Choose plan" },
  { label: "Review", icon: FileCheck, desc: "Confirm & submit" },
] as const;

const BUSINESS_TYPES: { value: BusinessType; label: string }[] = [
  { value: "fish", label: "Fish" },
  { value: "meat", label: "Meat" },
  { value: "fruit", label: "Fruit" },
  { value: "vegetables", label: "Vegetable" },
  { value: "beverages", label: "Beverage" },
  { value: "dairy", label: "Dairy" },
  { value: "ice_cream", label: "Ice Cream" },
];

interface FormData {
  fullName: string;
  phone: string;
  email: string;
  businessType: BusinessType | "";
  businessLocation: string;
  storeLocation: string;
  storeDescription: string;
  nationalId: string;
  bvn: string;
  nin: string;
  paymentModel: "outright" | "installment" | "subscription" | "";
}

const INIT: FormData = {
  fullName: "",
  phone: "",
  email: "",
  businessType: "",
  businessLocation: "",
  storeLocation: "",
  storeDescription: "",
  nationalId: "",
  bvn: "",
  nin: "",
  paymentModel: "",
};

export default function OnboardingPage() {
  const { user } = useAuth();
  const { backend } = useBackend();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(INIT);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof FormData, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const progressPercent = ((step + 1) / STEPS.length) * 100;

  const handleSubmit = async () => {
    if (!backend || !user) return;
    setSubmitting(true);
    setError("");
    try {
      await backend.createVendor(
        JSON.stringify({
          userId: user.userId,
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          businessType: form.businessType,
          businessLocation: form.businessLocation,
          storeLocation: form.storeLocation,
          kycStatus: "pending",
          createdAt: new Date().toISOString(),
        }),
        form.paymentModel || null,
      );
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Submission failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <Layout>
        <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-8 bg-background min-h-[calc(100vh-4.5rem)]">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-display font-bold text-foreground">
              Complete Your Profile
            </h1>
            <p className="text-sm text-muted-foreground">
              Tell us about yourself and your business to get started
            </p>
          </div>

          {/* Progress bar */}
          <div className="space-y-3" data-ocid="onboarding.progress">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">
                Step {step + 1} of {STEPS.length}
              </span>
              <span className="text-muted-foreground">
                {Math.round(progressPercent)}% complete
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Step indicator pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {STEPS.map((s, i) => {
              const StepIcon = s.icon;
              const isActive = i === step;
              const isCompleted = i < step;
              return (
                <div
                  key={s.label}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-300 shrink-0 ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-elevated"
                      : isCompleted
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "bg-muted/60 text-muted-foreground border border-border/30"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <StepIcon className="w-3.5 h-3.5" />
                  )}
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>

          <Card
            className="p-6 md:p-8 space-y-6 bg-card/80 backdrop-blur-sm rounded-2xl shadow-card-hover border border-border/40 animate-slide-up"
            data-ocid="onboarding.form_card"
          >
            {/* Step 1 — Personal Info */}
            {step === 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Personal Information
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Let us know who you are
                    </p>
                  </div>
                </div>
                <div className="grid gap-5">
                  <div className="space-y-2">
                    <Label
                      htmlFor="fullName"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      Full Name
                    </Label>
                    <Input
                      id="fullName"
                      placeholder="Amina Okafor"
                      value={form.fullName}
                      onChange={(e) => set("fullName", e.target.value)}
                      className="h-11 rounded-xl bg-muted/40 border-border/50 input-glow focus:border-primary/50"
                      data-ocid="onboarding.name_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="phone"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+2348012345678"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      className="h-11 rounded-xl bg-muted/40 border-border/50 input-glow focus:border-primary/50"
                      data-ocid="onboarding.phone_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="amina@example.com"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      className="h-11 rounded-xl bg-muted/40 border-border/50 input-glow focus:border-primary/50"
                      data-ocid="onboarding.email_input"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 — Business */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Business Details
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      What do you sell?
                    </p>
                  </div>
                </div>
                <div className="grid gap-5">
                  <div className="space-y-2">
                    <Label
                      htmlFor="businessType"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      Business Type
                    </Label>
                    <Select
                      value={form.businessType}
                      onValueChange={(v) => set("businessType", v)}
                    >
                      <SelectTrigger
                        id="businessType"
                        className="h-11 rounded-xl bg-muted/40 border-border/50"
                        data-ocid="onboarding.business_type_select"
                      >
                        <SelectValue placeholder="Select your product" />
                      </SelectTrigger>
                      <SelectContent>
                        {BUSINESS_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="businessLocation"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      Business Location
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="businessLocation"
                        placeholder="Apapa Market, Lagos"
                        value={form.businessLocation}
                        onChange={(e) =>
                          set("businessLocation", e.target.value)
                        }
                        className="h-11 rounded-xl bg-muted/40 border-border/50 pl-10 input-glow focus:border-primary/50"
                        data-ocid="onboarding.business_location_input"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3 — Store */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center">
                    <Store className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Store Details
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Where customers find you
                    </p>
                  </div>
                </div>
                <div className="grid gap-5">
                  <div className="space-y-2">
                    <Label
                      htmlFor="storeLocation"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      Store Location
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="storeLocation"
                        placeholder="Stall 14, Apapa Fish Market"
                        value={form.storeLocation}
                        onChange={(e) => set("storeLocation", e.target.value)}
                        className="h-11 rounded-xl bg-muted/40 border-border/50 pl-10 input-glow focus:border-primary/50"
                        data-ocid="onboarding.store_location_input"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="storeDesc"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      Store Description
                    </Label>
                    <Input
                      id="storeDesc"
                      placeholder="Fresh fish stall near the main gate"
                      value={form.storeDescription}
                      onChange={(e) => set("storeDescription", e.target.value)}
                      className="h-11 rounded-xl bg-muted/40 border-border/50 input-glow focus:border-primary/50"
                      data-ocid="onboarding.store_description_input"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4 — Identity */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Identity Verification
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Required for KYC compliance
                    </p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Your data is encrypted and securely stored. We only use this
                    information to verify your identity and comply with
                    regulatory requirements.
                  </p>
                </div>
                <div className="grid gap-5">
                  <div className="space-y-2">
                    <Label
                      htmlFor="nationalId"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      National ID Number
                    </Label>
                    <Input
                      id="nationalId"
                      placeholder="NID-XXXXXXXXXX"
                      value={form.nationalId}
                      onChange={(e) => set("nationalId", e.target.value)}
                      className="h-11 rounded-xl bg-muted/40 border-border/50 input-glow focus:border-primary/50"
                      data-ocid="onboarding.national_id_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="bvn"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      BVN
                    </Label>
                    <Input
                      id="bvn"
                      placeholder="22XXXXXXXXX"
                      maxLength={11}
                      value={form.bvn}
                      onChange={(e) => set("bvn", e.target.value)}
                      className="h-11 rounded-xl bg-muted/40 border-border/50 input-glow focus:border-primary/50"
                      data-ocid="onboarding.bvn_input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="nin"
                      className="text-xs font-semibold text-foreground/70 uppercase tracking-wider"
                    >
                      NIN
                    </Label>
                    <Input
                      id="nin"
                      placeholder="XXXXXXXXXXX"
                      maxLength={11}
                      value={form.nin}
                      onChange={(e) => set("nin", e.target.value)}
                      className="h-11 rounded-xl bg-muted/40 border-border/50 input-glow focus:border-primary/50"
                      data-ocid="onboarding.nin_input"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 5 — Payment Plan */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Payment Plan
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Choose how you want to pay for your device
                    </p>
                  </div>
                </div>
                <div className="grid gap-4">
                  {[
                    {
                      value: "outright" as const,
                      title: "Own Outright",
                      description:
                        "Pay once, own your device forever. No ongoing payments.",
                      icon: Zap,
                    },
                    {
                      value: "installment" as const,
                      title: "Pay in Installments",
                      description:
                        "Spread the cost over time with manageable installments.",
                      icon: CreditCard,
                    },
                    {
                      value: "subscription" as const,
                      title: "Pay-As-You-Go",
                      description: "Subscribe and pay based on actual usage.",
                      icon: Wallet,
                    },
                  ].map((option) => {
                    const OptionIcon = option.icon;
                    const selected = form.paymentModel === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => set("paymentModel", option.value)}
                        data-ocid={`onboarding.payment_${option.value}_button`}
                        className={`flex items-start gap-4 p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                          selected
                            ? "border-primary bg-primary/[0.04] shadow-card"
                            : "border-border/40 bg-card hover:border-primary/30 hover:shadow-card"
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            selected
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted/60 text-muted-foreground"
                          }`}
                        >
                          <OptionIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-foreground">
                              {option.title}
                            </h3>
                            {selected && (
                              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            {option.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 6 — Review */}
            {step === 5 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center">
                    <FileCheck className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Review &amp; Submit
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Confirm your details before submitting
                    </p>
                  </div>
                </div>
                <div className="space-y-1 rounded-xl border border-border/40 overflow-hidden">
                  {[
                    { label: "Full Name", value: form.fullName },
                    { label: "Phone", value: form.phone },
                    { label: "Email", value: form.email },
                    {
                      label: "Business Type",
                      value:
                        BUSINESS_TYPES.find(
                          (t) => t.value === form.businessType,
                        )?.label ?? form.businessType,
                    },
                    {
                      label: "Business Location",
                      value: form.businessLocation,
                    },
                    { label: "Store Location", value: form.storeLocation },
                    {
                      label: "National ID",
                      value: form.nationalId
                        ? `${form.nationalId.slice(0, 4)}****`
                        : "—",
                    },
                    {
                      label: "BVN",
                      value: form.bvn ? `${form.bvn.slice(0, 3)}****` : "—",
                    },
                    {
                      label: "NIN",
                      value: form.nin ? `${form.nin.slice(0, 3)}****` : "—",
                    },
                    {
                      label: "Payment Plan",
                      value:
                        form.paymentModel === "outright"
                          ? "Own Outright"
                          : form.paymentModel === "installment"
                            ? "Pay in Installments"
                            : form.paymentModel === "subscription"
                              ? "Pay-As-You-Go"
                              : "—",
                    },
                  ].map(({ label, value }, i) => (
                    <div
                      key={label}
                      className={`flex justify-between gap-3 px-4 py-3 text-sm ${
                        i % 2 === 0 ? "bg-muted/30" : "bg-transparent"
                      }`}
                    >
                      <span className="text-muted-foreground text-xs">
                        {label}
                      </span>
                      <span className="font-medium text-foreground text-right truncate max-w-[60%]">
                        {value || "—"}
                      </span>
                    </div>
                  ))}
                </div>
                {error && (
                  <div
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium"
                    data-ocid="onboarding.error_state"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
                    {error}
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Navigation */}
          <div className="flex gap-3 pt-2">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-11 rounded-xl border-primary/30 text-primary hover:bg-primary/5 transition-all duration-200"
                onClick={back}
                data-ocid="onboarding.back_button"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button
                type="button"
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-white font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                onClick={next}
                data-ocid="onboarding.next_button"
              >
                Continue
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-white font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                onClick={handleSubmit}
                disabled={submitting}
                data-ocid="onboarding.submit_button"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Submit Application
                  </span>
                )}
              </Button>
            )}
          </div>
        </div>
      </Layout>
    </AuthGuard>
  );
}
