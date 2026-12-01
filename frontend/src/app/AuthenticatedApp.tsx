import { useState } from "react";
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

  function handleCatalogChanged() {
    setCatalogRefreshKey((key) => key + 1);
  }

  const pageTitle = {
    dashboard: "Dashboard",
    items: "Items",
    stores: "Stores",
  }[activePage];

  return (
    <div className="authenticated-layout">
      <PrimaryNavigation
        activePage={activePage}
        isCollapsed={isSidebarCollapsed}
        onNavigate={setActivePage}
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
            onNavigateToItems={() => setActivePage("items")}
            onNavigateToStores={() => setActivePage("stores")}
            onItemCreated={handleCatalogChanged}
            onStoreCreated={handleCatalogChanged}
            refreshKey={catalogRefreshKey}
            username={username}
          />
        ) : activePage === "stores" ? (
          <StoresPage
            accessToken={accessToken}
            onStoreCreated={handleCatalogChanged}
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
    </div>
  );
}
