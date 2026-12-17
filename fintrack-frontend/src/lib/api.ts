import { API_URL } from "@/lib/config.ts";
import { encerrarSessao, getSessao, type Sessao } from "@/lib/sessao.ts";

export type TipoLancamento = "RECEITA" | "DESPESA";

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export interface Categoria {
  id: number;
  nome: string;
  tipo: TipoLancamento;
  defaultCategory: boolean;
}

export interface NovoLancamentoInput {
  tipo: TipoLancamento;
  titulo: string;
  descricao: string;
  categoriaId: number;
  valor: number;
  /** yyyy-mm-dd */
  data: string;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getSessao()?.token;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(0, "Não foi possível conectar ao servidor.");
  }

  // token vencido ou inválido: volta para o login (no login, 401 é senha errada)
  if (response.status === 401 && token && path !== "/auth/login") {
    encerrarSessao("expirou");
    throw new ApiError(401, "Sua sessão expirou. Entre novamente.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      body?.message || `Erro ${response.status} ao falar com o servidor.`,
    );
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/* ---------- Conta ---------- */

export function entrar(input: { email: string; senha: string }) {
  return request<Sessao>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function cadastrar(input: {
  nome: string;
  email: string;
  senha: string;
}) {
  return request<Sessao>("/auth/cadastro", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** Troca a senha; devolve uma sessão nova (as outras são encerradas no servidor). */
export function trocarSenha(input: { senhaAtual: string; novaSenha: string }) {
  return request<Sessao>("/auth/senha", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

/* ---------- Dados do usuário logado (o backend identifica pelo token) ---------- */

export function getCategorias() {
  return request<Categoria[]>("/categoria");
}

export function criarLancamento({ tipo, data, ...input }: NovoLancamentoInput) {
  if (tipo === "RECEITA") {
    return request("/receita", {
      method: "POST",
      body: JSON.stringify({ ...input, dataReceita: data }),
    });
  }

  return request("/despesa", {
    method: "POST",
    body: JSON.stringify({ ...input, dataDespesa: data }),
  });
}

/* Receitas e despesas vêm de endpoints separados; a UI trata as duas como lançamentos. */
export interface Lancamento {
  id: number;
  tipo: TipoLancamento;
  titulo: string;
  descricao: string | null;
  categoria: string;
  valor: number;
  /** yyyy-mm-dd */
  data: string;
}

interface LancamentoOutput {
  id: number;
  titulo: string;
  descricao: string | null;
  categoria: string;
  valor: number;
}

type ReceitaOutput = LancamentoOutput & { dataReceita: string };
type DespesaOutput = LancamentoOutput & { dataDespesa: string };

export async function getLancamentos(): Promise<Lancamento[]> {
  const [receitas, despesas] = await Promise.all([
    request<ReceitaOutput[]>("/receita"),
    request<DespesaOutput[]>("/despesa"),
  ]);

  return [
    ...receitas.map(({ dataReceita, ...r }) => ({
      ...r,
      tipo: "RECEITA" as const,
      valor: Number(r.valor),
      data: dataReceita,
    })),
    ...despesas.map(({ dataDespesa, ...d }) => ({
      ...d,
      tipo: "DESPESA" as const,
      valor: Number(d.valor),
      data: dataDespesa,
    })),
  ];
}

export function excluirLancamento({
  tipo,
  id,
}: Pick<Lancamento, "tipo" | "id">) {
  const recurso = tipo === "RECEITA" ? "receita" : "despesa";
  return request(`/${recurso}/${id}`, { method: "DELETE" });
}

export function criarCategoria(input: { nome: string; tipo: TipoLancamento }) {
  return request("/categoria", { method: "POST", body: JSON.stringify(input) });
}

/* O backend copia todos os campos: mande nome e tipo sempre. */
export function editarCategoria(
  input: Pick<Categoria, "id" | "nome" | "tipo">,
) {
  return request<Categoria>("/categoria", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function excluirCategoria(id: number) {
  return request(`/categoria/${id}`, { method: "DELETE" });
}
