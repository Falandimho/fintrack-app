import { useState } from "react";
import { Link, useOutletContext } from "react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CircleAlert,
  CirclePlus,
  ReceiptText,
  RotateCcw,
  Wallet,
} from "lucide-react";

import type { LayoutContext } from "@/App.tsx";
import { CardsResumo } from "@/components/CardsResumo/CardsResumo.tsx";
import { ChartCard } from "@/components/ChartCard/ChartCard.tsx";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";
import { ChartContainer, ChartTooltipFrame } from "@/components/ui/chart.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";
import { useMediaQuery } from "@/hooks/use-media-query.ts";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.tsx";
import type { TipoLancamento } from "@/lib/api.ts";
import { formatBRL, formatBRLCompact, formatPercent } from "@/lib/format.ts";
import {
  descricaoJanela,
  despesasPorCategoria,
  doPeriodo,
  marcasDoEixo,
  porData,
  totais,
  type BaldeData,
  type FatiaCategoria,
  type Granularidade,
} from "@/lib/lancamentos.ts";

const COR_DESPESA = "var(--color-expense)";
const COR: Record<TipoLancamento, string> = {
  RECEITA: "var(--color-income)",
  DESPESA: COR_DESPESA,
};
const NOME: Record<TipoLancamento, { singular: string; plural: string }> = {
  RECEITA: { singular: "receita", plural: "receitas" },
  DESPESA: { singular: "despesa", plural: "despesas" },
};
const plural = (n: number, um: string, varios: string) =>
  `${n} ${n === 1 ? um : varios}`;

const GRANULARIDADES: {
  valor: Granularidade;
  rotulo: string;
  unidade: string;
}[] = [
  { valor: "dia", rotulo: "Dia", unidade: "dia" },
  { valor: "mes", rotulo: "Mês", unidade: "mês" },
  { valor: "ano", rotulo: "Ano", unidade: "ano" },
];
const unidadeDe = (g: Granularidade) =>
  GRANULARIDADES.find((x) => x.valor === g)!.unidade;

