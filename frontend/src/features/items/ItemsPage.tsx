import { useState } from "react";
import ItemFormDialog from "./components/ItemFormDialog";
import ItemList from "./components/ItemList";
import type { ItemResponse } from "./itemApi";
import "./ItemsPage.css";

type ItemsPageProps = {
  accessToken: string;
  onItemCreated: (item: ItemResponse) => void;
  refreshKey: number;
};

export default function ItemsPage({
  accessToken,
  onItemCreated,
  refreshKey,
}: ItemsPageProps) {
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [itemCreatedNotice, setItemCreatedNotice] = useState<string | null>(
    null,
  );

  function handleItemCreated(item: ItemResponse) {
    setIsItemDialogOpen(false);
    setItemCreatedNotice(`${item.name} was added to your items.`);
    onItemCreated(item);
  }

  return (
    <main className="items-page">
      <header className="items-page__heading">
        <div>
          <p className="eyebrow">YOUR GROCERY SPACE</p>
          <h1>Your items</h1>
          <p className="items-page__intro">
            Browse your grocery items and compare prices across stores.
          </p>
        </div>
        <button
          className="items-page__add"
          onClick={() => setIsItemDialogOpen(true)}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add item
        </button>
      </header>

      {itemCreatedNotice && (
        <div className="items-page__success" role="status">
          <span>{itemCreatedNotice}</span>
          <button
            aria-label="Dismiss confirmation"
            onClick={() => setItemCreatedNotice(null)}
            type="button"
          >
            ×
          </button>
        </div>
      )}

      <ItemList
        accessToken={accessToken}
        onAddItem={() => setIsItemDialogOpen(true)}
        refreshKey={refreshKey}
      />

      {isItemDialogOpen && (
        <ItemFormDialog
          accessToken={accessToken}
          onCancel={() => setIsItemDialogOpen(false)}
          onCreated={handleItemCreated}
        />
      )}
    </main>
  );
}
