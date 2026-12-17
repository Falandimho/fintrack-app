import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import { useSessao } from "@/hooks/use-sessao.ts";
import { sessaoExpirou } from "@/lib/sessao.ts";

interface Destino {
  de?: string;
}

/**
 * Só renderiza com usuário logado. Sem sessão, quem abre a página inicial vê
 * as boas-vindas; quem pediu outra página (ou teve a sessão expirada) vai
 * direto ao login, que lembra a página pedida.
 */
export function RotaProtegida({
  children,
}: {
  children: (usuarioId: number) => ReactNode;
}) {
  const sessao = useSessao();
  const { pathname, search } = useLocation();

  if (!sessao) {
    if (pathname === "/" && !search && !sessaoExpirou()) {
      return <Navigate to="/bem-vindo" replace />;
    }
    return (
      <Navigate
        to="/login"
        replace
        state={{ de: pathname + search } satisfies Destino}
      />
    );
  }
  return children(sessao.usuario.id);
}

/** Telas de entrada: quem já está logado segue para o painel (ou para a página que pediu). */
export function RotaPublica({ children }: { children: ReactNode }) {
  const sessao = useSessao();
  const destino = (useLocation().state as Destino | null)?.de;

  if (sessao) {
    const seguro =
      destino?.startsWith("/") && !destino.startsWith("//") ? destino : "/";
    return <Navigate to={seguro} replace />;
  }
  return children;
}
