import styled from "styled-components";
import { NavLink } from "react-router";

export const Link = styled(NavLink)`
  min-width: 0;
  height: 100%;
  padding: calc(var(--spacing) * 1);
  padding-inline: calc(var(--spacing) * 3);
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--muted-foreground);
  font-weight: var(--font-weight-medium);
  font-size: var(--text-sm);
  line-height: var(--text-sm--line-height);
  border-radius: var(--radius);
  text-decoration: none;

  &.active {
    background-color: var(--background);
    color: var(--foreground);
  }

  &:focus-visible {
    outline: 2px solid var(--ring);
  }
`;
