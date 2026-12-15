import { NavLink } from "react-router";
import * as S from "./Sidebar.styles.tsx";
import {
  ChartColumn,
  ListChecks,
  Tags,
  CirclePlus,
  PiggyBank,
  UserCog,
} from "lucide-react";

export function Sidebar() {
  const items = [
    {
      label: "Relatórios",
      icon: ChartColumn,
      path: "/",
    },
    {
      label: "Lançamentos",
      icon: ListChecks,
      path: "/lancamentos",
    },
    {
      label: "Categorias",
      icon: Tags,
      path: "/categorias",
    },
    {
      label: "Novo Lançamentos",
      icon: CirclePlus,
      path: "/novo-lancamento",
    },
  ];

  return (
    <>
      <S.Sidebar>
        <S.SidebarHeader>
          <PiggyBank />
          <S.SidebarTitle>
            <h4>Finanças</h4>
            <p>Painel Pessoal</p>
          </S.SidebarTitle>
        </S.SidebarHeader>

        <S.SidebarItemContainer>
          <S.Nav>Navegação</S.Nav>
          <S.SidebarList>
            {items.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.path}>
                  <NavLink to={item.path} end={item.path === "/"}>
                  {({isActive}) => (
                    <S.SidebarLink as="span" $active={isActive}>
                      <Icon size={16} />
                      {item.label}
                    </S.SidebarLink>
                  )}
                  </NavLink>
                </li>
              );
            })}
          </S.SidebarList>
        </S.SidebarItemContainer>
        <S.ProfileContainer>
          <UserCog />
          <p>Anthony</p>
        </S.ProfileContainer>
      </S.Sidebar>
    </>
  );
}
