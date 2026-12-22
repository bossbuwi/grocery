import { useState } from "react";
import type { ItemReadResponse } from "../itemApi";
import "./ItemDetails.css";

const pageSize = 10;

function formatAuditDate(value: string | null): string {
  if (!value) {
    return "Not recorded";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not recorded";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

type ItemDetailsProps = {
  item: ItemReadResponse;
  onBack: () => void;
  onEditPrice: (
    storeId: number,
    storeName: string,
    currentPrice: number,
  ) => void;
};

export default function ItemDetails({
  item,
  onBack,
  onEditPrice,
}: ItemDetailsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
  const matchingStores = item.stores.filter((store) =>
    store.name.toLocaleLowerCase().includes(normalizedSearch),
  );
  const pageCount = Math.max(1, Math.ceil(matchingStores.length / pageSize));
  const activePage = Math.min(currentPage, pageCount);
  const pageStores = matchingStores.slice(
    (activePage - 1) * pageSize,
    activePage * pageSize,
  );

  function handleSearchChange(value: string) {
    setSearchTerm(value);
    setCurrentPage(1);
  }

  return (
    <section aria-labelledby="item-details-title" className="item-details">
      <button className="item-details__back" onClick={onBack} type="button">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path d="m15 18-6-6 6-6M9 12h12" />
        </svg>
        Back to items
      </button>

      <header className="item-details__header">
        <span aria-hidden="true" className="item-details__icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M5 8h14l-1.25 11H6.25L5 8Z" />
            <path d="m9 8 3-4 3 4M9 12v3m6-3v3" />
          </svg>
        </span>
        <div className="item-details__title-group">
          <p className="item-details__eyebrow">ITEM DETAILS</p>
          <h1 className="item-details__title" id="item-details-title">
            {item.name}
          </h1>
          <p className="item-details__description">
            {item.barcode ? `Barcode: ${item.barcode} · ` : ""}
            {item.stores.length}{" "}
            {item.stores.length === 1 ? "store price" : "store prices"} saved
          </p>
        </div>
      </header>

      <section
        aria-label="Item audit information"
        className="item-details__audit"
      >
        <div className="item-details__audit-entry">
          <div>
            <span className="item-details__audit-label">Created date</span>
            <time dateTime={item.createdDate ?? undefined}>
              {formatAuditDate(item.createdDate)}
            </time>
          </div>
          <div>
            <span className="item-details__audit-label">Created by</span>
            <span className="item-details__audit-actor">
              {item.createdBy ?? "Not recorded"}
            </span>
          </div>
        </div>
        <div className="item-details__audit-entry">
          <div>
            <span className="item-details__audit-label">Updated date</span>
            <time dateTime={item.updatedDate ?? undefined}>
              {formatAuditDate(item.updatedDate)}
            </time>
          </div>
          <div>
            <span className="item-details__audit-label">Updated by</span>
            <span className="item-details__audit-actor">
              {item.updatedBy ?? "Not recorded"}
            </span>
          </div>
        </div>
      </section>

      {item.stores.length === 0 ? (
        <div className="item-details__empty">
          <span aria-hidden="true" className="item-details__empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
              <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0" />
            </svg>
          </span>
          <h3>No store prices yet</h3>
          <p>Prices saved for this item at different stores will appear here.</p>
        </div>
      ) : (
        <section
          aria-labelledby="item-prices-title"
          className="item-details__catalog"
        >
          <header className="item-details__catalog-header">
            <div>
              <p className="item-details__catalog-eyebrow">STORE COMPARISON</p>
              <h3 className="item-details__catalog-title" id="item-prices-title">
                Prices by store
              </h3>
            </div>
            <span className="item-details__total">
              {item.stores.length}{" "}
              {item.stores.length === 1 ? "store" : "stores"}
            </span>
          </header>

          <div className="item-details__tools">
            <label className="item-details__search">
              <span className="item-details__search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4 4" />
                </svg>
              </span>
              <span className="visually-hidden">Search stores</span>
              <input
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search stores"
                type="search"
                value={searchTerm}
              />
            </label>
            <span className="item-details__results-count">
              {matchingStores.length}{" "}
              {matchingStores.length === 1 ? "result" : "results"}
            </span>
          </div>

          {matchingStores.length === 0 ? (
            <div className="item-details__no-results" role="status">
              <p>No stores match “{searchTerm}”.</p>
              <button onClick={() => handleSearchChange("")} type="button">
                Clear search
              </button>
            </div>
          ) : (
            <>
              <ul
                aria-label={`Prices for ${item.name} by store`}
                className="item-details__stores"
              >
                {pageStores.map((store) => (
                  <li className="item-details__store" key={store.id}>
                    <span aria-hidden="true" className="item-details__store-icon">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
                        <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0M9 19v-5h6v5" />
                      </svg>
                    </span>
                    <span className="item-details__store-name">
                      {store.name}
                    </span>
                    <span className="item-details__price">
                      <span>Price</span>
                      <strong>{store.price.toFixed(2)}</strong>
                    </span>
                    <button
                      aria-label={`Edit ${item.name} price at ${store.name}`}
                      className="item-details__edit-price"
                      onClick={() =>
                        onEditPrice(store.id, store.name, store.price)
                      }
                      type="button"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path d="m4 16.5-.8 4.3 4.3-.8L19.7 7.8a2.1 2.1 0 0 0-3-3L4 16.5Z" />
                        <path d="m14.8 6.7 3 3" />
                      </svg>
                      Edit price
                    </button>
                  </li>
                ))}
              </ul>

              {pageCount > 1 && (
                <nav
                  aria-label="Item price pages"
                  className="item-details__pagination"
                >
                  <button
                    disabled={activePage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                    type="button"
                  >
                    Previous
                  </button>
                  <span aria-live="polite">
                    Page {activePage} of {pageCount}
                  </span>
                  <button
                    disabled={activePage === pageCount}
                    onClick={() => setCurrentPage((page) => page + 1)}
                    type="button"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      )}
    </section>
  );
}
