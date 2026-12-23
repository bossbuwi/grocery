import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import BasketCloseDialog from "./components/BasketCloseDialog";
import BasketPickerDialog from "./components/BasketPickerDialog";
import { addBasketItem, getBaskets, removeBasketItem } from "./basketApi";
import type { BasketResponse } from "./basketApi";
import { getStores } from "../stores/storeApi";
import type { StoreReadResponse } from "../stores/storeApi";
import AuditMetadata from "../../shared/components/AuditMetadata";
import "./BasketsPage.css";

type BasketsPageProps = {
  accessToken: string;
  initialBasketId: number | null;
  onCreateBasket: () => void;
};

export default function BasketsPage({
  accessToken,
  initialBasketId,
  onCreateBasket,
}: BasketsPageProps) {
  const [baskets, setBaskets] = useState<BasketResponse[]>([]);
  const [stores, setStores] = useState<StoreReadResponse[]>([]);
  const [selectedBasketId, setSelectedBasketId] = useState<number | null>(null);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [basketSearchTerm, setBasketSearchTerm] = useState("");
  const [isBasketPickerOpen, setIsBasketPickerOpen] = useState(false);
  const [basketToClose, setBasketToClose] = useState<BasketResponse | null>(
    null,
  );
  const [quantity, setQuantity] = useState("1");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    Promise.all([getBaskets(accessToken), getStores(accessToken)])
      .then(([loadedBaskets, loadedStores]) => {
        if (cancelled) {
          return;
        }
        setBaskets(loadedBaskets);
        setStores(loadedStores);
        setSelectedBasketId((current) => {
          if (initialBasketId !== null) {
            return loadedBaskets.some((basket) => basket.id === initialBasketId)
              ? initialBasketId
              : (loadedBaskets[0]?.id ?? null);
          }
          return loadedBaskets.some((basket) => basket.id === current)
            ? current
            : (loadedBaskets[0]?.id ?? null);
        });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "We couldn't load your baskets. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, initialBasketId, retryCount]);

  const selectedBasket =
    baskets.find((basket) => basket.id === selectedBasketId) ?? null;
  const activeBaskets = baskets.filter((basket) => basket.status === "ACTIVE");
  const showMobileActiveBasket =
    activeBaskets.length === 1 && selectedBasket?.status === "ACTIVE";
  const showMobileBasketList = !showMobileActiveBasket;
  const basketStore =
    stores.find((store) => store.id === selectedBasket?.storeId) ?? null;
  const pricedItems = basketStore?.items ?? [];
  const normalizedBasketSearch = basketSearchTerm.trim().toLocaleLowerCase();
  const matchingBaskets = baskets.filter((basket) => {
    const searchText = [
      basket.storeName,
      String(basket.id),
      basket.status,
      ...basket.items.map((item) => item.itemName),
    ]
      .join(" ")
      .toLocaleLowerCase();
    return searchText.includes(normalizedBasketSearch);
  });

  function updateBasket(updatedBasket: BasketResponse) {
    setBaskets((current) =>
      current.map((basket) =>
        basket.id === updatedBasket.id ? updatedBasket : basket,
      ),
    );
    setSelectedBasketId(updatedBasket.id);
  }

  function selectBasket(basketId: number) {
    setSelectedBasketId(basketId);
    setSelectedItemId("");
    setActionError(null);
    setNotice(null);
  }

  async function handleAddItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBasket || selectedBasket.status !== "ACTIVE") {
      return;
    }

    const itemId = Number(selectedItemId);
    const itemQuantity = Number(quantity);
    if (!Number.isSafeInteger(itemId) || itemId <= 0) {
      setActionError("Choose an item to add.");
      return;
    }
    if (
      !Number.isSafeInteger(itemQuantity) ||
      itemQuantity <= 0 ||
      itemQuantity > 2147483647
    ) {
      setActionError("Enter a whole-number quantity greater than zero.");
      return;
    }

    setActionError(null);
    setNotice(null);
    setIsSaving(true);
    try {
      const updatedBasket = await addBasketItem(
        accessToken,
        selectedBasket.id,
        itemId,
        itemQuantity,
      );
      updateBasket(updatedBasket);
      setSelectedItemId("");
      setNotice("Item added to the basket.");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "We couldn't add that item. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemoveItem(itemId: number) {
    if (!selectedBasket || selectedBasket.status !== "ACTIVE") {
      return;
    }

    setActionError(null);
    setNotice(null);
    setIsSaving(true);
    try {
      const updatedBasket = await removeBasketItem(
        accessToken,
        selectedBasket.id,
        itemId,
      );
      updateBasket(updatedBasket);
      setNotice("Item removed from the basket.");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "We couldn't remove that item. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="baskets-page">
      <header className="baskets-page__header">
        <div>
          <p className="baskets-page__eyebrow">SHOPPING LISTS</p>
          <h1>Your baskets</h1>
          <p>Keep track of items and prices for each store visit.</p>
        </div>
        <button
          className="baskets-page__create"
          onClick={onCreateBasket}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Create basket
        </button>
      </header>

      {isLoading && (
        <p className="baskets-page__status" role="status">
          Loading your baskets…
        </p>
      )}

      {!isLoading && loadError && (
        <div className="baskets-page__error" role="alert">
          <span>{loadError}</span>
          <button
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !loadError && baskets.length === 0 && (
        <section className="baskets-page__empty">
          <span aria-hidden="true" className="baskets-page__empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 10h16l-1.4 9H5.4L4 10Z" />
              <path d="m7 10 2-5m8 5-2-5M8 14v2m8-2v2" />
            </svg>
          </span>
          <h2>No baskets yet</h2>
          <p>Create a basket for a store and start adding priced items.</p>
          <button onClick={onCreateBasket} type="button">
            Create your first basket
          </button>
        </section>
      )}

      {!isLoading && !loadError && baskets.length > 0 && (
        <div className="baskets-page__workspace">
          {selectedBasket && showMobileActiveBasket && (
            <button
              aria-expanded={isBasketPickerOpen}
              aria-haspopup="dialog"
              className="basket-picker-trigger"
              onClick={() => setIsBasketPickerOpen(true)}
              type="button"
            >
              <span className="basket-picker-trigger__copy">
                <span>Active basket</span>
                <strong>
                  {selectedBasket.storeName} · Basket #{selectedBasket.id}
                </strong>
                <span>
                  {selectedBasket.items.length}{" "}
                  {selectedBasket.items.length === 1 ? "item" : "items"} ·{" "}
                  {selectedBasket.status === "ACTIVE" ? "Active" : "Closed"}
                </span>
              </span>
              <span className="basket-picker-trigger__action">Change</span>
            </button>
          )}

          <section
            aria-label="Saved baskets"
            className={`basket-list${showMobileBasketList ? " basket-list--mobile-visible" : ""}`}
          >
            <div className="basket-list__heading">
              <h2>Saved baskets</h2>
              <span>{baskets.length}</span>
            </div>
            <label className="basket-list__search">
              <input
                aria-label="Search baskets"
                onChange={(event) => setBasketSearchTerm(event.target.value)}
                placeholder="Search baskets"
                type="search"
                value={basketSearchTerm}
              />
            </label>
            <p className="basket-list__results" aria-live="polite">
              {matchingBaskets.length}{" "}
              {matchingBaskets.length === 1 ? "basket" : "baskets"}
            </p>
            {matchingBaskets.length === 0 ? (
              <p className="basket-list__empty" role="status">
                No baskets match “{basketSearchTerm}”.
              </p>
            ) : (
              <ul className="basket-list__entries">
                {matchingBaskets.map((basket) => (
                  <li key={basket.id}>
                    <button
                      aria-current={
                        selectedBasketId === basket.id ? "true" : undefined
                      }
                      className={`basket-list__item${selectedBasketId === basket.id ? " basket-list__item--selected" : ""}`}
                      onClick={() => selectBasket(basket.id)}
                      type="button"
                    >
                      <span
                        className="basket-list__item-icon"
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" fill="none">
                          <path d="M4 10h16l-1.4 9H5.4L4 10Z" />
                          <path d="m7 10 2-5m8 5-2-5M8 14v2m8-2v2" />
                        </svg>
                      </span>
                      <span className="basket-list__item-copy">
                        <strong>{basket.storeName}</strong>
                        <span>
                          Basket #{basket.id} · {basket.items.length}{" "}
                          {basket.items.length === 1 ? "item" : "items"} ·{" "}
                          {basket.status === "ACTIVE" ? "Active" : "Closed"}
                        </span>
                      </span>
                      <span className="basket-list__item-total">
                        {basket.total.toFixed(2)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {selectedBasket && (
            <section
              aria-labelledby="basket-detail-title"
              className="basket-detail"
            >
              <header className="basket-detail__header">
                <div>
                  <p className="baskets-page__eyebrow">BASKET DETAILS</p>
                  <h2 id="basket-detail-title">{selectedBasket.storeName}</h2>
                  <p className="basket-detail__header-total">
                    <span>Total</span>
                    <strong>{selectedBasket.total.toFixed(2)}</strong>
                  </p>
                </div>
                <div className="basket-detail__header-actions">
                  <span
                    className={`basket-detail__status${selectedBasket.status === "ACTIVE" ? " basket-detail__status--active" : ""}`}
                  >
                    {selectedBasket.status === "ACTIVE" ? "Active" : "Closed"}
                  </span>
                  {selectedBasket.status === "ACTIVE" && (
                    <button
                      className="basket-detail__close"
                      onClick={() => {
                        setActionError(null);
                        setNotice(null);
                        setBasketToClose(selectedBasket);
                      }}
                      type="button"
                    >
                      Close basket
                    </button>
                  )}
                </div>
              </header>

              <AuditMetadata
                createdBy={selectedBasket.createdBy}
                createdDate={selectedBasket.createdDate}
                updatedBy={selectedBasket.updatedBy}
                updatedDate={selectedBasket.updatedDate}
              />

              {actionError && (
                <div className="basket-detail__error" role="alert">
                  {actionError}
                </div>
              )}
              {notice && (
                <p className="basket-detail__notice" role="status">
                  {notice}
                </p>
              )}

              {selectedBasket.status === "ACTIVE" && (
                <form
                  aria-busy={isSaving}
                  className="basket-detail__add-form"
                  onSubmit={handleAddItem}
                >
                  <label className="basket-detail__item-select">
                    <span>Add a priced item</span>
                    <select
                      onChange={(event) => {
                        setSelectedItemId(event.target.value);
                        setActionError(null);
                      }}
                      value={selectedItemId}
                    >
                      <option value="">Choose an item</option>
                      {pricedItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} · {item.price.toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="basket-detail__quantity">
                    <span>Quantity</span>
                    <input
                      max="2147483647"
                      min="1"
                      onChange={(event) => setQuantity(event.target.value)}
                      type="number"
                      value={quantity}
                    />
                  </label>
                  <button
                    className="basket-detail__add"
                    disabled={isSaving || pricedItems.length === 0}
                    type="submit"
                  >
                    {isSaving ? "Saving…" : "Add item"}
                  </button>
                </form>
              )}

              {selectedBasket.status === "ACTIVE" &&
                pricedItems.length === 0 && (
                  <p className="basket-detail__hint">
                    No items have prices saved at this store yet.
                  </p>
                )}

              {selectedBasket.items.length === 0 ? (
                <div className="basket-detail__empty">
                  <h3>This basket is empty</h3>
                  <p>Add items priced at {selectedBasket.storeName}.</p>
                </div>
              ) : (
                <ul aria-label="Basket items" className="basket-items">
                  {selectedBasket.items.map((item) => (
                    <li className="basket-items__row" key={item.itemId}>
                      <div className="basket-items__copy">
                        <strong>{item.itemName}</strong>
                        <span>
                          {item.quantity} × {item.unitPrice.toFixed(2)}
                        </span>
                      </div>
                      <strong className="basket-items__line-total">
                        {item.lineTotal.toFixed(2)}
                      </strong>
                      {selectedBasket.status === "ACTIVE" && (
                        <button
                          aria-label={`Remove ${item.itemName} from basket`}
                          className="basket-items__remove"
                          disabled={isSaving}
                          onClick={() => void handleRemoveItem(item.itemId)}
                          type="button"
                        >
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}

            </section>
          )}
        </div>
      )}

      {isBasketPickerOpen && selectedBasket && (
        <BasketPickerDialog
          baskets={baskets}
          onClose={() => setIsBasketPickerOpen(false)}
          onSelect={(basket) => {
            selectBasket(basket.id);
            setIsBasketPickerOpen(false);
          }}
          selectedBasketId={selectedBasket.id}
        />
      )}
      {basketToClose && (
        <BasketCloseDialog
          accessToken={accessToken}
          basket={basketToClose}
          onCancel={() => setBasketToClose(null)}
          onClosed={(updatedBasket) => {
            updateBasket(updatedBasket);
            setBasketToClose(null);
            setNotice("Basket closed. It is now read-only.");
          }}
        />
      )}
    </main>
  );
}
