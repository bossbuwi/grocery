import { useEffect, useId, useState } from "react";
import type { FormEvent } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import { getStores } from "../../stores/storeApi";
import type { StoreReadResponse } from "../../stores/storeApi";
import { createBasket } from "../basketApi";
import type { BasketResponse } from "../basketApi";
import "./BasketCreateDialog.css";

type BasketCreateDialogProps = {
  accessToken: string;
  onCancel: () => void;
  onCreated: (basket: BasketResponse) => void;
  onNavigateToStores: () => void;
};

export default function BasketCreateDialog({
  accessToken,
  onCancel,
  onCreated,
  onNavigateToStores,
}: BasketCreateDialogProps) {
  const [stores, setStores] = useState<StoreReadResponse[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const selectId = useId();
  const errorId = useId();

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    getStores(accessToken)
      .then((loadedStores) => {
        if (cancelled) {
          return;
        }
        setStores(loadedStores);
        setSelectedStoreId((current) =>
          loadedStores.some((store) => String(store.id) === current)
            ? current
            : String(loadedStores[0]?.id ?? ""),
        );
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "We couldn't load your stores. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, retryCount]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const storeId = Number(selectedStoreId);
    if (!Number.isSafeInteger(storeId) || storeId <= 0) {
      setSubmitError("Choose a store for this basket.");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      onCreated(await createBasket(accessToken, storeId));
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't create this basket. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <ModalDialog
      description="Choose where you’re shopping to start a basket."
      isBusy={isSubmitting}
      onClose={onCancel}
      title="Create a basket"
    >
      <form
        aria-busy={isLoading || isSubmitting}
        className="basket-create-form"
        noValidate
        onSubmit={handleSubmit}
      >
        {isLoading && (
          <p className="basket-create-form__status" role="status">
            Loading your stores…
          </p>
        )}

        {!isLoading && loadError && (
          <div className="basket-create-form__error" role="alert">
            <span>{loadError}</span>
            <button
              onClick={() => setRetryCount((count) => count + 1)}
              type="button"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !loadError && stores.length === 0 && (
          <div className="basket-create-form__empty">
            <p>Add a store before creating a basket.</p>
            <button
              className="basket-create-form__submit"
              onClick={onNavigateToStores}
              type="button"
            >
              Go to stores
            </button>
          </div>
        )}

        {!isLoading && !loadError && stores.length > 0 && (
          <>
            <div className="basket-create-form__field">
              <label htmlFor={selectId}>Store</label>
              <select
                aria-describedby={submitError ? errorId : undefined}
                aria-invalid={Boolean(submitError)}
                autoFocus
                id={selectId}
                onChange={(event) => {
                  setSelectedStoreId(event.target.value);
                  setSubmitError(null);
                }}
                value={selectedStoreId}
              >
                {stores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </select>
            </div>

            {submitError && (
              <p className="basket-create-form__error" id={errorId} role="alert">
                {submitError}
              </p>
            )}

            <div className="basket-create-form__actions">
              <button
                className="basket-create-form__cancel"
                disabled={isSubmitting}
                onClick={onCancel}
                type="button"
              >
                Cancel
              </button>
              <button
                className="basket-create-form__submit"
                disabled={isSubmitting || !selectedStoreId}
                type="submit"
              >
                {isSubmitting ? "Creating basket…" : "Create basket"}
              </button>
            </div>
          </>
        )}
      </form>
    </ModalDialog>
  );
}
