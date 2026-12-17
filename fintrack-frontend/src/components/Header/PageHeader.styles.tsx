import styled from "styled-components";

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--card);
`;

export const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const IconBox = styled.div`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--secondary);
  color: var(--foreground);
`;

export const Texts = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const Title = styled.h1`
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--foreground);
`;

export const Subtitle = styled.p`
  margin: 0;
  font-size: 13px;
  color: var(--muted-foreground);
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;