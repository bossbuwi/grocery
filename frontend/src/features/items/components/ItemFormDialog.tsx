import { useId, useState } from "react";
import type { FormEvent } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import { createItem } from "../itemApi";
import type { ItemResponse } from "../itemApi";
import "./ItemFormDialog.css";

type ItemFormDialogProps = {
  accessToken: string;
  onCancel: () => void;
  onCreated: (item: ItemResponse) => void;
};

const barcodePattern = /^\d{8,13}$/;

export default function ItemFormDialog({
  accessToken,
  onCancel,
  onCreated,
}: ItemFormDialogProps) {
  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nameInputId = useId();
  const barcodeInputId = useId();
  const nameHintId = useId();
  const barcodeHintId = useId();
  const errorId = useId();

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
      const item = await createItem(
        accessToken,
        normalizedName,
        normalizedBarcode || null,
      );
      onCreated(item);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We couldn't add this item. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <ModalDialog
      description="Add a grocery item to your catalog. You can compare store prices later."
      isBusy={isSubmitting}
      onClose={onCancel}
      title="Add an item"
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
            aria-describedby={error ? `${barcodeHintId} ${errorId}` : barcodeHintId}
            aria-invalid={Boolean(
              error &&
                barcode.trim() &&
                !barcodePattern.test(barcode.trim()),
            )}
            pattern="[0-9]{8,13}"
            type="text"
            value={barcode}
          />
          <p className="item-form__hint" id={barcodeHintId}>
            Enter 8–13 digits if you have the barcode.
          </p>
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
            disabled={isSubmitting || !name.trim()}
            type="submit"
          >
            {isSubmitting ? (
              <>
                <span aria-hidden="true" className="item-form__spinner" />
                Adding item...
              </>
            ) : (
              "Add item"
            )}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
