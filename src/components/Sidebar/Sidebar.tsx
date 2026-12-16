import * as S from "./Sidebar.styles.tsx";
import { PiggyBank, UserCog } from "lucide-react";
import { PAGES } from "../../pages.ts";

export function Sidebar() {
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
            {PAGES.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.path}>
                  <S.SidebarLink to={item.path} end={item.path === "/"}>
                    <Icon size={16} />
                    {item.label}
                  </S.SidebarLink>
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
