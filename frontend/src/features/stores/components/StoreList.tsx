import { useEffect, useState } from "react";
import { getStores } from "../storeApi";
import type { StoreReadResponse } from "../storeApi";
import "./StoreList.css";

type StoreListProps = {
  accessToken: string;
  onAddStore: () => void;
  refreshKey: number;
};

export default function StoreList({
  accessToken,
  onAddStore,
  refreshKey,
}: StoreListProps) {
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

  return (
    <section
      aria-busy={isLoading}
      aria-labelledby="saved-stores-title"
      className="store-list-section"
    >
      <header className="store-list-header">
        <div>
          <p className="store-list-eyebrow">YOUR CATALOG</p>
          <h2 className="store-list-title" id="saved-stores-title">
            Saved stores
          </h2>
          <p className="store-list-description">
            The places you shop and compare prices.
          </p>
        </div>
        {!isLoading && !error && stores && (
          <span className="store-list-count">
            {stores.length} {stores.length === 1 ? "store" : "stores"}
          </span>
        )}
      </header>

      {isLoading && (
        <p className="store-list-status" role="status">
          Loading your saved stores...
        </p>
      )}

      {!isLoading && error && (
        <div className="store-list-error" role="alert">
          <span>{error}</span>
          <button
            className="store-list-retry"
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && stores?.length === 0 && (
        <div className="store-list-empty">
          <span aria-hidden="true" className="store-list-empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
              <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0" />
            </svg>
          </span>
          <h3>No stores saved yet</h3>
          <p>Add your first store to start building your grocery catalog.</p>
          <button
            className="store-list-add"
            onClick={onAddStore}
            type="button"
          >
            Add your first store
          </button>
        </div>
      )}

      {!isLoading && !error && stores && stores.length > 0 && (
        <ul aria-label="Saved stores" className="store-list">
          {stores.map((store) => (
            <li className="store-list-item" key={store.id}>
              <span aria-hidden="true" className="store-list-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
                  <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0M9 19v-5h6v5" />
                </svg>
              </span>
              <div className="store-list-item-copy">
                <h3>{store.name}</h3>
                <p>
                  {store.items.length === 0
                    ? "No prices saved yet"
                    : `${store.items.length} priced ${
                        store.items.length === 1 ? "item" : "items"
                      }`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
