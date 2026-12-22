import { useState } from "react";
import AuditMetadata from "../../../shared/components/AuditMetadata";
import type { StoreReadResponse } from "../storeApi";
import "./StoreDetails.css";

const pageSize = 10;

type StoreDetailsProps = {
  onBack: () => void;
  onEditPrice: (
    itemId: number,
    itemName: string,
    currentPrice: number,
  ) => void;
  store: StoreReadResponse;
};

export default function StoreDetails({
  onBack,
  onEditPrice,
  store,
}: StoreDetailsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
  const matchingItems = store.items.filter(
    (item) =>
      item.name.toLocaleLowerCase().includes(normalizedSearch) ||
      (item.barcode ?? "").includes(searchTerm.trim()),
  );
  const pageCount = Math.max(1, Math.ceil(matchingItems.length / pageSize));
  const activePage = Math.min(currentPage, pageCount);
  const pageItems = matchingItems.slice(
    (activePage - 1) * pageSize,
    activePage * pageSize,
  );

  function handleSearchChange(value: string) {
    setSearchTerm(value);
    setCurrentPage(1);
  }

  return (
    <section aria-labelledby="store-details-title" className="store-details">
      <button
        className="store-details__back"
        onClick={onBack}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path d="m15 18-6-6 6-6M9 12h12" />
        </svg>
        Back to stores
      </button>

      <header className="store-details__header">
        <span aria-hidden="true" className="store-details__icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
            <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0M9 19v-5h6v5" />
          </svg>
        </span>
        <div className="store-details__title-group">
          <p className="store-details__eyebrow">STORE DETAILS</p>
          <h2 className="store-details__title" id="store-details-title">
            {store.name}
          </h2>
          <p className="store-details__description">
            {store.items.length}{" "}
            {store.items.length === 1 ? "item price" : "item prices"} saved at
            this store
          </p>
        </div>
      </header>

      <AuditMetadata
        createdBy={store.createdBy}
        createdDate={store.createdDate}
        updatedBy={store.updatedBy}
        updatedDate={store.updatedDate}
      />

      {store.items.length === 0 ? (
        <div className="store-details__empty">
          <span aria-hidden="true" className="store-details__empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 8h14l-1.25 11H6.25L5 8Z" />
              <path d="m9 8 3-4 3 4M9 12v3m6-3v3" />
            </svg>
          </span>
          <h3>No prices saved yet</h3>
          <p>Prices added for items at this store will appear here.</p>
        </div>
      ) : (
        <section
          aria-labelledby="store-prices-title"
          className="store-details__catalog"
        >
          <header className="store-details__catalog-header">
            <div>
              <p className="store-details__catalog-eyebrow">PRICE LIST</p>
              <h3 className="store-details__catalog-title" id="store-prices-title">
                Items and prices
              </h3>
            </div>
            <span className="store-details__total">
              {store.items.length} {store.items.length === 1 ? "item" : "items"}
            </span>
          </header>

          <div className="store-details__tools">
            <label className="store-details__search">
              <span className="store-details__search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4 4" />
                </svg>
              </span>
              <span className="visually-hidden">
                Search items by name or barcode
              </span>
              <input
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search items or barcodes"
                type="search"
                value={searchTerm}
              />
            </label>
            <span className="store-details__results-count">
              {matchingItems.length}{" "}
              {matchingItems.length === 1 ? "result" : "results"}
            </span>
          </div>

          {matchingItems.length === 0 ? (
            <div className="store-details__no-results" role="status">
              <p>No items match “{searchTerm}”.</p>
              <button onClick={() => handleSearchChange("")} type="button">
                Clear search
              </button>
            </div>
          ) : (
            <>
              <ul
                aria-label={`Items and prices at ${store.name}`}
                className="store-details__items"
              >
                {pageItems.map((item) => (
                  <li className="store-details__item" key={item.id}>
                    <span aria-hidden="true" className="store-details__item-icon">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M5 8h14l-1.25 11H6.25L5 8Z" />
                        <path d="m9 8 3-4 3 4" />
                      </svg>
                    </span>
                    <span className="store-details__item-copy">
                      <span className="store-details__item-name">
                        {item.name}
                      </span>
                      {item.barcode && (
                        <span className="store-details__barcode">
                          Barcode: {item.barcode}
                        </span>
                      )}
                    </span>
                    <span className="store-details__price">
                      <span>Price</span>
                      <strong>{item.price.toFixed(2)}</strong>
                    </span>
                    <button
                      aria-label={`Edit ${item.name} price at ${store.name}`}
                      className="store-details__edit-price"
                      onClick={() =>
                        onEditPrice(item.id, item.name, item.price)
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
                  aria-label="Store price list pages"
                  className="store-details__pagination"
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
