import useStores from "../useStores";
import "./StorePreview.css";

const previewLimit = 5;

type StorePreviewProps = {
  accessToken: string;
  onAddStore: () => void;
  onViewAll: () => void;
  refreshKey: number;
};

export default function StorePreview({
  accessToken,
  onAddStore,
  onViewAll,
  refreshKey,
}: StorePreviewProps) {
  const { error, isLoading, retry, stores } = useStores(accessToken, refreshKey);
  const previewStores = stores?.slice(0, previewLimit) ?? [];

  return (
    <section
      aria-busy={isLoading}
      aria-labelledby="store-preview-title"
      className="store-preview"
    >
      <header className="store-preview__header">
        <div>
          <p className="store-preview__eyebrow">YOUR CATALOG</p>
          <h2 className="store-preview__title" id="store-preview-title">
            Saved stores
          </h2>
        </div>
        <button
          className="store-preview__view-all"
          onClick={onViewAll}
          type="button"
        >
          View all
          <span aria-hidden="true">→</span>
        </button>
      </header>

      {isLoading && (
        <p className="store-preview__status" role="status">
          Loading your saved stores...
        </p>
      )}

      {!isLoading && error && (
        <div className="store-preview__error" role="alert">
          <span>{error}</span>
          <button onClick={retry} type="button">
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && stores?.length === 0 && (
        <div className="store-preview__empty">
          <p>No stores saved yet.</p>
          <button onClick={onAddStore} type="button">
            Add your first store
          </button>
        </div>
      )}

      {!isLoading && !error && previewStores.length > 0 && (
        <>
          <ul aria-label="Store preview" className="store-preview__list">
            {previewStores.map((store) => (
              <li className="store-preview__item" key={store.id}>
                <span aria-hidden="true" className="store-preview__icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
                    <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0" />
                  </svg>
                </span>
                <span className="store-preview__copy">
                  <span className="store-preview__name">{store.name}</span>
                  <span className="store-preview__detail">
                    {store.items.length === 0
                      ? "No prices yet"
                      : `${store.items.length} priced ${
                          store.items.length === 1 ? "item" : "items"
                        }`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {stores && stores.length > previewLimit && (
            <p className="store-preview__more">
              Showing {previewLimit} of {stores.length} stores
            </p>
          )}
        </>
      )}
    </section>
  );
}
