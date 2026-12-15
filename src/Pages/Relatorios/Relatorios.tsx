import * as Styled from "./Relatorios.styles";

export function Relatorios() {
  return (
    <Styled.CardContainer>
      <Styled.CardRelatorios>
        <Styled.CardTitle>Receitas vs Despesas</Styled.CardTitle>
        <Styled.CardData>
          <Styled.CardDataText>
            Sem dados no periodo selecionado
          </Styled.CardDataText>
        </Styled.CardData>
      </Styled.CardRelatorios>
      
      <Styled.CardRelatorios>
        <Styled.CardTitle>Despesas por categoria</Styled.CardTitle>
        <Styled.CardData>
          <Styled.CardDataText>
            Sem dados no periodo selecionado
          </Styled.CardDataText>
        </Styled.CardData>
      </Styled.CardRelatorios>
    </Styled.CardContainer>
  );
}
