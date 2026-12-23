import { useEffect, useId, useState } from "react";
import type { FormEvent } from "react";
import AuditMetadata from "../../../shared/components/AuditMetadata";
import ModalDialog from "../../../shared/components/ModalDialog";
import { formatAuditDate } from "../../../shared/utils/formatAuditDate";
import { getPriceHistory, getPrices, updatePrice } from "../priceApi";
import type { PriceHistoryResponse, PriceResponse } from "../priceApi";
import "./PriceEditDialog.css";

type PriceEditDialogProps = {
  accessToken: string;
  currentPrice: number;
  itemId: number;
  itemName: string;
  onCancel: () => void;
  onUpdated: (price: PriceResponse) => void;
  storeId: number;
  storeName: string;
};

const pricePattern = /^\d{1,10}(?:\.\d{1,2})?$/;

export default function PriceEditDialog({
  accessToken,
  currentPrice,
  itemId,
  itemName,
  onCancel,
  onUpdated,
  storeId,
  storeName,
}: PriceEditDialogProps) {
  const [priceId, setPriceId] = useState<number | null>(null);
  const [savedPrice, setSavedPrice] = useState<PriceResponse | null>(null);
  const [history, setHistory] = useState<PriceHistoryResponse[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [isLoadingPrice, setIsLoadingPrice] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [priceValue, setPriceValue] = useState(currentPrice.toFixed(2));
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const priceInputId = useId();
  const hintId = useId();
  const errorId = useId();

  useEffect(() => {
    let cancelled = false;

    async function loadPriceId() {
      setIsLoadingPrice(true);
      setLoadError(null);
      setPriceId(null);
      setSavedPrice(null);
      setHistory([]);
      setIsLoadingHistory(true);
      setHistoryError(null);
      try {
        const prices = await getPrices(accessToken);
        const matchingPrice = prices.find(
          (price) => price.itemId === itemId && price.storeId === storeId,
        );
        if (!matchingPrice) {
          throw new Error(
            "We couldn't find this saved price. Close this dialog and refresh the catalog.",
          );
        }
        if (!cancelled) {
          setPriceId(matchingPrice.id);
          setSavedPrice(matchingPrice);
        }
        try {
          const priceHistory = await getPriceHistory(
            accessToken,
            itemId,
            storeId,
          );
          if (!cancelled) {
            setHistory(priceHistory);
          }
        } catch (error) {
          if (!cancelled) {
            setHistoryError(
              error instanceof Error
                ? error.message
                : "We couldn't load this price's history.",
            );
          }
        } finally {
          if (!cancelled) {
            setIsLoadingHistory(false);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "We couldn't load this price. Please try again.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingPrice(false);
          setIsLoadingHistory(false);
        }
      }
    }

    void loadPriceId();
    return () => {
      cancelled = true;
    };
  }, [accessToken, itemId, retryCount, storeId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericPrice = Number(priceValue);

    if (
      !pricePattern.test(priceValue) ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0.01
    ) {
      setSubmitError("Enter a price of at least 0.01 with up to 2 decimals.");
      return;
    }
    if (priceId === null) {
      setSubmitError("The saved price is not ready to update. Please retry.");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const updatedPrice = await updatePrice(
        accessToken,
        priceId,
        itemId,
        storeId,
        numericPrice,
      );
      onUpdated(updatedPrice);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't update this price. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  const isAmountInvalid = Boolean(
    submitError &&
      (!pricePattern.test(priceValue) || Number(priceValue) < 0.01),
  );

  return (
    <ModalDialog
      description={`Update the saved price for ${itemName} at ${storeName}.`}
      isBusy={isSubmitting}
      onClose={onCancel}
      title="Edit price"
    >
      {isLoadingPrice ? (
        <p className="price-edit__status" role="status">
          Loading saved price...
        </p>
      ) : loadError ? (
        <div className="price-edit__load-error" role="alert">
          <span>{loadError}</span>
          <button
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : (
        <form
          aria-busy={isSubmitting}
          className="price-edit"
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="price-edit__context">
            <span className="price-edit__context-label">ITEM</span>
            <strong>{itemName}</strong>
            <span className="price-edit__store">{storeName}</span>
          </div>

          {savedPrice && (
            <AuditMetadata
              createdBy={savedPrice.createdBy}
              createdDate={savedPrice.createdDate}
              updatedBy={savedPrice.updatedBy}
              updatedDate={savedPrice.updatedDate}
            />
          )}

          <div className="price-edit__field">
            <label className="price-edit__label" htmlFor={priceInputId}>
              Price
            </label>
            <input
              aria-describedby={
                isAmountInvalid ? `${hintId} ${errorId}` : hintId
              }
              aria-invalid={isAmountInvalid}
              autoFocus
              className="price-edit__input"
              id={priceInputId}
              inputMode="decimal"
              max="9999999999.99"
              min="0.01"
              onChange={(event) => {
                setPriceValue(event.target.value);
                setSubmitError(null);
              }}
              required
              step="0.01"
              type="number"
              value={priceValue}
            />
            <p className="price-edit__hint" id={hintId}>
              Use a positive amount with up to 2 decimal places.
            </p>
          </div>

          <section
            aria-labelledby="price-history-title"
            className="price-edit__history"
          >
            <h3 id="price-history-title">Price history</h3>
            {isLoadingHistory ? (
              <p className="price-edit__history-message" role="status">
                Loading price history...
              </p>
            ) : historyError ? (
              <p className="price-edit__history-message" role="alert">
                {historyError}
              </p>
            ) : history.length === 0 ? (
              <p className="price-edit__history-message">
                No price history is recorded.
              </p>
            ) : (
              <ol className="price-edit__history-list">
                {history.map((entry) => (
                  <li className="price-edit__history-entry" key={entry.id}>
                    <div className="price-edit__history-copy">
                      <strong>
                        {entry.eventType === "CREATED"
                          ? `Price set to ${entry.newPrice?.toFixed(2) ?? "—"}`
                          : entry.eventType === "UPDATED"
                            ? `${entry.oldPrice?.toFixed(2) ?? "—"} → ${entry.newPrice?.toFixed(2) ?? "—"}`
                            : `Price removed (${entry.oldPrice?.toFixed(2) ?? "—"})`}
                      </strong>
                      {(entry.oldItemId !== entry.newItemId ||
                        entry.oldStoreId !== entry.newStoreId) && (
                        <span>
                          {entry.oldItemId !== null &&
                            `From item #${entry.oldItemId}, store #${entry.oldStoreId}`}
                          {entry.oldItemId !== null &&
                            entry.newItemId !== null &&
                            " · "}
                          {entry.newItemId !== null &&
                            `To item #${entry.newItemId}, store #${entry.newStoreId}`}
                        </span>
                      )}
                      <span>
                        {entry.changedBy ?? "Unknown user"} ·{" "}
                        {formatAuditDate(entry.changedDate)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {submitError && (
            <p className="price-edit__error" id={errorId} role="alert">
              {submitError}
            </p>
          )}

          <div className="price-edit__actions">
            <button
              className="price-edit__cancel"
              disabled={isSubmitting}
              onClick={onCancel}
              type="button"
            >
              Cancel
            </button>
            <button
              className="price-edit__submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <span aria-hidden="true" className="price-edit__spinner" />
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
