import { useEffect, useState } from "react";
import { getItems } from "./itemApi";
import type { ItemReadResponse } from "./itemApi";

type UseItemsResult = {
  error: string | null;
  isLoading: boolean;
  items: ItemReadResponse[] | null;
  retry: () => void;
};

export default function useItems(
  accessToken: string,
  refreshKey: number,
): UseItemsResult {
  const [items, setItems] = useState<ItemReadResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      setIsLoading(true);
      setError(null);
      setItems(null);

      try {
        const savedItems = await getItems(accessToken);
        if (!cancelled) {
          setItems(savedItems);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "We couldn't load your saved items. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadItems();
    return () => {
      cancelled = true;
    };
  }, [accessToken, refreshKey, retryCount]);

  return {
    error,
    isLoading,
    items,
    retry: () => setRetryCount((count) => count + 1),
  };
}
