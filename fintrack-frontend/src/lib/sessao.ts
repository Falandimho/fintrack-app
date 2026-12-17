import type { Usuario } from "@/lib/api.ts";

/*
 * Sessão do usuário logado: token da API + dados básicos da conta.
 * Fica no localStorage para sobreviver a recarregar a página e é
 * sincronizada entre abas (sair numa aba sai em todas).
 */

export interface Sessao {
  token: string;
  /** ISO 8601 */
  expiraEm: string;
  usuario: Usuario;
}

const CHAVE = "fintrack.sessao";
/** recado para a tela de login depois de uma saída forçada (token vencido) */
const CHAVE_AVISO = "fintrack.aviso";

const ouvintes = new Set<() => void>();
let atual: Sessao | null = ler();
let timer: ReturnType<typeof setTimeout> | undefined;
agendarExpiracao();

function ler(): Sessao | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const sessao = JSON.parse(bruto) as Sessao;
    if (!sessao.token || !(Date.parse(sessao.expiraEm) > Date.now())) {
      localStorage.removeItem(CHAVE);
      return null;
    }
    return sessao;
  } catch {
    return null;
  }
}

function agendarExpiracao() {
  clearTimeout(timer);
  if (!atual) return;
  // setTimeout não aceita mais de ~24,8 dias; os tokens duram horas
  const falta = Math.min(Date.parse(atual.expiraEm) - Date.now(), 2 ** 31 - 1);
  timer = setTimeout(() => encerrarSessao("expirou"), Math.max(falta, 0));
}

function notificar() {
  agendarExpiracao();
  ouvintes.forEach((ouvinte) => ouvinte());
}

export function getSessao() {
  return atual;
}

export function iniciarSessao(sessao: Sessao) {
  atual = sessao;
  localStorage.setItem(CHAVE, JSON.stringify(sessao));
  sessionStorage.removeItem(CHAVE_AVISO);
  notificar();
}

/** Sai da conta. Com motivo "expirou", a tela de login explica por que voltou para ela. */
export function encerrarSessao(motivo?: "expirou") {
  if (!atual) return;
  atual = null;
  localStorage.removeItem(CHAVE);
  if (motivo) sessionStorage.setItem(CHAVE_AVISO, motivo);
  notificar();
}

/** A última saída foi forçada por token vencido? (a tela de login avisa) */
export function sessaoExpirou() {
  return sessionStorage.getItem(CHAVE_AVISO) === "expirou";
}

export function assinarSessao(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

// outra aba entrou ou saiu
window.addEventListener("storage", (event) => {
  if (event.key !== CHAVE) return;
  atual = ler();
  notificar();
});
