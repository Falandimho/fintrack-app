import type { Lancamento, TipoLancamento } from "@/lib/api.ts";
import { daysAgoISO } from "@/lib/format.ts";

/** Lançamentos dos últimos `dias` dias (hoje incluso; datas futuras também). */
export const doPeriodo = (lancamentos: Lancamento[], dias: number) => {
  const inicio = daysAgoISO(dias);
  return lancamentos.filter((l) => l.data >= inicio);
};

export function totais(lancamentos: Lancamento[]) {
  let receitas = 0;
  let despesas = 0;
  for (const l of lancamentos) {
    if (l.tipo === "RECEITA") receitas += l.valor;
    else despesas += l.valor;
  }
  // arredonda em centavos para não acumular erro de ponto flutuante
  const centavos = (n: number) => Math.round(n * 100) / 100;
  return {
    receitas: centavos(receitas),
    despesas: centavos(despesas),
    saldo: centavos(receitas - despesas),
  };
}

/* ---------- Agregações para os gráficos ---------- */

const DIA_MS = 86_400_000;
const isoParaMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const msParaIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const diaMes = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export type Granularidade = "dia" | "mes" | "ano";

export interface BaldeData {
  /** chave do balde: "2026-12-16", "2026-12" ou "2026" */
  chave: string;
  /** rótulo curto do eixo: "16/12", "dez/26" ou "2026" */
  rotulo: string;
  /** rótulo do tooltip/tabela: "16/12/2026", "dezembro de 2026" ou "2026" */
  rotuloCompleto: string;
  total: number;
  quantidade: number;
}

const MESES = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];
const MESES_LONGOS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** Sequência de baldes vazios, do mais antigo ao mais recente, e a janela que cobrem. */
function baldesVazios(
  lancamentos: Lancamento[],
  granularidade: Granularidade,
  dias: number,
): {
  baldes: BaldeData[];
  chaveDe: (iso: string) => string;
  dentro: (l: Lancamento) => boolean;
} {
  const hoje = daysAgoISO(1);
  const vazio = (
    chave: string,
    rotulo: string,
    rotuloCompleto: string,
  ): BaldeData => ({
    chave,
    rotulo,
    rotuloCompleto,
    total: 0,
    quantidade: 0,
  });

  if (granularidade === "dia") {
    // período do cabeçalho; estende até a última data futura lançada, se houver
    const doPeriodoTodos = doPeriodo(lancamentos, dias);
    const inicio = isoParaMs(daysAgoISO(dias));
    const fim = Math.max(
      isoParaMs(hoje),
      ...doPeriodoTodos.map((l) => isoParaMs(l.data)),
    );
    const baldes = Array.from(
      { length: Math.round((fim - inicio) / DIA_MS) + 1 },
      (_, i) => {
        const iso = msParaIso(inicio + i * DIA_MS);
        return vazio(iso, diaMes(iso), `${diaMes(iso)}/${iso.slice(0, 4)}`);
      },
    );
    const primeira = baldes[0].chave;
    return { baldes, chaveDe: (iso) => iso, dentro: (l) => l.data >= primeira };
  }

  if (granularidade === "mes") {
    // últimos 12 meses, incluindo o atual (e meses futuros já lançados)
    const [anoHoje, mesHoje] = hoje.split("-").map(Number);
    const ultimoMes = lancamentos.reduce(
      (max, l) => (l.data.slice(0, 7) > max ? l.data.slice(0, 7) : max),
      hoje.slice(0, 7),
    );
    const [anoFim, mesFim] = ultimoMes.split("-").map(Number);
    const indiceInicio = anoHoje * 12 + (mesHoje - 1) - 11;
    const indiceFim = anoFim * 12 + (mesFim - 1);
    const baldes = Array.from(
      { length: indiceFim - indiceInicio + 1 },
      (_, i) => {
        const indice = indiceInicio + i;
        const ano = Math.floor(indice / 12);
        const mes = indice % 12;
        const chave = `${ano}-${String(mes + 1).padStart(2, "0")}`;
        return vazio(
          chave,
          `${MESES[mes]}/${String(ano).slice(2)}`,
          `${MESES_LONGOS[mes]} de ${ano}`,
        );
      },
    );
    const primeira = baldes[0].chave;
    return {
      baldes,
      chaveDe: (iso) => iso.slice(0, 7),
      dentro: (l) => l.data.slice(0, 7) >= primeira,
    };
  }

  // ano: do primeiro ano com lançamentos até o atual (ou o último lançado)
  const anos = lancamentos.map((l) => Number(l.data.slice(0, 4)));
  const anoAtual = Number(hoje.slice(0, 4));
  const primeiroAno = Math.min(anoAtual, ...anos);
  const ultimoAno = Math.max(anoAtual, ...anos);
  const baldes = Array.from({ length: ultimoAno - primeiroAno + 1 }, (_, i) => {
    const ano = String(primeiroAno + i);
    return vazio(ano, ano, ano);
  });
  return { baldes, chaveDe: (iso) => iso.slice(0, 4), dentro: () => true };
}

