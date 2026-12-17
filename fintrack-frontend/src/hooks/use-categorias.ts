import { useEffect, useState } from "react";

import { ApiError, getCategorias, type Categoria } from "@/lib/api.ts";

/* Categorias do usuário logado (padrão + personalizadas). */
export function useCategorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;

    getCategorias()
      .then((categorias) => {
        if (!ativo) return;
        setCategorias(categorias);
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
    categorias,
    status,
    erro,
    /** Tenta de novo após erro (mostra o carregamento). */
    recarregar: () => {
      setStatus("loading");
      setVersao((v) => v + 1);
    },
    /** Busca de novo em segundo plano, mantendo os dados na tela. */
    atualizar: () => setVersao((v) => v + 1),
  };
}
