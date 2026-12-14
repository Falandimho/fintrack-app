import styled from "styled-components";

export const Grid = styled.section`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;

  margin-block-start: 0;
  margin-block-end: 24px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;
