import { useOutletContext } from "react-router";
import type { LayoutContext } from "../../App.tsx";
import * as S from "./Relatorios.styles";

export function Relatorios() {
  const { period } = useOutletContext<LayoutContext>();
  const emptyMessage = `Sem dados nos últimos ${period} dias`;

  return (
    <S.CardContainer>
      <S.CardRelatorios>
        <S.CardTitle>Receitas vs Despesas</S.CardTitle>
        <S.CardData>
          <S.CardDataText>{emptyMessage}</S.CardDataText>
        </S.CardData>
      </S.CardRelatorios>

      <S.CardRelatorios>
        <S.CardTitle>Despesas por categoria</S.CardTitle>
        <S.CardData>
          <S.CardDataText>{emptyMessage}</S.CardDataText>
        </S.CardData>
      </S.CardRelatorios>
    </S.CardContainer>
  );
}
