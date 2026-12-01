import { useState } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import { deleteStore } from "../storeApi";
import type { StoreResponse } from "../storeApi";
import "./StoreDeleteDialog.css";

type StoreDeleteDialogProps = {
  accessToken: string;
  onCancel: () => void;
  onDeleted: (store: StoreResponse) => void;
  store: StoreResponse;
};

export default function StoreDeleteDialog({
  accessToken,
  onCancel,
  onDeleted,
  store,
}: StoreDeleteDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteStore(accessToken, store.id);
      onDeleted(store);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "We couldn't delete this store. Please try again.",
      );
      setIsDeleting(false);
    }
  }

  return (
    <ModalDialog
      description="This action can't be undone."
      isBusy={isDeleting}
      onClose={onCancel}
      title="Delete store?"
    >
      <div aria-busy={isDeleting} className="store-delete">
        <p className="store-delete__question">
          Permanently delete <strong>{store.name}</strong>?
        </p>
        <div className="store-delete__warning">
          <span aria-hidden="true" className="store-delete__warning-icon">
            !
          </span>
          <p>
            Stores with saved item prices or basket references cannot be
            deleted. If a dependency blocks deletion, the store will stay
            unchanged and the reason will be shown here.
          </p>
        </div>

        {error && (
          <p className="store-delete__error" role="alert">
            {error}
          </p>
        )}

        <div className="store-delete__actions">
          <button
            className="store-delete__cancel"
            disabled={isDeleting}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="store-delete__confirm"
            disabled={isDeleting}
            onClick={handleDelete}
            type="button"
          >
            {isDeleting ? (
              <>
                <span aria-hidden="true" className="store-delete__spinner" />
                Deleting...
              </>
            ) : (
              "Delete store"
            )}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
