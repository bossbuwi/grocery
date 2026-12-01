import { useState } from "react";
import useStores from "../useStores";
import "./StoreList.css";

const pageSize = 10;

type StoreListProps = {
  accessToken: string;
  onAddStore: () => void;
  refreshKey: number;
};

export default function StoreList({
  accessToken,
  onAddStore,
  refreshKey,
}: StoreListProps) {
  const { error, isLoading, retry, stores } = useStores(accessToken, refreshKey);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const matchingStores = (stores ?? []).filter((store) =>
    store.name.toLocaleLowerCase().includes(searchTerm.trim().toLocaleLowerCase()),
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
    <section
      aria-busy={isLoading}
      aria-labelledby="all-stores-title"
      className="store-catalog"
    >
      <header className="store-catalog__header">
        <div>
          <p className="store-catalog__eyebrow">YOUR CATALOG</p>
          <h2 className="store-catalog__title" id="all-stores-title">
            All stores
          </h2>
          <p className="store-catalog__description">
            Browse stores and the item prices saved at each one.
          </p>
        </div>
        {!isLoading && !error && stores && (
          <span className="store-catalog__count">
            {stores.length} {stores.length === 1 ? "store" : "stores"}
          </span>
        )}
      </header>

      {isLoading && (
        <p className="store-catalog__status" role="status">
          Loading your saved stores...
        </p>
      )}

      {!isLoading && error && (
        <div className="store-catalog__error" role="alert">
          <span>{error}</span>
          <button onClick={retry} type="button">
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && stores?.length === 0 && (
        <div className="store-catalog__empty">
          <span aria-hidden="true" className="store-catalog__empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
              <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0" />
            </svg>
          </span>
          <h3>No stores saved yet</h3>
          <p>Add your first store to start building your grocery catalog.</p>
          <button onClick={onAddStore} type="button">
            Add your first store
          </button>
        </div>
      )}

      {!isLoading && !error && stores && stores.length > 0 && (
        <>
          <div className="store-catalog__tools">
            <label className="store-catalog__search">
              <span className="store-catalog__search-icon" aria-hidden="true">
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
            <span className="store-catalog__results-count">
              {matchingStores.length}{" "}
              {matchingStores.length === 1 ? "result" : "results"}
            </span>
          </div>

          {matchingStores.length === 0 ? (
            <div className="store-catalog__no-results" role="status">
              <p>No stores match “{searchTerm}”.</p>
              <button onClick={() => handleSearchChange("")} type="button">
                Clear search
              </button>
            </div>
          ) : (
            <>
              <ul aria-label="All saved stores" className="store-catalog__list">
                {pageStores.map((store) => (
                  <li className="store-catalog__list-item" key={store.id}>
                    <details className="store-card">
                      <summary className="store-card__summary">
                        <span aria-hidden="true" className="store-card__icon">
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
                            <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0M9 19v-5h6v5" />
                          </svg>
                        </span>
                        <span className="store-card__heading">
                          <span className="store-card__name">{store.name}</span>
                          <span className="store-card__item-count">
                            {store.items.length === 0
                              ? "No prices saved yet"
                              : `${store.items.length} priced ${
                                  store.items.length === 1 ? "item" : "items"
                                }`}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="store-card__chevron"
                        />
                      </summary>
                      <div className="store-card__details">
                        {store.items.length === 0 ? (
                          <p className="store-card__empty">
                            No item prices have been added for this store yet.
                          </p>
                        ) : (
                          <ul
                            aria-label={`Priced items at ${store.name}`}
                            className="store-card__items"
                          >
                            {store.items.map((item) => (
                              <li
                                className="store-card__item"
                                key={item.id}
                              >
                                <span className="store-card__item-copy">
                                  <span className="store-card__item-name">
                                    {item.name}
                                  </span>
                                  {item.barcode && (
                                    <span className="store-card__barcode">
                                      Barcode: {item.barcode}
                                    </span>
                                  )}
                                </span>
                                <span className="store-card__price">
                                  <span>Price</span>
                                  <strong>{item.price.toFixed(2)}</strong>
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>

              {pageCount > 1 && (
                <nav
                  aria-label="Store list pages"
                  className="store-catalog__pagination"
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
