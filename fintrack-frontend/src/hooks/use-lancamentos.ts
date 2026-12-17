import { useEffect, useState } from "react";

import { ApiError, getLancamentos, type Lancamento } from "@/lib/api.ts";

export type LancamentosStatus = "loading" | "ready" | "error";

export interface LancamentosState {
  lancamentos: Lancamento[];
  status: LancamentosStatus;
  erro: string;
  /** Tenta de novo após erro (mostra o carregamento). */
  recarregar: () => void;
  /** Busca de novo em segundo plano, mantendo os dados atuais na tela. */
  atualizar: () => void;
  /** Tira da lista um lançamento já excluído no servidor. */
  remover: (alvo: Pick<Lancamento, "tipo" | "id">) => void;
}

export const chaveLancamento = (l: Pick<Lancamento, "tipo" | "id">) =>
  `${l.tipo}-${l.id}`;

/* Mais recentes primeiro; no mesmo dia, o último cadastrado primeiro. */
const porDataDesc = (a: Lancamento, b: Lancamento) =>
  b.data.localeCompare(a.data) || b.id - a.id;

export function useLancamentos(): LancamentosState {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [status, setStatus] = useState<LancamentosStatus>("loading");
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;

    getLancamentos()
      .then((dados) => {
        if (!ativo) return;
        setLancamentos(dados.sort(porDataDesc));
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (!ativo) return;
        setErro(error instanceof ApiError ? error.message : "Erro inesperado.");
        setStatus("error");
      });

    return () => {
      ativo = false;
    };
  }, [versao]);

  return {
    lancamentos,
    status,
    erro,
    recarregar: () => {
      setStatus("loading");
      setVersao((v) => v + 1);
    },
    atualizar: () => setVersao((v) => v + 1),
    remover: (alvo) =>
      setLancamentos((atual) =>
        atual.filter((l) => chaveLancamento(l) !== chaveLancamento(alvo)),
      ),
  };
}
