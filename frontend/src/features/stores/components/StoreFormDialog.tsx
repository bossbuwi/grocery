import { useId, useState } from "react";
import type { FormEvent } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import { createStore } from "../storeApi";
import type { StoreResponse } from "../storeApi";
import "./StoreFormDialog.css";

type StoreFormDialogProps = {
  accessToken: string;
  onCancel: () => void;
  onCreated: (store: StoreResponse) => void;
};

export default function StoreFormDialog({
  accessToken,
  onCancel,
  onCreated,
}: StoreFormDialogProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    if (!normalizedName) {
      setError("Enter a store name.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const store = await createStore(accessToken, normalizedName);
      onCreated(store);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We couldn't add this store. Please try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <ModalDialog
      description="Add a store to your grocery catalog. You can add prices for it later."
      isBusy={isSubmitting}
      onClose={onCancel}
      title="Add a store"
    >
      <form
        aria-busy={isSubmitting}
        className="store-form"
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="store-form__field">
          <label className="store-form__label" htmlFor={inputId}>
            Store name
          </label>
          <input
            autoComplete="organization"
            autoFocus
            className="store-form__input"
            id={inputId}
            onChange={(event) => {
              setName(event.target.value);
              if (error) {
                setError(null);
              }
            }}
            placeholder="e.g. Green Valley Market"
            required
            aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            aria-invalid={Boolean(error)}
            type="text"
            value={name}
          />
          <p className="store-form__hint" id={hintId}>
            Enter the name as it appears on the storefront.
          </p>
        </div>

        {error && (
          <p className="store-form__error" id={errorId} role="alert">
            {error}
          </p>
        )}

        <div className="store-form__actions">
          <button
            className="store-form__cancel"
            disabled={isSubmitting}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="store-form__submit"
            disabled={isSubmitting || !name.trim()}
            type="submit"
          >
            {isSubmitting ? (
              <>
                <span aria-hidden="true" className="store-form__spinner" />
                Adding store...
              </>
            ) : (
              "Add store"
            )}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
