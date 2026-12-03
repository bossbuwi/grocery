import { useState } from "react";
import BasketsPage from "../features/baskets/BasketsPage";
import BasketCreateDialog from "../features/baskets/components/BasketCreateDialog";
import type { BasketResponse } from "../features/baskets/basketApi";
import DashboardPage from "../features/dashboard/DashboardPage";
import ItemsPage from "../features/items/ItemsPage";
import StoresPage from "../features/stores/StoresPage";
import PrimaryNavigation from "./PrimaryNavigation";
import type { AuthenticatedPage } from "./PrimaryNavigation";
import "./AuthenticatedApp.css";

type AuthenticatedAppProps = {
  accessToken: string;
  onSignOut: () => void;
  username: string;
};

export default function AuthenticatedApp({
  accessToken,
  onSignOut,
  username,
}: AuthenticatedAppProps) {
  const [activePage, setActivePage] =
    useState<AuthenticatedPage>("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [catalogRefreshKey, setCatalogRefreshKey] = useState(0);
  const [isBasketDialogOpen, setIsBasketDialogOpen] = useState(false);
  const [initialBasketId, setInitialBasketId] = useState<number | null>(null);

  function handleCatalogChanged() {
    setCatalogRefreshKey((key) => key + 1);
  }

  function handleBasketCreated(basket: BasketResponse) {
    setIsBasketDialogOpen(false);
    setInitialBasketId(basket.id);
    setActivePage("baskets");
  }

  function handleNavigate(page: AuthenticatedPage) {
    if (page === "baskets") {
      setInitialBasketId(null);
    }
    setActivePage(page);
  }

  const pageTitle = {
    dashboard: "Dashboard",
    items: "Items",
    stores: "Stores",
    baskets: "Baskets",
  }[activePage];

  return (
    <div className="authenticated-layout">
      <PrimaryNavigation
        activePage={activePage}
        isCollapsed={isSidebarCollapsed}
        onNavigate={handleNavigate}
        onToggleCollapsed={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
      />
      <div className="authenticated-layout__main">
        <header className="authenticated-topbar">
          <span className="authenticated-topbar__title">{pageTitle}</span>
          <button
            className="authenticated-topbar__sign-out"
            onClick={onSignOut}
            type="button"
          >
            Sign out
          </button>
        </header>
        {activePage === "dashboard" ? (
          <DashboardPage
            accessToken={accessToken}
            onCreateBasket={() => setIsBasketDialogOpen(true)}
            onNavigateToItems={() => setActivePage("items")}
            onNavigateToStores={() => setActivePage("stores")}
            onItemCreated={handleCatalogChanged}
            onStoreCreated={handleCatalogChanged}
            refreshKey={catalogRefreshKey}
            username={username}
          />
        ) : activePage === "baskets" ? (
          <BasketsPage
            accessToken={accessToken}
            initialBasketId={initialBasketId}
            onCreateBasket={() => setIsBasketDialogOpen(true)}
          />
        ) : activePage === "stores" ? (
          <StoresPage
            accessToken={accessToken}
            onStoreChanged={handleCatalogChanged}
            refreshKey={catalogRefreshKey}
          />
        ) : (
          <ItemsPage
            accessToken={accessToken}
            onItemCreated={handleCatalogChanged}
            onCatalogChanged={handleCatalogChanged}
            onNavigateToStores={() => setActivePage("stores")}
            refreshKey={catalogRefreshKey}
          />
        )}
      </div>
      {isBasketDialogOpen && (
        <BasketCreateDialog
          accessToken={accessToken}
          onCancel={() => setIsBasketDialogOpen(false)}
          onCreated={handleBasketCreated}
          onNavigateToStores={() => {
            setIsBasketDialogOpen(false);
            setActivePage("stores");
          }}
        />
      )}
    </div>
  );
}
