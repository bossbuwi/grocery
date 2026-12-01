import { useState } from "react";
import StoreFormDialog from "./components/StoreFormDialog";
import StoreList from "./components/StoreList";
import type { StoreResponse } from "./storeApi";
import "./StoresPage.css";

type StoresPageProps = {
  accessToken: string;
  onStoreCreated: (store: StoreResponse) => void;
  refreshKey: number;
};

export default function StoresPage({
  accessToken,
  onStoreCreated,
  refreshKey,
}: StoresPageProps) {
  const [isStoreDialogOpen, setIsStoreDialogOpen] = useState(false);
  const [storeCreatedNotice, setStoreCreatedNotice] = useState<string | null>(
    null,
  );

  function handleStoreCreated(store: StoreResponse) {
    setIsStoreDialogOpen(false);
    setStoreCreatedNotice(`${store.name} was added to your stores.`);
    onStoreCreated(store);
  }

  return (
    <main className="stores-page">
      <header className="stores-page__heading">
        <div>
          <p className="eyebrow">YOUR GROCERY SPACE</p>
          <h1>Your stores</h1>
          <p className="stores-page__intro">
            Browse saved locations and the prices you’ve recorded at each one.
          </p>
        </div>
        <button
          className="stores-page__add"
          onClick={() => setIsStoreDialogOpen(true)}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add store
        </button>
      </header>

      {storeCreatedNotice && (
        <div className="stores-page__success" role="status">
          <span>{storeCreatedNotice}</span>
          <button
            aria-label="Dismiss confirmation"
            onClick={() => setStoreCreatedNotice(null)}
            type="button"
          >
            ×
          </button>
        </div>
      )}

      <StoreList
        accessToken={accessToken}
        onAddStore={() => setIsStoreDialogOpen(true)}
        refreshKey={refreshKey}
      />

      {isStoreDialogOpen && (
        <StoreFormDialog
          accessToken={accessToken}
          onCancel={() => setIsStoreDialogOpen(false)}
          onCreated={handleStoreCreated}
        />
      )}
    </main>
  );
}
