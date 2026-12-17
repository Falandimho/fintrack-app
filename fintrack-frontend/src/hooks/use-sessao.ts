import { useSyncExternalStore } from "react";

import { assinarSessao, getSessao } from "@/lib/sessao.ts";

/** Sessão atual; o componente renderiza de novo ao entrar ou sair. */
export function useSessao() {
  return useSyncExternalStore(assinarSessao, getSessao);
}
