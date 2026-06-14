import { useBackend } from "@/hooks/useBackend";
import type { IoTReading } from "@/types";
import { useCallback, useEffect, useRef, useState } from "react";

const POLL_INTERVAL_MS = 30_000;
const CACHE_PREFIX = "koovix_iot_";

interface UseIoTPollingReturn {
  reading: IoTReading | null;
  lastUpdated: Date | null;
  isLoading: boolean;
  error: string | null;
}

function safeParse<T>(json: string | null): T | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Polls getLatestReading or getMockReading every 30 seconds.
 * Caches the last reading in localStorage for offline access.
 */
export function useIoTPolling(
  deviceId: string | undefined,
): UseIoTPollingReturn {
  const { backend, isLoading: backendLoading } = useBackend();
  const [reading, setReading] = useState<IoTReading | null>(() => {
    if (!deviceId) return null;
    return safeParse<IoTReading>(
      localStorage.getItem(`${CACHE_PREFIX}${deviceId}`),
    );
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(true);

  const fetchReading = useCallback(async () => {
    if (!backend || !deviceId) return;

    setIsLoading(true);
    setError(null);

    try {
      const numId = BigInt(deviceId.replace(/\D/g, "") || "1");
      const raw =
        (await backend.getLatestReading(numId)) ??
        (await backend.getMockReading(numId));
      const parsed = safeParse<IoTReading>(raw);

      if (!isMountedRef.current) return;

      if (parsed) {
        setReading(parsed);
        setLastUpdated(new Date());
        localStorage.setItem(`${CACHE_PREFIX}${deviceId}`, raw ?? "");
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      setError(
        err instanceof Error ? err.message : "Failed to fetch IoT reading",
      );
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  }, [backend, deviceId]);

  useEffect(() => {
    isMountedRef.current = true;

    if (!deviceId || backendLoading) return;

    // Fetch immediately, then on interval
    void fetchReading();
    intervalRef.current = setInterval(
      () => void fetchReading(),
      POLL_INTERVAL_MS,
    );

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchReading, deviceId, backendLoading]);

  return { reading, lastUpdated, isLoading, error };
}
