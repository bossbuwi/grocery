import useItems from "../useItems";
import "./ItemPreview.css";

const previewLimit = 5;

type ItemPreviewProps = {
  accessToken: string;
  onAddItem: () => void;
  onViewAll: () => void;
  refreshKey: number;
};

export default function ItemPreview({
  accessToken,
  onAddItem,
  onViewAll,
  refreshKey,
}: ItemPreviewProps) {
  const { error, isLoading, items, retry } = useItems(accessToken, refreshKey);
  const previewItems = items?.slice(0, previewLimit) ?? [];

  return (
    <section
      aria-busy={isLoading}
      aria-labelledby="item-preview-title"
      className="item-preview"
    >
      <header className="item-preview__header">
        <div>
          <p className="item-preview__eyebrow">YOUR COLLECTION</p>
          <h2 className="item-preview__title" id="item-preview-title">
            Saved items
          </h2>
        </div>
        <button
          className="item-preview__view-all"
          onClick={onViewAll}
          type="button"
        >
          View all
          <span aria-hidden="true">→</span>
        </button>
      </header>

      {isLoading && (
        <p className="item-preview__status" role="status">
          Loading your saved items...
        </p>
      )}

      {!isLoading && error && (
        <div className="item-preview__error" role="alert">
          <span>{error}</span>
          <button onClick={retry} type="button">
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && items?.length === 0 && (
        <div className="item-preview__empty">
          <p>No items saved yet.</p>
          <button onClick={onAddItem} type="button">
            Add your first item
          </button>
        </div>
      )}

      {!isLoading && !error && previewItems.length > 0 && (
        <>
          <ul aria-label="Item preview" className="item-preview__list">
            {previewItems.map((item) => (
              <li className="item-preview__row" key={item.id}>
                <span aria-hidden="true" className="item-preview__icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M5 8h14l-1.25 11H6.25L5 8Z" />
                    <path d="m9 8 3-4 3 4M9 12v3m6-3v3" />
                  </svg>
                </span>
                <span className="item-preview__copy">
                  <span className="item-preview__name">{item.name}</span>
                  <span className="item-preview__detail">
                    {item.stores.length === 0
                      ? "No store prices yet"
                      : `${item.stores.length} ${
                          item.stores.length === 1 ? "store" : "stores"
                        } with prices`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {items && items.length > previewLimit && (
            <p className="item-preview__more">
              Showing {previewLimit} of {items.length} items
            </p>
          )}
        </>
      )}
    </section>
  );
}
