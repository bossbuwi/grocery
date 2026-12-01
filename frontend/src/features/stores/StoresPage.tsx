import { useState } from "react";
import StoreDeleteDialog from "./components/StoreDeleteDialog";
import StoreDetails from "./components/StoreDetails";
import StoreFormDialog from "./components/StoreFormDialog";
import StoreList from "./components/StoreList";
import PriceEditDialog from "../prices/components/PriceEditDialog";
import type { PriceEditTarget, PriceResponse } from "../prices/priceApi";
import type { StoreReadResponse, StoreResponse } from "./storeApi";
import "./StoresPage.css";

type StoresPageProps = {
  accessToken: string;
  onStoreChanged: () => void;
  refreshKey: number;
};

export default function StoresPage({
  accessToken,
  onStoreChanged,
  refreshKey,
}: StoresPageProps) {
  const [isStoreDialogOpen, setIsStoreDialogOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreResponse | null>(null);
  const [deletingStore, setDeletingStore] = useState<StoreResponse | null>(
    null,
  );
  const [selectedStore, setSelectedStore] =
    useState<StoreReadResponse | null>(null);
  const [priceToEdit, setPriceToEdit] = useState<PriceEditTarget | null>(null);
  const [storeChangedNotice, setStoreChangedNotice] = useState<string | null>(
    null,
  );
  const [priceNotice, setPriceNotice] = useState<string | null>(null);

  function handleStoreSaved(
    store: StoreResponse,
    mode: "created" | "updated",
  ) {
    setIsStoreDialogOpen(false);
    setEditingStore(null);
    setStoreChangedNotice(
      mode === "created"
        ? `${store.name} was added to your stores.`
        : `${store.name} was updated.`,
    );
    onStoreChanged();
  }

  function handleEditStore(store: StoreResponse) {
    setEditingStore(store);
    setIsStoreDialogOpen(true);
  }

  function handleDeleteStore(store: StoreResponse) {
    setDeletingStore(store);
  }

  function handleStoreDeleted(store: StoreResponse) {
    setDeletingStore(null);
    setStoreChangedNotice(`${store.name} was deleted.`);
    onStoreChanged();
  }

  function handlePriceUpdated(price: PriceResponse) {
    if (!priceToEdit) {
      return;
    }

    setSelectedStore((store) =>
      store?.id === price.storeId
        ? {
            ...store,
            items: store.items.map((item) =>
              item.id === price.itemId
                ? { ...item, price: price.price }
                : item,
            ),
          }
        : store,
    );
    setPriceNotice(
      `Price updated for ${priceToEdit.itemName} at ${priceToEdit.storeName}.`,
    );
    setPriceToEdit(null);
    onStoreChanged();
  }

  function handleAddStore() {
    setEditingStore(null);
    setIsStoreDialogOpen(true);
  }

  function handleCancelStoreDialog() {
    setIsStoreDialogOpen(false);
    setEditingStore(null);
  }

  return (
    <main className="stores-page">
      {!selectedStore && (
        <header className="stores-page__heading">
          <div>
            <p className="eyebrow">YOUR GROCERY SPACE</p>
            <h1>Your stores</h1>
            <p className="stores-page__intro">
              Browse saved locations and the prices you’ve recorded at each
              one.
            </p>
          </div>
          <button
            className="stores-page__add"
            onClick={handleAddStore}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add store
          </button>
        </header>
      )}

      {storeChangedNotice && (
        <div className="stores-page__success" role="status">
          <span>{storeChangedNotice}</span>
          <button
            aria-label="Dismiss confirmation"
            onClick={() => setStoreChangedNotice(null)}
            type="button"
          >
            ×
          </button>
        </div>
      )}

      {priceNotice && (
        <div className="stores-page__success" role="status">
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

      <StoreList
        accessToken={accessToken}
        isHidden={selectedStore !== null}
        onAddStore={handleAddStore}
        onDeleteStore={handleDeleteStore}
        onEditStore={handleEditStore}
        onSelectStore={setSelectedStore}
        refreshKey={refreshKey}
      />

      {selectedStore && (
        <StoreDetails
          onEditPrice={(itemId, itemName, currentPrice) =>
            setPriceToEdit({
              currentPrice,
              itemId,
              itemName,
              storeId: selectedStore.id,
              storeName: selectedStore.name,
            })
          }
          onBack={() => setSelectedStore(null)}
          store={selectedStore}
        />
      )}

      {isStoreDialogOpen && (
        <StoreFormDialog
          key={editingStore?.id ?? "new-store"}
          accessToken={accessToken}
          store={editingStore}
          onCancel={handleCancelStoreDialog}
          onSaved={handleStoreSaved}
        />
      )}

      {deletingStore && (
        <StoreDeleteDialog
          accessToken={accessToken}
          onCancel={() => setDeletingStore(null)}
          onDeleted={handleStoreDeleted}
          store={deletingStore}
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
