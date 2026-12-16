import { matchPath, Outlet, useLocation } from "react-router";
import { PAGES } from "./pages.ts";
import "./App.css";
import { useState } from "react";
import { Sidebar } from "./components/Sidebar/Sidebar.tsx";
import { CardsResumo } from "./components/CardsResumo/CardsResumo.tsx";
import { PageHeader } from "./components/Header/PageHeader.tsx";
import { Tablist } from "./components/Tablist/Tablist.tsx";
import { TablistButton } from "./components/TablistButton/TablistButton.tsx";

export type LayoutContext = { period: number };

function App() {
  const [period, setPeriod] = useState(30);
  const { pathname } = useLocation();
  const showFilter = PAGES.some(
    (page) => page.hasFilter && matchPath(page.path, pathname),
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1 }}>
        <PageHeader>
          {showFilter && (
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
            >
              <option value={7}>Últimos 7 dias</option>
              <option value={30}>Últimos 30 dias</option>
              <option value={90}>Últimos 90 dias</option>
            </select>
          )}
        </PageHeader>
        <main style={{ flex: 1, padding: "24px" }}>
          <CardsResumo income={15600} expense={9000} />
          <Tablist>
            {PAGES.map((page) => (
              <TablistButton key={page.path} title={page.tabLabel} to={page.path} />
            ))}
          </Tablist>
          <Outlet context={{ period } satisfies LayoutContext} />
        </main>
      </div>
    </div>
  );
}

export default App;
