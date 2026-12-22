import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { ArrowLeft, Leaf } from "lucide-react";
import appCss from "../styles.css?url";
import { AppProvider } from "../lib/restaurant";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Peaceful Resturant" },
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

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AppProvider>
          <div className={`site-shell${pathname === "/menu" ? " menu-shell" : ""}`}>
            <header className={`site-header${pathname === "/menu" ? " menu-header" : ""}`}>
              <div className="content-width header-inner">
                {pathname === "/menu" ? (
                  <h1 className="menu-header-title">MENU</h1>
                ) : (
                  <Link className="brand" to="/" aria-label="Peaceful Resturant home">
                    <span className="brand-mark"><Leaf size={25} aria-hidden="true" /></span>
                    <span className="brand-words">
                      <span className="brand-name">Peaceful Resturant</span>
                      <span className="brand-subtitle">A taste of Nepal. A feeling of home.</span>
                    </span>
                  </Link>
                )}
                {pathname !== "/" && (
                  <Link
                    className="switch-view"
                    to={pathname === "/dashboard" ? "/menu" : "/dashboard"}
                  >
                    <ArrowLeft size={15} aria-hidden="true" />
                    Switch view
                  </Link>
                )}
              </div>
            </header>
            <Outlet />
            <footer className="site-footer">
              <div className="content-width footer-inner">
                <Link className="footer-brand" to="/">Peaceful Resturant</Link>
                <p>Authentic flavours. Heartfelt hospitality.</p>
                <p>© {new Date().getFullYear()} Peaceful Resturant</p>
              </div>
            </footer>
          </div>
        </AppProvider>
        <Scripts />
      </body>
    </html>
  );
}
