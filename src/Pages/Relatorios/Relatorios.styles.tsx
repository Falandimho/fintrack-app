import styled from "styled-components";

export const CardContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(1, 1fr);
  gap: calc(var(--spacing) * 4);
`;

export const CardRelatorios = styled.div`
  background-color: var(--card);
  grid-column: span 1 / span 1;
  border-radius: calc(var(--radius) + 4px);
  border-width: 1px;
  border-style: solid;
`;

export const CardTitle = styled.div`
  color: var(--foreground);
  font-size: var(--text-base);
  font-weight: var(--font-weight-semibold);
  padding: calc(var(--spacing) * 6);
`;

export const CardData = styled.div`
  height: 320px;
  padding: calc(var(--spacing) * 6);
  padding-top: calc(var(--spacing) * 0);
`;

export const CardDataText = styled.div`
  display: grid;
  height: 100%;
  line-height: var(--text-sm--line-height);
  color: var(--muted-foreground);
  font-size: var(--text-sm);
  place-items: center;
`;
