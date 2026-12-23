import { useState } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import { closeBasket } from "../basketApi";
import type { BasketResponse } from "../basketApi";
import "./BasketCloseDialog.css";

type BasketCloseDialogProps = {
  accessToken: string;
  basket: BasketResponse;
  onCancel: () => void;
  onClosed: (basket: BasketResponse) => void;
};

export default function BasketCloseDialog({
  accessToken,
  basket,
  onCancel,
  onClosed,
}: BasketCloseDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  async function handleClose() {
    setError(null);
    setIsClosing(true);
    try {
      const closedBasket = await closeBasket(accessToken, basket.id);
      onClosed(closedBasket);
    } catch (closeError) {
      setError(
        closeError instanceof Error
          ? closeError.message
          : "We couldn't close this basket. Please try again.",
      );
      setIsClosing(false);
    }
  }

  return (
    <ModalDialog
      description="Closing is irreversible. This basket will remain available to view, but you won't be able to change its items."
      isBusy={isClosing}
      onClose={onCancel}
      title="Close basket?"
    >
      <div aria-busy={isClosing} className="basket-close">
        <p className="basket-close__question">
          Close basket <strong>#{basket.id}</strong> for{" "}
          <strong>{basket.storeName}</strong>?
        </p>

        {error && (
          <p className="basket-close__error" role="alert">
            {error}
          </p>
        )}

        <div className="basket-close__actions">
          <button
            autoFocus
            className="basket-close__cancel"
            disabled={isClosing}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="basket-close__confirm"
            disabled={isClosing}
            onClick={() => void handleClose()}
            type="button"
          >
            {isClosing ? (
              <>
                <span aria-hidden="true" className="basket-close__spinner" />
                Closing...
              </>
            ) : (
              "Close basket"
            )}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
