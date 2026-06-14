import { useBackend } from "@/hooks/useBackend";
import type {
  Device,
  InventoryItem,
  Notification,
  Payment,
  Vendor,
} from "@/types";
import { useCallback, useEffect, useState } from "react";

interface VendorDataState {
  vendor: Vendor | null;
  devices: Device[];
  payments: Payment[];
  inventory: InventoryItem[];
  notifications: Notification[];
  isLoading: boolean;
  error: string | null;
}

const INITIAL_STATE: VendorDataState = {
  vendor: null,
  devices: [],
  payments: [],
  inventory: [],
  notifications: [],
  isLoading: false,
  error: null,
};

function safeParse<T>(json: string): T | null {
  try {
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

function parseArray<T>(items: string[]): T[] {
  return items.flatMap((item) => {
    const parsed = safeParse<T>(item);
    return parsed !== null ? [parsed] : [];
  });
}

export interface UseVendorDataReturn extends VendorDataState {
  refetch: () => Promise<void>;
}

/**
 * Fetches all vendor-related data: profile, devices, payments, inventory,
 * and notifications. Exposes a refetch callback for manual refresh.
 */
export function useVendorData(userId: string | undefined): UseVendorDataReturn {
  const { backend, isLoading: backendLoading } = useBackend();
  const [state, setState] = useState<VendorDataState>(INITIAL_STATE);

  const fetchAll = useCallback(async () => {
    if (!backend || !userId) return;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // Fetch vendor profile by numeric ID derived from userId
      const numId = BigInt(userId.replace(/\D/g, "") || "1");
      const [
        vendorRaw,
        deviceStrs,
        paymentStrs,
        inventoryStrs,
        notificationStrs,
      ] = await Promise.all([
        backend.getVendor(numId),
        backend.getVendorDevices(userId),
        backend.getVendorPayments(userId),
        backend.getVendorInventory(userId),
        backend.getVendorNotifications(userId),
      ]);

      const vendor = vendorRaw ? safeParse<Vendor>(vendorRaw) : null;
      const devices = parseArray<Device>(deviceStrs);
      const payments = parseArray<Payment>(paymentStrs);
      const inventory = parseArray<InventoryItem>(inventoryStrs);
      const notifications = parseArray<Notification>(notificationStrs);

      setState({
        vendor,
        devices,
        payments,
        inventory,
        notifications,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error:
          err instanceof Error ? err.message : "Failed to load vendor data",
      }));
    }
  }, [backend, userId]);

  useEffect(() => {
    if (!backendLoading && backend && userId) {
      void fetchAll();
    }
  }, [fetchAll, backend, backendLoading, userId]);

  return { ...state, refetch: fetchAll };
}
