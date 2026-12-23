import { lazy, Suspense, useId, useState } from "react";
import type { FormEvent } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import { createItem, updateItem } from "../itemApi";
import type { ItemResponse } from "../itemApi";
import "./ItemFormDialog.css";

const BarcodeScanner = lazy(() => import("./BarcodeScanner"));

type ItemFormDialogProps = {
  accessToken: string;
  item: ItemResponse | null;
  onCancel: () => void;
  onSaved: (item: ItemResponse) => void;
};

const barcodePattern = /^\d{8,13}$/;

export default function ItemFormDialog({
  accessToken,
  item,
  onCancel,
  onSaved,
}: ItemFormDialogProps) {
  const [name, setName] = useState(item?.name ?? "");
  const [barcode, setBarcode] = useState(item?.barcode ?? "");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nameInputId = useId();
  const barcodeInputId = useId();
  const nameHintId = useId();
  const barcodeHintId = useId();
  const errorId = useId();
  const isEditing = item !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedBarcode = barcode.trim();

    if (!normalizedName) {
      setError("Enter an item name.");
      return;
    }
    if (normalizedBarcode && !barcodePattern.test(normalizedBarcode)) {
      setError("Barcode must contain 8 to 13 digits.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const savedItem = isEditing
        ? await updateItem(
            accessToken,
            item.id,
            normalizedName,
            normalizedBarcode || null,
          )
        : await createItem(
            accessToken,
            normalizedName,
            normalizedBarcode || null,
          );
      onSaved(savedItem);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : `We couldn't ${isEditing ? "update" : "add"} this item. Please try again.`,
      );
      setIsSubmitting(false);
    }
  }

  return (
    <ModalDialog
      description={
        isEditing
          ? "Update the item name or barcode in your grocery catalog."
          : "Add a grocery item to your catalog. You can compare store prices later."
      }
      isBusy={isSubmitting}
      onClose={onCancel}
      title={isEditing ? "Edit item" : "Add an item"}
    >
      <form
        aria-busy={isSubmitting}
        className="item-form"
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="item-form__field">
          <label className="item-form__label" htmlFor={nameInputId}>
            Item name
          </label>
          <input
            autoComplete="off"
            autoFocus
            className="item-form__input"
            id={nameInputId}
            onChange={(event) => {
              setName(event.target.value);
              if (error) {
                setError(null);
              }
            }}
            placeholder="e.g. Whole milk"
            required
            aria-describedby={error ? `${nameHintId} ${errorId}` : nameHintId}
            aria-invalid={Boolean(error && !name.trim())}
            type="text"
            value={name}
          />
          <p className="item-form__hint" id={nameHintId}>
            Use the name shown on the product.
          </p>
        </div>

        <div className="item-form__field">
          <label className="item-form__label" htmlFor={barcodeInputId}>
            Barcode <span>(optional)</span>
          </label>
          <input
            autoComplete="off"
            className="item-form__input"
            id={barcodeInputId}
            inputMode="numeric"
            maxLength={13}
            onChange={(event) => {
              setBarcode(event.target.value);
              if (error) {
                setError(null);
              }
            }}
            placeholder="8–13 digits"
            aria-describedby={
              error ? `${barcodeHintId} ${errorId}` : barcodeHintId
            }
            aria-invalid={Boolean(
              error &&
                barcode.trim() &&
                !barcodePattern.test(barcode.trim()),
            )}
            pattern="[0-9]{8,13}"
            type="text"
            value={barcode}
          />
          <div className="item-form__barcode-actions">
            <button
              className="item-form__scan"
              disabled={isSubmitting}
              onClick={() => {
                setError(null);
                setIsScannerOpen((open) => !open);
              }}
              type="button"
            >
              {isScannerOpen ? "Close scanner" : "Scan barcode"}
            </button>
            <p className="item-form__hint" id={barcodeHintId}>
              Enter 8–13 digits or scan the product’s barcode.
            </p>
          </div>
          {isScannerOpen && (
            <Suspense
              fallback={
                <p className="item-form__hint" role="status">
                  Loading barcode scanner...
                </p>
              }
            >
              <BarcodeScanner
                onScan={(scannedBarcode) => {
                  if (!barcodePattern.test(scannedBarcode)) {
                    setError("Scanned barcode must contain 8 to 13 digits.");
                    setIsScannerOpen(false);
                    return;
                  }
                  setBarcode(scannedBarcode);
                  setError(null);
                  setIsScannerOpen(false);
                }}
              />
            </Suspense>
          )}
        </div>

        {error && (
          <p className="item-form__error" id={errorId} role="alert">
            {error}
          </p>
        )}

        <div className="item-form__actions">
          <button
            className="item-form__cancel"
            disabled={isSubmitting}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="item-form__submit"
            disabled={
              isSubmitting ||
              !name.trim() ||
              (isEditing &&
                name.trim() === item.name &&
                (barcode.trim() || null) === item.barcode)
            }
            type="submit"
          >
            {isSubmitting ? (
              <>
                <span aria-hidden="true" className="item-form__spinner" />
                {isEditing ? "Saving changes..." : "Adding item..."}
              </>
            ) : (
              isEditing ? "Save changes" : "Add item"
            )}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
