import { NavLink } from "react-router";
import { LogOut, PiggyBank } from "lucide-react";

import { PAGES } from "@/pages.ts";
import { Button } from "@/components/ui/button.tsx";
import { useSessao } from "@/hooks/use-sessao.ts";
import { encerrarSessao } from "@/lib/sessao.ts";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar.tsx";

export function AppSidebar() {
  const usuario = useSessao()?.usuario;
  const inicial = usuario?.nome.trim().charAt(0).toUpperCase() || "?";

  return (
    <Sidebar>
      <SidebarHeader className="h-(--header-height) shrink-0 justify-center border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 p-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-accent">
            <PiggyBank className="size-4" />
          </div>
          <div className="grid leading-tight">
            <span className="font-display text-sm font-bold">Finanças</span>
            <span className="text-xs text-muted-foreground">
              Painel Pessoal
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {PAGES.filter((p) => p.inNav).map(
                ({ path, label, icon: Icon }) => (
                  <SidebarMenuItem key={path}>
                    <SidebarMenuButton asChild>
                      <NavLink to={path} end={path === "/"}>
                        <Icon />
                        <span>{label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ),
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-1">
          <NavLink
            to="/conta"
            title="Minha conta"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md p-2 outline-none hover:bg-sidebar-accent/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-sidebar-accent"
          >
            <div
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent font-display text-sm font-semibold"
            >
              {inicial}
            </div>
            <div className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate text-sm font-semibold">
                {usuario?.nome}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {usuario?.email}
              </span>
            </div>
          </NavLink>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 text-muted-foreground"
            onClick={() => encerrarSessao()}
            aria-label="Sair da conta"
            title="Sair"
          >
            <LogOut />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
