import * as S from "./Relatorios.styles";

export function Relatorios() {
  return (
    <S.CardContainer>
      <S.CardRelatorios>
        <S.CardTitle>Receitas vs Despesas</S.CardTitle>
        <S.CardData>
          <S.CardDataText>
            Sem dados no periodo selecionado
          </S.CardDataText>
        </S.CardData>
      </S.CardRelatorios>

      <S.CardRelatorios>
        <S.CardTitle>Despesas por categoria</S.CardTitle>
        <S.CardData>
          <S.CardDataText>
            Sem dados no periodo selecionado
          </S.CardDataText>
        </S.CardData>
      </S.CardRelatorios>
    </S.CardContainer>
  );
}
