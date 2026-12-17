import styled from "styled-components";
import { NavLink } from "react-router";

export const Sidebar = styled.div`
  background-color: var(--sidebar);
  width: 16rem;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px;
`;

export const SidebarHeader = styled.div`
  width: 100%;
  padding: 8px;
  display: flex;
  gap: 10px;
  align-items: center;
`;

export const SidebarTitle = styled.div`
  width: fit-content;

  & h4 {
    font-weight: var(--font-weight-bold);
    font-size: var(--text-sm);
    line-height: var(--text-sm--line-height);
  }

  & p {
    font-size: var(--text-xs);
    color: var(--muted-foreground);
  }
`;

export const SidebarLogo = styled.div`
  background-color: var(--foreground);
  border-radius: var(--radius);
`;

export const SidebarItemContainer = styled.div`
  width: 100%;
  height: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  position: relative;
`;

export const SidebarList = styled.ul`
  width: 100%;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const SidebarLink = styled(NavLink)`
  background-color: var(--sidebar);
  color: var(--sidebar-foreground);
  border-radius: calc(var(--radius) - 2px);
  font-size: 0.875em;
  font-weight: var(--font-weight-normal);
  line-height: 1.15;
  padding: 8px;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;

  &.active {
    background-color: var(--sidebar-accent);
    font-weight: var(--font-weight-medium);
  }

  &:hover,
  &:focus-visible {
    background-color: var(--sidebar-accent);
  }

  &:focus-visible {
    outline: 2px solid var(--ring);
  }
`;

export const Nav = styled.div`
  color: color-mix(in oklab, var(--sidebar-foreground) 70%, transparent);
  font-weight: var(--font-weight-medium);
  font-size: var(--text-xs);
  padding: 0px 8px;
`;

export const ProfileContainer = styled.div`
  margin-top: auto;
  width: 100%;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-weight: var(--font-weight-semibold);
  font-size: var(--text-sm);
`;
