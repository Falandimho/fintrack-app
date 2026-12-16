import { ChartColumn, CirclePlus, ListChecks, Tags } from "lucide-react";
import { Relatorios } from "./Pages/Relatorios/Relatorios.tsx";
import { Lancamentos } from "./Pages/Lancamentos/Lancamentos.tsx";
import { Categorias } from "./Pages/Categorias/Categorias.tsx";
import { NovoLancamento } from "./Pages/NovoLancamento/NovoLancamento.tsx";

// Fonte única das rotas: router, sidebar, abas e filtro de período leem daqui.
export const PAGES = [
  {
    path: "/",
    label: "Relatórios",
    tabLabel: "Relatórios",
    icon: ChartColumn,
    hasFilter: true,
    Component: Relatorios,
  },
  {
    path: "/lancamentos",
    label: "Lançamentos",
    tabLabel: "Lançamentos",
    icon: ListChecks,
    hasFilter: true,
    Component: Lancamentos,
  },
  {
    path: "/categorias",
    label: "Categorias",
    tabLabel: "Categorias",
    icon: Tags,
    hasFilter: false,
    Component: Categorias,
  },
  {
    path: "/novo-lancamento",
    label: "Novo Lançamento",
    tabLabel: "Novo",
    icon: CirclePlus,
    hasFilter: false,
    Component: NovoLancamento,
  },
];
