import { useState } from "react";
import useItems from "../useItems";
import type { ItemReadResponse } from "../itemApi";
import "./ItemList.css";

const pageSize = 10;

type ItemListProps = {
  accessToken: string;
  onAddPrice: (item: ItemReadResponse) => void;
  onAddItem: () => void;
  refreshKey: number;
};

export default function ItemList({
  accessToken,
  onAddPrice,
  onAddItem,
  refreshKey,
}: ItemListProps) {
  const { error, isLoading, items, retry } = useItems(accessToken, refreshKey);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
  const matchingItems = (items ?? []).filter((item) => {
    return (
      item.name.toLocaleLowerCase().includes(normalizedSearch) ||
      (item.barcode ?? "").includes(searchTerm.trim())
    );
  });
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
    <section
      aria-busy={isLoading}
      aria-labelledby="all-items-title"
      className="item-catalog"
    >
      <header className="item-catalog__header">
        <div>
          <p className="item-catalog__eyebrow">YOUR COLLECTION</p>
          <h2 className="item-catalog__title" id="all-items-title">
            All items
          </h2>
          <p className="item-catalog__description">
            Browse products and compare their saved store prices.
          </p>
        </div>
        {!isLoading && !error && items && (
          <span className="item-catalog__count">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        )}
      </header>

      {isLoading && (
        <p className="item-catalog__status" role="status">
          Loading your saved items...
        </p>
      )}

      {!isLoading && error && (
        <div className="item-catalog__error" role="alert">
          <span>{error}</span>
          <button onClick={retry} type="button">
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && items?.length === 0 && (
        <div className="item-catalog__empty">
          <span aria-hidden="true" className="item-catalog__empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 8h14l-1.25 11H6.25L5 8Z" />
              <path d="m9 8 3-4 3 4M9 12v3m6-3v3" />
            </svg>
          </span>
          <h3>No items saved yet</h3>
          <p>Add your first grocery item to start comparing prices.</p>
          <button onClick={onAddItem} type="button">
            Add your first item
          </button>
        </div>
      )}

      {!isLoading && !error && items && items.length > 0 && (
        <>
          <div className="item-catalog__tools">
            <label className="item-catalog__search">
              <span className="item-catalog__search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4 4" />
                </svg>
              </span>
              <span className="visually-hidden">Search items</span>
              <input
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search by item or barcode"
                type="search"
                value={searchTerm}
              />
            </label>
            <span className="item-catalog__results-count">
              {matchingItems.length}{" "}
              {matchingItems.length === 1 ? "result" : "results"}
            </span>
          </div>

          {matchingItems.length === 0 ? (
            <div className="item-catalog__no-results" role="status">
              <p>No items match “{searchTerm}”.</p>
              <button onClick={() => handleSearchChange("")} type="button">
                Clear search
              </button>
            </div>
          ) : (
            <>
              <ul aria-label="All saved items" className="item-catalog__list">
                {pageItems.map((item) => (
                  <li className="item-catalog__list-item" key={item.id}>
                    <details className="catalog-item">
                      <summary className="catalog-item__summary">
                        <span aria-hidden="true" className="catalog-item__icon">
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M5 8h14l-1.25 11H6.25L5 8Z" />
                            <path d="m9 8 3-4 3 4M9 12v3m6-3v3" />
                          </svg>
                        </span>
                        <span className="catalog-item__heading">
                          <span className="catalog-item__name">
                            {item.name}
                          </span>
                          <span className="catalog-item__meta">
                            {item.barcode
                              ? `Barcode: ${item.barcode}`
                              : "No barcode"}
                            <span aria-hidden="true"> · </span>
                            {item.stores.length}{" "}
                            {item.stores.length === 1 ? "store" : "stores"} with
                            prices
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="catalog-item__chevron"
                        />
                      </summary>
                      <div className="catalog-item__details">
                        {item.stores.length === 0 ? (
                          <p className="catalog-item__empty">
                            No store prices have been added for this item yet.
                          </p>
                        ) : (
                          <ul
                            aria-label={`Prices for ${item.name}`}
                            className="catalog-item__stores"
                          >
                            {item.stores.map((store) => (
                              <li
                                className="catalog-item__store"
                                key={store.id}
                              >
                                <span className="catalog-item__store-name">
                                  {store.name}
                                </span>
                                <span className="catalog-item__price">
                                  <span>Price</span>
                                  <strong>{store.price.toFixed(2)}</strong>
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                        <button
                          aria-label={`Add a price for ${item.name}`}
                          className="catalog-item__add-price"
                          onClick={() => onAddPrice(item)}
                          type="button"
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                          Add price
                        </button>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>

              {pageCount > 1 && (
                <nav
                  aria-label="Item list pages"
                  className="item-catalog__pagination"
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
        </>
      )}
    </section>
  );
}
