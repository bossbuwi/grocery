import { useEffect, useId, useState } from "react";
import type { FormEvent } from "react";
import type { ItemReadResponse } from "../../items/itemApi";
import { getStores } from "../../stores/storeApi";
import type { StoreReadResponse } from "../../stores/storeApi";
import ModalDialog from "../../../shared/components/ModalDialog";
import { createPrice } from "../priceApi";
import "./PriceFormDialog.css";

type PriceFormDialogProps = {
  accessToken: string;
  item: ItemReadResponse;
  onCancel: () => void;
  onCreated: (storeName: string) => void;
  onNavigateToStores: () => void;
};

const pricePattern = /^\d{1,10}(?:\.\d{1,2})?$/;

export default function PriceFormDialog({
  accessToken,
  item,
  onCancel,
  onCreated,
  onNavigateToStores,
}: PriceFormDialogProps) {
  const [stores, setStores] = useState<StoreReadResponse[] | null>(null);
  const [storesError, setStoresError] = useState<string | null>(null);
  const [isLoadingStores, setIsLoadingStores] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [storeId, setStoreId] = useState("");
  const [priceValue, setPriceValue] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const storeSelectId = useId();
  const priceInputId = useId();
  const priceHintId = useId();
  const errorId = useId();

  useEffect(() => {
    let cancelled = false;

    async function loadStores() {
      setIsLoadingStores(true);
      setStoresError(null);
      setStores(null);

      try {
        const savedStores = await getStores(accessToken);
        if (!cancelled) {
          setStores(savedStores);
        }
      } catch (loadError) {
        if (!cancelled) {
          setStoresError(
            loadError instanceof Error
              ? loadError.message
              : "We couldn't load your stores. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingStores(false);
        }
      }
    }

    void loadStores();
    return () => {
      cancelled = true;
    };
  }, [accessToken, retryCount]);

  const pricedStoreIds = new Set(item.stores.map((store) => store.id));
  const availableStores =
    stores?.filter((store) => !pricedStoreIds.has(store.id)) ?? [];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericPrice = Number(priceValue);

    if (!storeId) {
      setSubmitError("Choose a store.");
      return;
    }
    if (
      !pricePattern.test(priceValue) ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0.01
    ) {
      setSubmitError("Enter a price of at least 0.01 with up to 2 decimals.");
      return;
    }

    const selectedStore = availableStores.find(
      (store) => store.id === Number(storeId),
    );
    if (!selectedStore) {
      setSubmitError("Choose a store that does not already have a price.");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await createPrice(accessToken, item.id, selectedStore.id, numericPrice);
      onCreated(selectedStore.name);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't save this price. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  const noStores = stores?.length === 0;
  const noAvailableStores =
    stores !== null && stores.length > 0 && availableStores.length === 0;
  const isPriceInvalid = Boolean(
    submitError &&
      (!pricePattern.test(priceValue) || Number(priceValue) < 0.01),
  );
  const isStoreInvalid = Boolean(submitError && !storeId);

  return (
    <ModalDialog
      description={`Set a price for ${item.name} at one of your saved stores.`}
      isBusy={isSubmitting}
      onClose={onCancel}
      title="Add a price"
    >
      {isLoadingStores ? (
        <p className="price-form__status" role="status">
          Loading your stores...
        </p>
      ) : storesError ? (
        <div className="price-form__message price-form__message--error" role="alert">
          <span>{storesError}</span>
          <button
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : noStores || noAvailableStores ? (
        <div className="price-form__empty" role="status">
          <span aria-hidden="true" className="price-form__empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
              <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0" />
            </svg>
          </span>
          <h3>{noStores ? "Add a store first" : "Prices already added"}</h3>
          <p>
            {noStores
              ? "Create a store before adding a price for this item."
              : "This item already has a price at every saved store. Add another store to continue."}
          </p>
          <button
            className="price-form__navigate"
            onClick={onNavigateToStores}
            type="button"
          >
            Go to stores
          </button>
        </div>
      ) : (
        <form
          aria-busy={isSubmitting}
          className="price-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="price-form__item">
            <span className="price-form__item-label">ITEM</span>
            <strong>{item.name}</strong>
            {item.barcode && <span>Barcode: {item.barcode}</span>}
          </div>

          <div className="price-form__field">
            <label className="price-form__label" htmlFor={storeSelectId}>
              Store
            </label>
            <select
              autoFocus
              className="price-form__input"
              id={storeSelectId}
              onChange={(event) => {
                setStoreId(event.target.value);
                setSubmitError(null);
              }}
              aria-describedby={isStoreInvalid ? errorId : undefined}
              aria-invalid={isStoreInvalid}
              required
              value={storeId}
            >
              <option value="">Choose a store</option>
              {availableStores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          <div className="price-form__field">
            <label className="price-form__label" htmlFor={priceInputId}>
              Price
            </label>
            <input
              className="price-form__input price-form__amount"
              id={priceInputId}
              inputMode="decimal"
              max="9999999999.99"
              min="0.01"
              onChange={(event) => {
                setPriceValue(event.target.value);
                setSubmitError(null);
              }}
              placeholder="0.00"
              required
              step="0.01"
              aria-describedby={
                isPriceInvalid ? `${priceHintId} ${errorId}` : priceHintId
              }
              aria-invalid={isPriceInvalid}
              type="number"
              value={priceValue}
            />
            <p className="price-form__hint" id={priceHintId}>
              Use a positive amount with up to 2 decimal places.
            </p>
          </div>

          {submitError && (
            <p className="price-form__error" id={errorId} role="alert">
              {submitError}
            </p>
          )}

          <div className="price-form__actions">
            <button
              className="price-form__cancel"
              disabled={isSubmitting}
              onClick={onCancel}
              type="button"
            >
              Cancel
            </button>
            <button
              className="price-form__submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <span aria-hidden="true" className="price-form__spinner" />
                  Saving price...
                </>
              ) : (
                "Save price"
              )}
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
}
