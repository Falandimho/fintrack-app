import { TrendingDown, TrendingUp, Wallet } from "lucide-react";

import type { LancamentosStatus } from "@/hooks/use-lancamentos.ts";
import { CardResumo } from "@/components/CardResumo/CardResumo.tsx";

interface CardsResumoProps {
  receitas: number;
  despesas: number;
  saldo: number;
  status: LancamentosStatus;
  period: number;
}

export function CardsResumo({
  receitas,
  despesas,
  saldo,
  status,
  period,
}: CardsResumoProps) {
  const loading = status === "loading";
  const valor = (n: number) => (status === "error" ? null : n);
  const hint = `Últimos ${period} dias`;

  const cards = [
    { title: "Receitas", value: valor(receitas), icon: TrendingUp, variant: "income" },
    { title: "Despesas", value: valor(despesas), icon: TrendingDown, variant: "expense" },
    {
      title: "Saldo",
      value: valor(saldo),
      icon: Wallet,
      variant: saldo < 0 ? "expense" : "income",
    },
  ] as const;

  return (
    <section className="@container/cards" aria-label="Resumo do período">
      <div className="grid grid-cols-1 gap-4 @xl/cards:grid-cols-3">
        {cards.map((card) => (
          <CardResumo key={card.title} {...card} loading={loading} hint={hint} />
        ))}
      </div>
    </section>
  );
}
