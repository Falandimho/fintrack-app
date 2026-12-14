import styled from "styled-components";

export const Tablist = styled.div`
  width: auto;
  box-sizing: border-box;
  padding: calc(var(--spacing) * 1);
  background-color: var(--muted);
  border-radius: var(--radius);
  display: inline-grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  justify-content: flex-start;
  align-items: center;
  height: calc(var(--spacing) * 9);
  margin-block-start: 0;
  margin-block-end: 24px;
`;
