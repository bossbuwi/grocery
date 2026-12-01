import { useState } from "react";
import ItemDeleteDialog from "./components/ItemDeleteDialog";
import ItemDetails from "./components/ItemDetails";
import ItemFormDialog from "./components/ItemFormDialog";
import ItemList from "./components/ItemList";
import PriceFormDialog from "../prices/components/PriceFormDialog";
import PriceEditDialog from "../prices/components/PriceEditDialog";
import type { PriceEditTarget, PriceResponse } from "../prices/priceApi";
import type { ItemReadResponse, ItemResponse } from "./itemApi";
import "./ItemsPage.css";

type ItemsPageProps = {
  accessToken: string;
  onItemCreated: (item: ItemResponse) => void;
  onCatalogChanged: () => void;
  onNavigateToStores: () => void;
  refreshKey: number;
};

export default function ItemsPage({
  accessToken,
  onItemCreated,
  onCatalogChanged,
  onNavigateToStores,
  refreshKey,
}: ItemsPageProps) {
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemResponse | null>(null);
  const [deletingItem, setDeletingItem] = useState<ItemResponse | null>(null);
  const [selectedItemForDetails, setSelectedItemForDetails] =
    useState<ItemReadResponse | null>(null);
  const [selectedItemForPrice, setSelectedItemForPrice] =
    useState<ItemReadResponse | null>(null);
  const [priceToEdit, setPriceToEdit] = useState<PriceEditTarget | null>(null);
  const [itemChangedNotice, setItemChangedNotice] = useState<string | null>(
    null,
  );
  const [priceNotice, setPriceNotice] = useState<string | null>(null);

  function handleItemSaved(item: ItemResponse) {
    const wasEditing = editingItem !== null;
    setIsItemDialogOpen(false);
    setEditingItem(null);

    if (wasEditing) {
      setItemChangedNotice(`${item.name} was updated.`);
      onCatalogChanged();
    } else {
      setItemChangedNotice(`${item.name} was added to your items.`);
      onItemCreated(item);
    }
  }

  function openCreateItemDialog() {
    setEditingItem(null);
    setIsItemDialogOpen(true);
  }

  function handleEditItem(item: ItemResponse) {
    setEditingItem(item);
    setIsItemDialogOpen(true);
  }

  function handleItemDeleted(item: ItemResponse) {
    setDeletingItem(null);
    setItemChangedNotice(`${item.name} was deleted.`);
    onCatalogChanged();
  }

  function handlePriceCreated(storeName: string) {
    if (!selectedItemForPrice) {
      return;
    }

    setPriceNotice(
      `Price saved for ${selectedItemForPrice.name} at ${storeName}.`,
    );
    setSelectedItemForPrice(null);
    onCatalogChanged();
  }

  function handlePriceUpdated(price: PriceResponse) {
    if (!priceToEdit) {
      return;
    }

    setSelectedItemForDetails((item) =>
      item?.id === price.itemId
        ? {
            ...item,
            stores: item.stores.map((store) =>
              store.id === price.storeId
                ? { ...store, price: price.price }
                : store,
            ),
          }
        : item,
    );
    setPriceNotice(
      `Price updated for ${priceToEdit.itemName} at ${priceToEdit.storeName}.`,
    );
    setPriceToEdit(null);
    onCatalogChanged();
  }

  return (
    <main className="items-page">
      {!selectedItemForDetails && (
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
      )}

      {itemChangedNotice && (
        <div className="items-page__success" role="status">
          <span>{itemChangedNotice}</span>
          <button
            aria-label="Dismiss confirmation"
            onClick={() => setItemChangedNotice(null)}
            type="button"
          >
            ×
          </button>
        </div>
      )}

      {priceNotice && (
        <div className="items-page__success" role="status">
          <span>{priceNotice}</span>
          <button
            aria-label="Dismiss confirmation"
            onClick={() => setPriceNotice(null)}
            type="button"
          >
            ×
          </button>
        </div>
      )}

      <ItemList
        accessToken={accessToken}
        isHidden={selectedItemForDetails !== null}
        onAddPrice={setSelectedItemForPrice}
        onAddItem={openCreateItemDialog}
        onDeleteItem={setDeletingItem}
        onEditItem={handleEditItem}
        onSelectItem={setSelectedItemForDetails}
        refreshKey={refreshKey}
      />

      {selectedItemForDetails && (
        <ItemDetails
          item={selectedItemForDetails}
          onEditPrice={(storeId, storeName, currentPrice) =>
            setPriceToEdit({
              currentPrice,
              itemId: selectedItemForDetails.id,
              itemName: selectedItemForDetails.name,
              storeId,
              storeName,
            })
          }
          onBack={() => setSelectedItemForDetails(null)}
        />
      )}

      {isItemDialogOpen && (
        <ItemFormDialog
          key={editingItem?.id ?? "new-item"}
          accessToken={accessToken}
          item={editingItem}
          onCancel={() => {
            setIsItemDialogOpen(false);
            setEditingItem(null);
          }}
          onSaved={handleItemSaved}
        />
      )}

      {deletingItem && (
        <ItemDeleteDialog
          accessToken={accessToken}
          item={deletingItem}
          onCancel={() => setDeletingItem(null)}
          onDeleted={handleItemDeleted}
        />
      )}

      {selectedItemForPrice && (
        <PriceFormDialog
          accessToken={accessToken}
          item={selectedItemForPrice}
          onCancel={() => setSelectedItemForPrice(null)}
          onCreated={handlePriceCreated}
          onNavigateToStores={onNavigateToStores}
        />
      )}

      {priceToEdit && (
        <PriceEditDialog
          key={`${priceToEdit.itemId}-${priceToEdit.storeId}`}
          accessToken={accessToken}
          currentPrice={priceToEdit.currentPrice}
          itemId={priceToEdit.itemId}
          itemName={priceToEdit.itemName}
          onCancel={() => setPriceToEdit(null)}
          onUpdated={handlePriceUpdated}
          storeId={priceToEdit.storeId}
          storeName={priceToEdit.storeName}
        />
      )}
    </main>
  );
}
