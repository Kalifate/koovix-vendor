// ─── Roles ───────────────────────────────────────────────────────────────────
export type Role = "Vendor" | "FieldAgent" | "Admin";

// ─── KYC ─────────────────────────────────────────────────────────────────────
export type KycStatus = "pending" | "verified" | "rejected" | "not_submitted";

// ─── Device ──────────────────────────────────────────────────────────────────
export type DeviceStatus =
  | "connected"
  | "offline"
  | "cooling"
  | "idle"
  | "charging";

export type ChargingSource = "solar" | "pedal" | "grid" | "none";

export interface Device {
  id: string;
  serialNumber: string;
  vendorId: string;
  status: DeviceStatus;
  activatedAt: string;
  firmwareVersion: string;
  model: string;
}

// ─── IoT Readings ────────────────────────────────────────────────────────────
export interface IoTReading {
  deviceId: string;
  timestamp: string;
  internalTemp: number; // °C
  externalTemp: number; // °C
  coolingEfficiency: number; // 0-100%
  compressorStatus: "on" | "off" | "fault";
  batteryPercent: number; // 0-100
  chargingSource: ChargingSource;
  remainingRuntimeMinutes: number;
  batteryHealth: "good" | "fair" | "poor";
  solarInputWatts: number;
  dailySolarWh: number;
  monthlySolarWh: number;
  dailyPedalWh: number;
  weeklyPedalWh: number;
  monthlyPedalWh: number;
}

// ─── Vendor ──────────────────────────────────────────────────────────────────
export type BusinessType =
  | "fish"
  | "meat"
  | "fruit"
  | "vegetables"
  | "ice_cream"
  | "dairy"
  | "beverages"
  | "other";

export interface Vendor {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  businessType: BusinessType;
  businessLocation: string;
  storeLocation: string;
  kycStatus: KycStatus;
  deviceId?: string;
  createdAt: string;
  agentId?: string;
  paymentModel?: "outright" | "installment" | "subscription";
}

// ─── Auth User ───────────────────────────────────────────────────────────────
export interface AuthUser {
  userId: string;
  role: Role;
  fullName: string;
  phone: string;
  isAuthenticated: boolean;
}

// ─── Payments ────────────────────────────────────────────────────────────────
export type PaymentStatus = "pending" | "completed" | "failed" | "overdue";
export type PaymentFrequency = "daily" | "weekly" | "monthly";
export type PaymentMethod =
  | "paystack"
  | "flutterwave"
  | "moniepoint"
  | "bank_transfer"
  | "ussd"
  | "mobile_money";

export interface Payment {
  id: string;
  vendorId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  reference: string;
  createdAt: string;
  description: string;
}

export interface LeaseContract {
  id: string;
  vendorId: string;
  deviceId: string;
  devicePrice: number;
  amountPaid: number;
  outstandingBalance: number;
  nextPaymentDate: string;
  frequency: PaymentFrequency;
  contractStartDate: string;
  contractEndDate: string;
  currency: string;
}

export interface PAYGAccount {
  id: string;
  vendorId: string;
  creditBalance: number;
  currency: string;
  remainingUsageDays: number;
  autoRenew: boolean;
  lastRechargeDate: string;
}

// ─── Inventory ───────────────────────────────────────────────────────────────
export type InventoryCategory =
  | "fish"
  | "meat"
  | "fruit"
  | "ice_cream"
  | "dairy"
  | "beverages"
  | "vegetables"
  | "other";

export interface InventoryItem {
  id: string;
  vendorId: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  currency: string;
  expiryDate?: string;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Notifications ───────────────────────────────────────────────────────────
export type NotificationType =
  | "high_temperature"
  | "low_battery"
  | "payment_due"
  | "payment_overdue"
  | "subscription_expiring"
  | "device_fault"
  | "maintenance_reminder"
  | "solar_issue"
  | "compressor_issue"
  | "credit_low"
  | "credit_exhausted"
  | "general";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  deviceId?: string;
}

// ─── Support Tickets ─────────────────────────────────────────────────────────
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "critical";

export interface SupportTicket {
  id: string;
  vendorId: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedAgentId?: string;
  createdAt: string;
  updatedAt: string;
  deviceId?: string;
}

// ─── Audit Logs ──────────────────────────────────────────────────────────────
export type AuditAction =
  | "user_created"
  | "user_suspended"
  | "user_verified"
  | "device_activated"
  | "device_locked"
  | "device_unlocked"
  | "payment_recorded"
  | "role_assigned"
  | "login"
  | "logout"
  | "kyc_approved"
  | "kyc_rejected";

export interface AuditLog {
  id: string;
  actorId: string;
  actorRole: Role;
  action: AuditAction;
  targetId?: string;
  targetType?: string;
  metadata?: Record<string, string>;
  createdAt: string;
  ipAddress?: string;
}

// ─── Nav Item ────────────────────────────────────────────────────────────────
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: number;
}
