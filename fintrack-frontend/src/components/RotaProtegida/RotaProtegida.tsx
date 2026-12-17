import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import { useSessao } from "@/hooks/use-sessao.ts";

interface Destino {
  de?: string;
}

/** Só renderiza com usuário logado; senão manda para o login, lembrando a página pedida. */
export function RotaProtegida({
  children,
}: {
  children: (usuarioId: number) => ReactNode;
}) {
  const sessao = useSessao();
  const { pathname, search } = useLocation();

  if (!sessao) {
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
