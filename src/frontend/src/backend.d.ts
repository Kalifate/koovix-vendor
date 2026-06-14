import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface backendInterface {
    activateDevice(id: bigint): Promise<boolean>;
    addAuditLog(data: string): Promise<bigint>;
    addInventoryItem(data: string): Promise<bigint>;
    addIoTReading(data: string): Promise<bigint>;
    createDevice(data: string): Promise<bigint>;
    createLeaseContract(data: string): Promise<bigint>;
    createNotification(data: string): Promise<bigint>;
    createPAYGAccount(data: string): Promise<bigint>;
    createPayment(data: string): Promise<bigint>;
    createSupportTicket(data: string): Promise<bigint>;
    createVendor(data: string, paymentModel: string | null): Promise<bigint>;
    deleteInventoryItem(id: bigint): Promise<boolean>;
    getAdminStats(): Promise<{
        activeDevices: bigint;
        pendingKyc: bigint;
        totalRevenue: number;
        totalVendors: bigint;
    }>;
    getDevice(id: bigint): Promise<string | null>;
    getDeviceMetricsSummary(): Promise<Array<{
        status: string;
        latestReading?: string;
        serialNumber: string;
        deviceId: string;
    }>>;
    getLatestReading(deviceId: bigint): Promise<string | null>;
    getLeaseContract(vendorId: bigint): Promise<string | null>;
    getMockReading(deviceId: bigint): Promise<string>;
    getSupportTicket(id: bigint): Promise<string | null>;
    getVendor(id: bigint): Promise<string | null>;
    getVendorDevices(vendorId: string): Promise<Array<string>>;
    getVendorInventory(vendorId: string): Promise<Array<string>>;
    getVendorNotifications(vendorId: string): Promise<Array<string>>;
    getVendorPayments(vendorId: string): Promise<Array<string>>;
    listAuditLogs(): Promise<Array<string>>;
    listDevices(): Promise<Array<string>>;
    listInventory(vendorId: bigint): Promise<Array<string>>;
    listNotifications(userId: bigint): Promise<Array<string>>;
    listPayments(vendorId: bigint): Promise<Array<string>>;
    listSupportTickets(): Promise<Array<string>>;
    listVendors(): Promise<Array<string>>;
    lockDevice(id: bigint): Promise<boolean>;
    markNotificationRead(id: bigint): Promise<boolean>;
    rechargeCredit(id: bigint, amount: bigint): Promise<boolean>;
    registerDevice(serialNumber: string, vendorId: string, agentId: string): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    suspendVendor(id: bigint): Promise<boolean>;
    unlockDevice(id: bigint): Promise<boolean>;
    updateDevice(id: bigint, data: string): Promise<boolean>;
    updateInventoryItem(id: bigint, data: string): Promise<boolean>;
    updateLeaseContract(id: bigint, data: string): Promise<boolean>;
    updatePAYGAccount(id: bigint, data: string): Promise<boolean>;
    updatePaymentStatus(id: bigint, status: string): Promise<boolean>;
    updateSupportTicket(id: bigint, data: string): Promise<boolean>;
    updateVendor(id: bigint, data: string, paymentModel: string | null): Promise<boolean>;
    updateVendorKycDocuments(vendorId: string, passportKey: string, nationalIdKey: string, bvnDocKey: string | null): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    verifyKyc(id: bigint, status: string): Promise<boolean>;
}
