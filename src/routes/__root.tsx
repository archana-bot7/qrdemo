import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { ArrowLeft, Leaf, Menu as MenuIcon, X } from "lucide-react";
import { useState } from "react";
import appCss from "../styles.css?url";
import { AppProvider } from "../lib/restaurant";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "uchi Restaurant" },
      {
        name: "description",
        content: "A taste of Nepal. A feeling of home.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "icon",
        href: "/favicon.svg",
        type: "image/svg+xml",
      },
    ],
  }),
  component: RootLayout,
});

function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [navigationOpen, setNavigationOpen] = useState(false);
  const pageTitle = pathname === "/dashboard"
    ? "ADMIN"
    : pathname === "/menu"
      ? "MENU"
      : pathname === "/orders"
      ? "ORDERS"
        : "WELCOME";
  const switchPath = pathname === "/dashboard" ? "/menu" : "/dashboard";

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AppProvider>
          <div className={`site-shell${pathname === "/menu" ? " menu-shell" : pathname === "/dashboard" ? " dashboard-shell" : ""}`}>
            <header className="site-header">
              <div className="content-width header-inner">
                <Link className="brand" to="/" aria-label="uchi home">
                  <span className="brand-mark"><Leaf size={19} aria-hidden="true" /></span>
                  <span className="brand-name">uchi</span>
                </Link>
                <h1 className="header-page-title">{pageTitle}</h1>
                <div className="header-actions">
                  <Link className="home-link" to="/">Home</Link>
                  <Link className="switch-view" to={switchPath}>
                    <ArrowLeft size={15} aria-hidden="true" />
                    Switch view
                  </Link>
                  <button
                    className="navigation-toggle"
                    type="button"
                    aria-label={navigationOpen ? "Close navigation" : "Open navigation"}
                    aria-expanded={navigationOpen}
                    onClick={() => setNavigationOpen((open) => !open)}
                  >
                    {navigationOpen
                      ? <X size={20} aria-hidden="true" />
                      : <MenuIcon size={20} aria-hidden="true" />}
                  </button>
                </div>
                {navigationOpen && (
                  <nav className="header-menu" aria-label="Main navigation">
                    <Link to="/" onClick={() => setNavigationOpen(false)}>Home</Link>
                    <Link to="/menu" onClick={() => setNavigationOpen(false)}>Customer menu</Link>
                    <Link to="/dashboard" onClick={() => setNavigationOpen(false)}>Admin dashboard</Link>
                    <Link to="/orders" onClick={() => setNavigationOpen(false)}>My orders</Link>
                  </nav>
                )}
              </div>
            </header>
            <Outlet />
            <footer className="site-footer">
              <div className="content-width footer-inner">
                <Link className="footer-brand" to="/">uchi</Link>
                <p>Authentic flavours. Heartfelt hospitality.</p>
                <p>© {new Date().getFullYear()} uchi Restaurant</p>
              </div>
            </footer>
          </div>
        </AppProvider>
        <Scripts />
      </body>
    </html>
  );
}
