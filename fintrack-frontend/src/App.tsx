import { useState } from "react";
import { matchPath, Outlet, useLocation, useNavigation } from "react-router";

import { PAGES } from "@/pages.ts";
import { useLancamentos, type LancamentosState } from "@/hooks/use-lancamentos.ts";
import { AppSidebar } from "@/components/AppSidebar/AppSidebar.tsx";
import { PageHeader } from "@/components/Header/PageHeader.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";

export type LayoutContext = {
  period: number;
  /** Fonte única dos lançamentos: visão geral, listagem e formulário leem daqui. */
  lancamentos: LancamentosState;
};

const PERIODS = [7, 30, 90];

function App() {
  const [period, setPeriod] = useState(30);
  const lancamentos = useLancamentos();
  const { pathname } = useLocation();
  // navegando para uma página cujo arquivo ainda está sendo baixado
  const navegando = useNavigation().state !== "idle";
  const page =
    PAGES.find((p) => matchPath({ path: p.path, end: true }, pathname)) ?? PAGES[0];

  return (
    <div className="flex min-h-svh">
      <AppSidebar />
      <div className="relative flex min-w-0 flex-1 flex-col">
        {navegando && (
          <div
            role="progressbar"
            aria-label="Carregando página"
            className="absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden bg-primary/10"
          >
            <div className="h-full w-1/3 animate-[carregando_1s_ease-in-out_infinite] bg-primary" />
          </div>
        )}
        <PageHeader title={page.label} description={page.description} icon={page.icon}>
          {page.hasFilter && (
            <Select
              value={String(period)}
              onValueChange={(value) => setPeriod(Number(value))}
            >
              <SelectTrigger className="w-44" aria-label="Período">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {PERIODS.map((days) => (
                  <SelectItem key={days} value={String(days)}>
                    Últimos {days} dias
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </PageHeader>
        <main className="flex-1 p-6">
          <Outlet context={{ period, lancamentos } satisfies LayoutContext} />
        </main>
      </div>
    </div>
  );
}

export default App;
