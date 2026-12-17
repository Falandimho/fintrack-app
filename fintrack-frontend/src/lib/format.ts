const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatBRL = (value: number) => brl.format(value);

const decimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Máscara de moeda: "123456" (dígitos digitados) -> 123456 centavos. */
export const centsFromInput = (raw: string) =>
  Number(raw.replace(/\D/g, "").slice(0, 13) || 0);

/** 123456 centavos -> "1.234,56" (vazio quando zero). */
export const formatCents = (cents: number) =>
  cents ? decimal.format(cents / 100) : "";

/** Data local de hoje em yyyy-mm-dd (sem o desvio de fuso do toISOString). */
export const todayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

/** "2026-12-16" -> "16/12/2026" (sem passar por Date, para não deslocar o fuso). */
export const formatDateBR = (iso: string) => iso.split("-").reverse().join("/");

/** yyyy-mm-dd de N dias atrás (inclui hoje: 7 dias = hoje e os 6 anteriores). */
export const daysAgoISO = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - (days - 1));
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

const brlCompact = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 12500 -> "R$ 12,5 mil" (para eixos). */
export const formatBRLCompact = (value: number) => brlCompact.format(value);

const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
});

/** 0.256 -> "25,6%" */
export const formatPercent = (fraction: number) => percent.format(fraction);
