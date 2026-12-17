import type { MouseEvent } from "react";
import { NavLink } from "react-router";
import { LogOut, X } from "lucide-react";

import { PAGES } from "@/pages.ts";
import { Logo } from "@/components/Logo/Logo.tsx";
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
  SidebarSheet,
  SidebarSheetClose,
} from "@/components/ui/sidebar.tsx";

interface AppSidebarProps {
  /** gaveta aberta (só existe em telas pequenas) */
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

export function AppSidebar({ mobileOpen, onMobileOpenChange }: AppSidebarProps) {
  // escolher uma página na gaveta fecha a gaveta
  const fecharAoNavegar = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) onMobileOpenChange(false);
  };

  return (
    <>
      <Sidebar className="hidden md:flex">
        <ConteudoSidebar />
      </Sidebar>
      <SidebarSheet
        open={mobileOpen}
        onOpenChange={onMobileOpenChange}
        title="Menu de navegação"
        className="md:hidden"
      >
        <div className="contents" onClick={fecharAoNavegar}>
          <ConteudoSidebar gaveta />
        </div>
      </SidebarSheet>
    </>
  );
}

function ConteudoSidebar({ gaveta = false }: { gaveta?: boolean }) {
  const usuario = useSessao()?.usuario;
  const inicial = usuario?.nome.trim().charAt(0).toUpperCase() || "?";

  return (
    <>
      <SidebarHeader className="h-(--header-height) shrink-0 justify-center border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 p-2">
          <Logo />
          <div className="grid flex-1 leading-tight">
            <span className="font-display text-sm font-bold">FinTrack</span>
            <span className="text-xs text-muted-foreground">
              Painel Pessoal
            </span>
          </div>
          {gaveta && (
            <SidebarSheetClose asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-9 shrink-0 text-muted-foreground"
                aria-label="Fechar menu"
              >
                <X />
              </Button>
            </SidebarSheetClose>
          )}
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
                    <SidebarMenuButton
                      asChild
                      size={gaveta ? "lg" : "default"}
                    >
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

      <SidebarFooter className="border-t border-sidebar-border pb-[max(0.5rem,env(safe-area-inset-bottom))]">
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
            className={`${gaveta ? "size-10" : "size-8"} shrink-0 text-muted-foreground`}
            onClick={() => encerrarSessao()}
            aria-label="Sair da conta"
            title="Sair"
          >
            <LogOut />
          </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
