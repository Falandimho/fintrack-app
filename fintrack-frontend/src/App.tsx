import { useEffect, useState } from "react";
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

/* mesma quebra do `md:` do Tailwind: a partir dela a sidebar fica fixa */
const TELA_LARGA = "(min-width: 48rem)";

function App() {
  const [period, setPeriod] = useState(30);
  const [menuAberto, setMenuAberto] = useState(false);
  const lancamentos = useLancamentos();
  const { pathname } = useLocation();
  // navegando para uma página cujo arquivo ainda está sendo baixado
  const navegando = useNavigation().state !== "idle";
  const page =
    PAGES.find((p) => matchPath({ path: p.path, end: true }, pathname)) ?? PAGES[0];

  // girar o celular ou alargar a janela com a gaveta aberta: a sidebar fixa assume
  useEffect(() => {
    const larga = window.matchMedia(TELA_LARGA);
    const aoMudar = () => larga.matches && setMenuAberto(false);
    larga.addEventListener("change", aoMudar);
    return () => larga.removeEventListener("change", aoMudar);
  }, []);

  return (
    <div className="flex min-h-svh">
      <AppSidebar mobileOpen={menuAberto} onMobileOpenChange={setMenuAberto} />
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
        <PageHeader
          title={page.label}
          description={page.description}
          icon={page.icon}
          onMenuClick={() => setMenuAberto(true)}
        >
          {page.hasFilter && (
            <Select
              value={String(period)}
              onValueChange={(value) => setPeriod(Number(value))}
            >
              <SelectTrigger className="w-28 sm:w-44" aria-label="Período">
                {/* no celular o rótulo curto cabe no cabeçalho */}
                <SelectValue>
                  <span className="sm:hidden">{period} dias</span>
                  <span className="hidden sm:inline">Últimos {period} dias</span>
                </SelectValue>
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
        <main className="flex-1 p-4 sm:p-6">
          <Outlet context={{ period, lancamentos } satisfies LayoutContext} />
        </main>
      </div>
    </div>
  );
}

export default App;