/**
 * Lançamentos de um tipo somados por dia, mês ou ano. A janela vem da
 * granularidade (dia: período do cabeçalho; mês: últimos 12; ano: todos) e é
 * calculada com todos os lançamentos, para receitas e despesas terem o mesmo
 * eixo do tempo. Baldes sem lançamento entram com zero (eixo contínuo).
 */
export function porData(
  lancamentos: Lancamento[],
  tipo: TipoLancamento,
  granularidade: Granularidade,
  dias: number,
): BaldeData[] {
  const { baldes, chaveDe, dentro } = baldesVazios(
    lancamentos,
    granularidade,
    dias,
  );
  const indice = new Map(baldes.map((b, i) => [b.chave, i]));

  for (const l of lancamentos) {
    if (l.tipo !== tipo || !dentro(l)) continue;
    const i = indice.get(chaveDe(l.data));
    if (i === undefined) continue;
    baldes[i].total += l.valor;
    baldes[i].quantidade += 1;
  }
  for (const b of baldes) b.total = Math.round(b.total * 100) / 100;
  return baldes;
}

/** Texto da janela coberta pelos baldes: "Últimos 30 dias", "Últimos 12 meses", "2024 a 2026". */
export function descricaoJanela(
  granularidade: Granularidade,
  dias: number,
  baldes: BaldeData[],
) {
  if (granularidade === "dia") return `Últimos ${dias} dias`;
  if (granularidade === "mes") return "Últimos 12 meses";
  const primeiro = baldes[0]?.chave;
  const ultimo = baldes[baldes.length - 1]?.chave;
  return primeiro === ultimo ? `Ano de ${primeiro}` : `${primeiro} a ${ultimo}`;
}

export interface FatiaCategoria {
  categoria: string;
  total: number;
  quantidade: number;
  /** fração do total de despesas (0–1) */
  parcela: number;
}

/**
 * Despesas do período por categoria, da maior para a menor. Acima de
 * `maximo` categorias, a cauda vira "Outras" (sempre por último).
 */
export function despesasPorCategoria(
  lancamentos: Lancamento[],
  dias: number,
  maximo = 7,
): FatiaCategoria[] {
  const somas = new Map<string, { total: number; quantidade: number }>();
  for (const l of doPeriodo(lancamentos, dias)) {
    if (l.tipo !== "DESPESA") continue;
    const atual = somas.get(l.categoria) ?? { total: 0, quantidade: 0 };
    somas.set(l.categoria, {
      total: atual.total + l.valor,
      quantidade: atual.quantidade + 1,
    });
  }

  const totalGeral = [...somas.values()].reduce((s, v) => s + v.total, 0);
  const fatias = [...somas.entries()]
    .map(([categoria, v]) => ({
      categoria,
      total: Math.round(v.total * 100) / 100,
      quantidade: v.quantidade,
      parcela: totalGeral ? v.total / totalGeral : 0,
    }))
    .sort(
      (a, b) =>
        b.total - a.total || a.categoria.localeCompare(b.categoria, "pt-BR"),
    );

  if (fatias.length <= maximo) return fatias;

  const visiveis = fatias.slice(0, maximo - 1);
  const cauda = fatias.slice(maximo - 1);
  const totalCauda = cauda.reduce((s, f) => s + f.total, 0);
  return [
    ...visiveis,
    {
      categoria: `Outras (${cauda.length})`,
      total: Math.round(totalCauda * 100) / 100,
      quantidade: cauda.reduce((s, f) => s + f.quantidade, 0),
      parcela: totalGeral ? totalCauda / totalGeral : 0,
    },
  ];
}

/** Marcas "redondas" para um eixo de 0 até `max` (passos de 1, 2, 2,5 ou 5 × 10ⁿ). */
export function marcasDoEixo(max: number, alvo = 4): number[] {
  if (max <= 0) return [0, 1];
  const bruto = max / alvo;
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const passo =
    [1, 2, 2.5, 5, 10].map((m) => m * potencia).find((p) => p >= bruto) ??
    10 * potencia;
  const quantidade = Math.ceil(max / passo);
  return Array.from({ length: quantidade + 1 }, (_, i) => i * passo);
}
