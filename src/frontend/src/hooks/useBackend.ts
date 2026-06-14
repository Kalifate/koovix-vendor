import { createActor } from "@/backend";
import type { backendInterface } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";

export interface UseBackendReturn {
  backend: backendInterface | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Singleton hook that initializes the Backend actor and returns it with
 * loading and error states. Re-renders only when actor availability changes.
 */
export function useBackend(): UseBackendReturn {
  const { actor, isFetching } = useActor(createActor);

  return {
    backend: actor ?? null,
    isLoading: isFetching,
    error:
      actor === undefined && !isFetching ? "Backend actor unavailable" : null,
  };
}
