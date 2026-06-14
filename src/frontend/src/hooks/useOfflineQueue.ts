import { useBackend } from "@/hooks/useBackend";
import { useOffline } from "@/hooks/useOffline";
import type { InventoryItem, Notification, Vendor } from "@/types";
import { useCallback, useEffect, useRef } from "react";

const QUEUE_KEY = "koovix_offline_queue";

export type QueuedOp =
  | { type: "createVendor"; payload: Omit<Vendor, "id" | "createdAt"> }
  | {
      type: "updateInventoryItem";
      payload: { id: string } & Partial<InventoryItem>;
    }
  | {
      type: "addInventoryItem";
      payload: Omit<InventoryItem, "id" | "createdAt" | "updatedAt">;
    }
  | {
      type: "createNotification";
      payload: Omit<Notification, "id" | "isRead" | "createdAt">;
    };

interface QueueEntry {
  id: string;
  op: QueuedOp;
  enqueuedAt: string;
  retries: number;
}

function readQueue(): QueueEntry[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueueEntry[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(entries: QueueEntry[]): void {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(entries));
}

export interface UseOfflineQueueReturn {
  enqueue: (op: QueuedOp) => void;
  processQueue: () => Promise<void>;
  queueLength: () => number;
}

/**
 * Manages an offline sync queue in localStorage.
 * Auto-processes when the browser comes back online.
 */
export function useOfflineQueue(): UseOfflineQueueReturn {
  const { backend } = useBackend();
  const { isOnline } = useOffline();
  const processingRef = useRef(false);

  const enqueue = useCallback((op: QueuedOp) => {
    const queue = readQueue();
    const entry: QueueEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      op,
      enqueuedAt: new Date().toISOString(),
      retries: 0,
    };
    writeQueue([...queue, entry]);
  }, []);

  const processQueue = useCallback(async () => {
    if (!backend || processingRef.current) return;
    const queue = readQueue();
    if (queue.length === 0) return;

    processingRef.current = true;
    const remaining: QueueEntry[] = [];

    for (const entry of queue) {
      try {
        const { op } = entry;
        if (op.type === "createVendor") {
          await backend.createVendor(
            JSON.stringify({
              ...op.payload,
              createdAt: new Date().toISOString(),
            }),
            op.payload.paymentModel ?? null,
          );
        } else if (op.type === "addInventoryItem") {
          await backend.addInventoryItem(
            JSON.stringify({
              ...op.payload,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }),
          );
        } else if (op.type === "updateInventoryItem") {
          const { id, ...rest } = op.payload;
          await backend.updateInventoryItem(
            BigInt(id),
            JSON.stringify({ ...rest, updatedAt: new Date().toISOString() }),
          );
        } else if (op.type === "createNotification") {
          await backend.createNotification(
            JSON.stringify({
              ...op.payload,
              isRead: false,
              createdAt: new Date().toISOString(),
            }),
          );
        }
      } catch {
        // Keep failed entries (up to 3 retries)
        if (entry.retries < 3) {
          remaining.push({ ...entry, retries: entry.retries + 1 });
        }
      }
    }

    writeQueue(remaining);
    processingRef.current = false;
  }, [backend]);

  // Auto-process when coming back online
  useEffect(() => {
    if (isOnline && backend) {
      void processQueue();
    }
  }, [isOnline, backend, processQueue]);

  const queueLength = useCallback(() => readQueue().length, []);

  return { enqueue, processQueue, queueLength };
}
