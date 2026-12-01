import { useState } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import { deleteItem } from "../itemApi";
import type { ItemResponse } from "../itemApi";
import "./ItemDeleteDialog.css";

type ItemDeleteDialogProps = {
  accessToken: string;
  item: ItemResponse;
  onCancel: () => void;
  onDeleted: (item: ItemResponse) => void;
};

export default function ItemDeleteDialog({
  accessToken,
  item,
  onCancel,
  onDeleted,
}: ItemDeleteDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteItem(accessToken, item.id);
      onDeleted(item);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "We couldn't delete this item. Please try again.",
      );
      setIsDeleting(false);
    }
  }

  return (
    <ModalDialog
      description="This action can't be undone."
      isBusy={isDeleting}
      onClose={onCancel}
      title="Delete item?"
    >
      <div aria-busy={isDeleting} className="item-delete">
        <p className="item-delete__question">
          Permanently delete <strong>{item.name}</strong>?
        </p>
        <div className="item-delete__warning">
          <span aria-hidden="true" className="item-delete__warning-icon">
            !
          </span>
          <p>
            This also removes the item’s saved store prices. Items used in
            baskets can’t be deleted.
          </p>
        </div>

        {error && (
          <p className="item-delete__error" role="alert">
            {error}
          </p>
        )}

        <div className="item-delete__actions">
          <button
            className="item-delete__cancel"
            disabled={isDeleting}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="item-delete__confirm"
            disabled={isDeleting}
            onClick={handleDelete}
            type="button"
          >
            {isDeleting ? (
              <>
                <span aria-hidden="true" className="item-delete__spinner" />
                Deleting...
              </>
            ) : (
              "Delete item"
            )}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