export function Inicio() {
  const { period, lancamentos } = useOutletContext<LayoutContext>();
  const { status, erro, recarregar } = lancamentos;

  const [granularidade, setGranularidade] = useState<Granularidade>("dia");

  const resumo = totais(doPeriodo(lancamentos.lancamentos, period));
  const receitas = porData(
    lancamentos.lancamentos,
    "RECEITA",
    granularidade,
    period,
  );
  const despesas = porData(
    lancamentos.lancamentos,
    "DESPESA",
    granularidade,
    period,
  );
  const janela = descricaoJanela(granularidade, period, despesas);
  const unidade = unidadeDe(granularidade);
  const categorias = despesasPorCategoria(lancamentos.lancamentos, period);
  const totalCategorias = new Set(
    doPeriodo(lancamentos.lancamentos, period)
      .filter((l) => l.tipo === "DESPESA")
      .map((l) => l.categoria),
  ).size;

  // Os dois gráficos no tempo ficam lado a lado: mesma escala, para que a
  // altura das colunas seja comparável de um para o outro.
  const marcas = marcasDoEixo(
    Math.max(...receitas.map((b) => b.total), ...despesas.map((b) => b.total)),
  );

  const carregando = status === "loading";
  const pronto = status === "ready";
  const titulo = (tipo: TipoLancamento) =>
    `${tipo === "RECEITA" ? "Receitas" : "Despesas"} por ${unidade}`;

  const vazio = (
    tipo: TipoLancamento,
    quando = `nos últimos ${period} dias`,
  ) => (
    <Empty>
      <EmptyMedia>
        {tipo === "RECEITA" ? <Wallet /> : <ReceiptText />}
      </EmptyMedia>
      <EmptyTitle>Sem {NOME[tipo].plural} no período</EmptyTitle>
      <EmptyDescription>
        Nenhuma {NOME[tipo].singular} {quando}.
      </EmptyDescription>
      <EmptyContent>
        <Button asChild size="sm" variant="outline">
          <Link to="/novo-lancamento">
            <CirclePlus />
            Registrar {NOME[tipo].singular}
          </Link>
        </Button>
      </EmptyContent>
    </Empty>
  );

  const graficoNoTempo = (tipo: TipoLancamento, baldes: BaldeData[]) => {
    const total = baldes.reduce((soma, b) => soma + b.total, 0);
    const media = total / Math.max(baldes.length, 1);
    return (
      <ChartCard
        title={titulo(tipo)}
        description={
          pronto && total > 0 && baldes.length > 1
            ? `${janela} · média de ${formatBRL(media)} por ${unidade}`
            : janela
        }
        loading={carregando}
        empty={
          pronto && total === 0
            ? vazio(
                tipo,
                granularidade === "ano"
                  ? "registrada"
                  : `nos ${janela.toLowerCase()}`,
              )
            : undefined
        }
        table={
          <TabelaPorData
            baldes={baldes}
            granularidade={granularidade}
            tipo={tipo}
          />
        }
      >
        <GraficoPorData
          baldes={baldes}
          granularidade={granularidade}
          tipo={tipo}
          marcas={marcas}
        />
      </ChartCard>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {status === "error" && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Não foi possível carregar os lançamentos</AlertTitle>
          <AlertDescription>
            <p>{erro}</p>
            <Button variant="outline" size="sm" onClick={recarregar}>
              <RotateCcw />
              Tentar novamente
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <CardsResumo {...resumo} status={status} period={period} />

      {status !== "error" && (
        <>
          <section
            className="flex flex-col gap-4"
            aria-label="Receitas e despesas no tempo"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold">
                Evolução no tempo
              </h2>
              <ToggleGroup
                type="single"
                value={granularidade}
                onValueChange={(v) => v && setGranularidade(v as Granularidade)}
                aria-label="Agrupar receitas e despesas por"
                className="h-9"
              >
                {GRANULARIDADES.map((g) => (
                  <ToggleGroupItem key={g.valor} value={g.valor}>
                    {g.rotulo}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {graficoNoTempo("RECEITA", receitas)}
              {graficoNoTempo("DESPESA", despesas)}
            </div>
          </section>

          <ChartCard
            title="Despesas por categoria"
            description={
              pronto && resumo.despesas > 0
                ? `${plural(totalCategorias, "categoria", "categorias")} · ${formatBRL(resumo.despesas)}`
                : `Últimos ${period} dias`
            }
            loading={carregando}
            empty={
              pronto && resumo.despesas === 0 ? vazio("DESPESA") : undefined
            }
            table={<TabelaPorCategoria fatias={categorias} />}
            heightClassName={alturaCategorias(categorias.length)}
          >
            <GraficoPorCategoria fatias={categorias} />
          </ChartCard>
        </>
      )}
    </div>
  );
}

/* Altura do gráfico de categorias acompanha o número de barras (até 7). */
function alturaCategorias(barras: number) {
  return barras <= 3 ? "h-40" : barras <= 5 ? "h-56" : "h-72";
}

/* ---------- Receitas e despesas por data: colunas no tempo ---------- */

function GraficoPorData({
  baldes,
  granularidade,
  tipo,
  marcas,
}: {
  baldes: BaldeData[];
  granularidade: Granularidade;
  tipo: TipoLancamento;
  /** marcas do eixo Y, compartilhadas entre os gráficos lado a lado */
  marcas: number[];
}) {
  return (
    <ChartContainer
      className="h-full"
      role="img"
      aria-label={`${NOME[tipo].plural} por ${unidadeDe(granularidade)}, em colunas`}
    >
      <BarChart
        data={baldes}
        margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
        barCategoryGap={granularidade === "dia" ? 2 : "20%"}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="rotulo"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={16}
          interval="preserveStartEnd"
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={72}
          ticks={marcas}
          domain={[0, marcas[marcas.length - 1]]}
          tickFormatter={(v: number) => formatBRLCompact(v)}
        />
        <Tooltip
          cursor
          isAnimationActive={false}
          content={({ active, payload }) => {
            const balde = payload?.[0]?.payload as BaldeData | undefined;
            if (!active || !balde) return null;
            return (
              <ChartTooltipFrame
                title={balde.rotuloCompleto}
                value={formatBRL(balde.total)}
                detail={plural(
                  balde.quantidade,
                  NOME[tipo].singular,
                  NOME[tipo].plural,
                )}
                color={COR[tipo]}
              />
            );
          }}
        />
        <Bar
          dataKey="total"
          fill={COR[tipo]}
          radius={[4, 4, 0, 0]}
          maxBarSize={24}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  );
}

function TabelaPorData({
  baldes,
  granularidade,
  tipo,
}: {
  baldes: BaldeData[];
  granularidade: Granularidade;
  tipo: TipoLancamento;
}) {
  return (
    <Table>
      <TableHeader className="sticky top-0 bg-card">
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-4">
            {GRANULARIDADES.find((g) => g.valor === granularidade)!.rotulo}
          </TableHead>
          <TableHead className="text-right">
            {tipo === "RECEITA" ? "Receitas" : "Despesas"}
          </TableHead>
          <TableHead className="pr-4 text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...baldes].reverse().map((b) => (
          <TableRow key={b.chave}>
            <TableCell className="pl-4 whitespace-normal tabular-nums">
              {b.rotuloCompleto}
            </TableCell>
            <TableCell className="text-right text-muted-foreground tabular-nums">
              {b.quantidade}
            </TableCell>
            <TableCell className="pr-4 text-right font-medium tabular-nums">
              {formatBRL(b.total)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ---------- Despesas por categoria: barras ranqueadas ---------- */

function GraficoPorCategoria({ fatias }: { fatias: FatiaCategoria[] }) {
  // no celular, rótulos mais curtos deixam espaço para as barras
  const largo = useMediaQuery("(min-width: 40rem)");
  return (
    <ChartContainer
      className="h-full"
      role="img"
      aria-label="Despesas por categoria, em barras da maior para a menor"
    >
      <BarChart
        data={fatias}
        layout="vertical"
        margin={{ top: 0, right: largo ? 88 : 80, bottom: 0, left: 0 }}
        barCategoryGap={8}
      >
        <XAxis type="number" hide domain={[0, "dataMax"]} />
        <YAxis
          type="category"
          dataKey="categoria"
          tickLine={false}
          axisLine={false}
          width={largo ? 136 : 92}
          tick={<RotuloCategoria maximo={largo ? 20 : 12} />}
        />
        <Tooltip
          cursor
          isAnimationActive={false}
          content={({ active, payload }) => {
            const fatia = payload?.[0]?.payload as FatiaCategoria | undefined;
            if (!active || !fatia) return null;
            return (
              <ChartTooltipFrame
                title={fatia.categoria}
                value={formatBRL(fatia.total)}
                detail={`${formatPercent(fatia.parcela)} das despesas · ${plural(fatia.quantidade, "lançamento", "lançamentos")}`}
                color={COR_DESPESA}
              />
            );
          }}
        />
        <Bar
          dataKey="total"
          fill={COR_DESPESA}
          radius={[0, 4, 4, 0]}
          maxBarSize={24}
          isAnimationActive={false}
        >
          <LabelList
            dataKey="total"
            position="right"
            offset={8}
            fill="var(--color-foreground)"
            className="tabular-nums"
            formatter={(v) => formatBRL(Number(v))}
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

/* Nome da categoria numa linha só, encurtado com reticências (o tooltip e a tabela têm o nome inteiro). */
function RotuloCategoria({
  x,
  y,
  payload,
  maximo,
}: {
  x?: number;
  y?: number;
  payload?: { value: string };
  /** caracteres antes de encurtar */
  maximo: number;
}) {
  const nome = payload?.value ?? "";
  const curto = nome.length > maximo ? `${nome.slice(0, maximo - 1)}…` : nome;
  return (
    <text
      x={x}
      y={y}
      dx={-8}
      dy={4}
      textAnchor="end"
      className="fill-muted-foreground text-xs"
    >
      <title>{nome}</title>
      {curto}
    </text>
  );
}

function TabelaPorCategoria({ fatias }: { fatias: FatiaCategoria[] }) {
  return (
    <Table>
      <TableHeader className="sticky top-0 bg-card">
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-4">Categoria</TableHead>
          <TableHead className="text-right">Parcela</TableHead>
          <TableHead className="pr-4 text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {fatias.map((f) => (
          <TableRow key={f.categoria}>
            <TableCell className="pl-4">{f.categoria}</TableCell>
            <TableCell className="text-right text-muted-foreground tabular-nums">
              {formatPercent(f.parcela)}
            </TableCell>
            <TableCell className="pr-4 text-right font-medium tabular-nums">
              {formatBRL(f.total)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
