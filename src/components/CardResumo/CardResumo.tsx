import type { LucideIcon } from "lucide-react";
import * as S from "./CardResumo.styles.tsx";
import type { CardVariant } from "./CardResumo.styles.tsx";

interface CardResumoProps {
  title: string;
  value: number;
  icon: LucideIcon;
  variant: CardVariant;
}

const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function CardResumo({
  title,
  value,
  icon: Icon,
  variant,
}: CardResumoProps) {
  return (
    <S.Card>
      <S.Info>
        <S.Title>{title}</S.Title>
        <S.Value>{formatBRL(value)}</S.Value>
      </S.Info>

      <S.IconBox $variant={variant}>
        <Icon size={20} />
      </S.IconBox>
    </S.Card>
  );
}