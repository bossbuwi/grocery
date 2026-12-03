import BrandMark from "../shared/components/BrandMark";
import "./PrimaryNavigation.css";

export type AuthenticatedPage = "dashboard" | "stores" | "items" | "baskets";

type PrimaryNavigationProps = {
  activePage: AuthenticatedPage;
  isCollapsed: boolean;
  onNavigate: (page: AuthenticatedPage) => void;
  onToggleCollapsed: () => void;
};

const navigationItems: { id: AuthenticatedPage; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "stores", label: "Stores" },
  { id: "items", label: "Items" },
  { id: "baskets", label: "Baskets" },
];

function NavigationIcon({ page }: { page: AuthenticatedPage }) {
  if (page === "dashboard") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="m3.5 10.5 8.5-7 8.5 7" />
        <path d="M5.5 9.5V20h13V9.5M9 20v-6h6v6" />
      </svg>
    );
  }

  if (page === "stores") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M4 10v9h16v-9M3 10l1.5-5h15L21 10" />
        <path d="M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 3 0M9 19v-5h6v5" />
      </svg>
    );
  }

  if (page === "baskets") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M4 10h16l-1.4 9H5.4L4 10Z" />
        <path d="m7 10 2-5m8 5-2-5M8 14v2m8-2v2" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M5 8h14l-1.25 11H6.25L5 8Z" />
      <path d="m9 8 3-4 3 4M9 12v3m6-3v3" />
    </svg>
  );
}

export default function PrimaryNavigation({
  activePage,
  isCollapsed,
  onNavigate,
  onToggleCollapsed,
}: PrimaryNavigationProps) {
  return (
    <>
      <aside
        className={`primary-navigation${isCollapsed ? " primary-navigation--collapsed" : ""}`}
      >
        <div className="primary-navigation__brand">
          <BrandMark compact />
          {!isCollapsed && <span>Grocery</span>}
        </div>
        <button
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="primary-navigation__toggle"
          onClick={onToggleCollapsed}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            {isCollapsed ? (
              <path d="m9 5 7 7-7 7" />
            ) : (
              <path d="m15 5-7 7 7 7" />
            )}
          </svg>
        </button>

        <nav aria-label="Primary navigation" className="primary-navigation__items">
          {navigationItems.map((item) => (
            <button
              aria-current={activePage === item.id ? "page" : undefined}
              aria-label={item.label}
              className={`primary-navigation__item${activePage === item.id ? " primary-navigation__item--active" : ""}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              title={isCollapsed ? item.label : undefined}
              type="button"
            >
              <span className="primary-navigation__icon">
                <NavigationIcon page={item.id} />
              </span>
              <span className="primary-navigation__label">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <nav aria-label="Primary navigation" className="mobile-navigation">
        {navigationItems.map((item) => (
          <button
            aria-current={activePage === item.id ? "page" : undefined}
            className={`mobile-navigation__item${activePage === item.id ? " mobile-navigation__item--active" : ""}`}
            key={item.id}
            onClick={() => onNavigate(item.id)}
            type="button"
          >
            <NavigationIcon page={item.id} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
