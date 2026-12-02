import { useId, useState } from "react";
import ModalDialog from "../../../shared/components/ModalDialog";
import type { BasketResponse } from "../basketApi";

type BasketPickerDialogProps = {
  baskets: BasketResponse[];
  onClose: () => void;
  onSelect: (basket: BasketResponse) => void;
  selectedBasketId: number;
};

export default function BasketPickerDialog({
  baskets,
  onClose,
  onSelect,
  selectedBasketId,
}: BasketPickerDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const searchId = useId();
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
  const matchingBaskets = baskets.filter((basket) => {
    const searchText = [
      basket.storeName,
      String(basket.id),
      basket.status,
      ...basket.items.map((item) => item.itemName),
    ]
      .join(" ")
      .toLocaleLowerCase();
    return searchText.includes(normalizedSearch);
  });

  return (
    <ModalDialog
      description="Search by store, basket number, status, or item."
      onClose={onClose}
      title="Choose a basket"
    >
      <div className="basket-picker">
        <label className="basket-picker__search" htmlFor={searchId}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            autoFocus
            aria-label="Search baskets"
            id={searchId}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search baskets"
            type="search"
            value={searchTerm}
          />
        </label>

        <p className="basket-picker__count" aria-live="polite">
          {matchingBaskets.length}{" "}
          {matchingBaskets.length === 1 ? "basket" : "baskets"}
        </p>

        {matchingBaskets.length === 0 ? (
          <p className="basket-picker__empty" role="status">
            No baskets match “{searchTerm}”.
          </p>
        ) : (
          <ul className="basket-picker__list">
            {matchingBaskets.map((basket) => (
              <li key={basket.id}>
                <button
                  aria-current={
                    selectedBasketId === basket.id ? "true" : undefined
                  }
                  className={`basket-picker__option${selectedBasketId === basket.id ? " basket-picker__option--selected" : ""}`}
                  onClick={() => onSelect(basket)}
                  type="button"
                >
                  <span className="basket-picker__option-copy">
                    <strong>{basket.storeName}</strong>
                    <span>
                      Basket #{basket.id} · {basket.items.length}{" "}
                      {basket.items.length === 1 ? "item" : "items"} ·{" "}
                      {basket.status === "ACTIVE" ? "Active" : "Closed"}
                    </span>
                  </span>
                  <strong className="basket-picker__option-total">
                    {basket.total.toFixed(2)}
                  </strong>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ModalDialog>
  );
}
