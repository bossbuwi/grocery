import { useEffect, useState } from "react";
import { getStores } from "./storeApi";
import type { StoreReadResponse } from "./storeApi";

type UseStoresResult = {
  error: string | null;
  isLoading: boolean;
  retry: () => void;
  stores: StoreReadResponse[] | null;
};

export default function useStores(
  accessToken: string,
  refreshKey: number,
): UseStoresResult {
  const [stores, setStores] = useState<StoreReadResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadStores() {
      setIsLoading(true);
      setError(null);
      setStores(null);

      try {
        const savedStores = await getStores(accessToken);
        if (!cancelled) {
          setStores(savedStores);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "We couldn't load your saved stores. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadStores();
    return () => {
      cancelled = true;
    };
  }, [accessToken, refreshKey, retryCount]);

  return {
    error,
    isLoading,
    retry: () => setRetryCount((count) => count + 1),
    stores,
  };
}
