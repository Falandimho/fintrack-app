import {
  Calculator,
  CirclePlus,
  LayoutDashboard,
  ListChecks,
  Tags,
  UserCog,
} from "lucide-react";

// Fonte única das rotas: router, sidebar, cabeçalho e filtro de período leem daqui.
// inNav: false deixa a página fora do menu (Minha conta abre pelo rodapé da sidebar).
// Cada página é carregada sob demanda (lazy): vira um arquivo JS próprio,
// baixado na primeira vez que é aberta. Assim o Recharts, usado só na visão
// geral, não pesa no carregamento das outras páginas.
export const PAGES = [
  {
    path: "/",
    label: "Visão geral",
    description: "Resumo das suas receitas e despesas",
    icon: LayoutDashboard,
    hasFilter: true,
    inNav: true,
    lazy: async () => ({
      Component: (await import("@/Pages/Inicio/Inicio.tsx")).Inicio,
    }),
  },
  {
    path: "/lancamentos",
    label: "Lançamentos",
    description: "Histórico de receitas e despesas",
    icon: ListChecks,
    hasFilter: true,
    inNav: true,
    lazy: async () => ({
      Component: (await import("@/Pages/Lancamentos/Lancamentos.tsx"))
        .Lancamentos,
    }),
  },
  {
    path: "/categorias",
    label: "Categorias",
    description: "Organize como seus lançamentos são agrupados",
    icon: Tags,
    hasFilter: false,
    inNav: true,
    lazy: async () => ({
      Component: (await import("@/Pages/Categorias/Categorias.tsx")).Categorias,
    }),
  },
  {
    path: "/novo-lancamento",
    label: "Novo lançamento",
    description: "Registre uma receita ou despesa",
    icon: CirclePlus,
    hasFilter: false,
    inNav: true,
    lazy: async () => ({
      Component: (await import("@/Pages/NovoLancamento/NovoLancamento.tsx"))
        .NovoLancamento,
    }),
  },
  {
    path: "/simulador",
    label: "Simular gasto",
    description: "Veja quanto sobraria do seu saldo antes de gastar",
    icon: Calculator,
    hasFilter: false,
    inNav: true,
    lazy: async () => ({
      Component: (await import("@/Pages/Simulador/Simulador.tsx")).Simulador,
    }),
  },
  {
    path: "/conta",
    label: "Minha conta",
    description: "Seus dados de acesso e sua senha",
    icon: UserCog,
    hasFilter: false,
    inNav: false,
    lazy: async () => ({
      Component: (await import("@/Pages/Conta/Conta.tsx")).Conta,
    }),
  },
];

export type Page = (typeof PAGES)[number];
