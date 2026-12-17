import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { CardResumo } from "../CardResumo/CardResumo.tsx";
import * as S from "./CardsResumo.styles.tsx";

interface CardsResumoProps {
  income: number;
  expense: number;
}

export function CardsResumo({ income, expense }: CardsResumoProps) {
  const cards = [
    { title: "Receitas", value: income, icon: TrendingUp, variant: "income" },
    { title: "Despesas", value: expense, icon: TrendingDown, variant: "expense" },
    { title: "Saldo", value: income - expense, icon: Wallet, variant: "balance" },
  ] as const;

  return (
    <S.Grid>
      {cards.map((card) => (
        <CardResumo key={card.title} {...card} />
      ))}
    </S.Grid>
  );
}