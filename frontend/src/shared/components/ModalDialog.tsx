import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import "./ModalDialog.css";

type ModalDialogProps = {
  children: ReactNode;
  description: string;
  isBusy?: boolean;
  onClose: () => void;
  title: string;
};

export default function ModalDialog({
  children,
  description,
  isBusy = false,
  onClose,
  title,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    dialog.showModal();
    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  function requestClose() {
    if (!isBusy) {
      onClose();
    }
  }

  return (
    <dialog
      aria-describedby={descriptionId}
      aria-labelledby={titleId}
      className="modal-dialog"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      ref={dialogRef}
    >
      <div className="modal-dialog__panel">
        <header className="modal-dialog__header">
          <div>
            <h2 className="modal-dialog__title" id={titleId}>
              {title}
            </h2>
            <p className="modal-dialog__description" id={descriptionId}>
              {description}
            </p>
          </div>
          <button
            aria-label="Close dialog"
            className="modal-dialog__close"
            disabled={isBusy}
            onClick={requestClose}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
