import styled, { css } from "styled-components";

export type CardVariant = "income" | "expense" | "balance";

export const Card = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--card);
`;

export const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Title = styled.span`
  font-size: 14px;
  color: var(--muted-foreground);
`;

export const Value = styled.strong`
  font-size: var(--text-2xl);
  font-weight: var(--font-weight-bold);
  color: var(--foreground);
  font-family: var(--font-display);
`;

export const IconBox = styled.div<{ $variant: CardVariant }>`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  ${({ $variant }) => variants[$variant]}
`;

const variants = {
  income: css`
    background: color-mix(in oklab, var(--color-emerald-500) 12%, transparent);
    color: var(--color-emerald-500);
  `,
  expense: css`
    background: color-mix(in oklab, var(--color-red-500) 12%, transparent);
    color: var(--color-red-500);
  `,
  balance: css`
    background: color-mix(in oklab, var(--color-emerald-500) 12%, transparent);
    color: var(--color-emerald-500);
  `,
};