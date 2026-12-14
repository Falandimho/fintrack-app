import styled from "styled-components";
import { NavLink } from "react-router";

export const Link = styled(NavLink)`
  display: block;
  min-width: 0;
  height: 100%;
  text-decoration: none;
`;

export const Button = styled.button<{ $active: boolean }>`
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: calc(var(--spacing) * 1);
  padding-inline: calc(var(--spacing) * 3);
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${({ $active }) =>
    $active ? "var(--background)" : "none"};
  color: ${({ $active }) =>
    $active ? "var(--foreground)" : "var(--muted-foreground)"};
  font-weight: var(--font-weight-medium);
  font-size: var(--text-sm);
  line-height: var(--text-sm--line-height);
  border-radius: var(--radius);
  border: 0;
  cursor: pointer;
`;


