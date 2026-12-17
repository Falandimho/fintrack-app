import { useState } from "react";
import { Link, useOutletContext } from "react-router";
import {
  CircleAlert,
  CirclePlus,
  ListChecks,
  LoaderCircle,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
} from "lucide-react";

import type { LayoutContext } from "@/App.tsx";
import { chaveLancamento } from "@/hooks/use-lancamentos.ts";
import {
  ApiError,
  excluirLancamento,
  type Lancamento,
  type TipoLancamento,
} from "@/lib/api.ts";
import { formatBRL, formatDateBR } from "@/lib/format.ts";
import { doPeriodo as filtrarPeriodo, totais } from "@/lib/lancamentos.ts";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { Input } from "@/components/ui/input.tsx";
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";

type FiltroTipo = "TODOS" | TipoLancamento;

const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function Lancamentos() {
  const { period, lancamentos: dados } = useOutletContext<LayoutContext>();
  const { lancamentos, status, erro, recarregar, remover } = dados;

  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<FiltroTipo>("TODOS");

  const [paraExcluir, setParaExcluir] = useState<Lancamento | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");

  const termo = normalizar(busca.trim());
  const doPeriodo = filtrarPeriodo(lancamentos, period);
  const visiveis = doPeriodo.filter(
    (l) =>
      (tipo === "TODOS" || l.tipo === tipo) &&
      (!termo ||
        normalizar(`${l.titulo} ${l.categoria} ${l.descricao ?? ""}`).includes(termo)),
  );

  const {
    receitas: totalReceitas,
    despesas: totalDespesas,
    saldo,
  } = totais(visiveis);

  const filtrando = tipo !== "TODOS" || termo !== "";
  const limparFiltros = () => {
    setBusca("");
    setTipo("TODOS");
  };

  const confirmarExclusao = async () => {
    if (!paraExcluir) return;
    setExcluindo(true);
    setErroExclusao("");
    try {
      await excluirLancamento(paraExcluir);
      remover(paraExcluir);
      setParaExcluir(null);
    } catch (error) {
      setErroExclusao(error instanceof ApiError ? error.message : "Erro inesperado.");
    } finally {
      setExcluindo(false);
    }
  };

  const totaisRodape = (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-normal text-muted-foreground">
      <span>
        Receitas{" "}
        <span className="font-medium text-income tabular-nums">
          {formatBRL(totalReceitas)}
        </span>
      </span>
      <span>
        Despesas{" "}
        <span className="font-medium text-expense tabular-nums">
          {formatBRL(totalDespesas)}
        </span>
      </span>
    </div>
  );
  const saldoRodape = (
    <TableCell
      className={cn(
        "pr-3 text-right tabular-nums sm:pr-2",
        saldo < 0 ? "text-expense" : "text-income",
      )}
    >
      {formatBRL(saldo)}
    </TableCell>
  );

  const botaoExcluir = (l: Lancamento) => (
    <Button
      variant="ghost"
      size="icon-sm"
      className="text-muted-foreground hover:text-destructive"
      aria-label={`Excluir ${l.titulo}`}
      onClick={() => {
        setErroExclusao("");
        setParaExcluir(l);
      }}
    >
      <Trash2 />
    </Button>
  );

  const descricao =
    status === "ready"
      ? `${doPeriodo.length} ${doPeriodo.length === 1 ? "lançamento" : "lançamentos"} nos últimos ${period} dias`
      : `Últimos ${period} dias`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Todos os lançamentos</CardTitle>
        <CardDescription>{descricao}</CardDescription>
        <CardAction>
          <Button asChild size="sm">
            <Link to="/novo-lancamento" aria-label="Novo lançamento">
              <CirclePlus />
              <span className="hidden sm:inline">Novo lançamento</span>
            </Link>
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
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

        {status === "loading" && <TabelaCarregando />}

        {status === "ready" && doPeriodo.length === 0 && (
          <Empty className="min-h-80">
            <EmptyMedia>
              <ListChecks />
            </EmptyMedia>
            <EmptyTitle>Nenhum lançamento</EmptyTitle>
            <EmptyDescription>
              Sem receitas ou despesas nos últimos {period} dias.
            </EmptyDescription>
            <EmptyContent>
              <Button asChild size="sm" variant="outline">
                <Link to="/novo-lancamento">
                  <CirclePlus />
                  Registrar lançamento
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {status === "ready" && doPeriodo.length > 0 && (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <InputGroup className="sm:max-w-xs">
                <InputGroupAddon>
                  <Search className="size-4" />
                </InputGroupAddon>
                <Input
                  type="search"
                  placeholder="Buscar por título, categoria…"
                  aria-label="Buscar lançamentos"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </InputGroup>

              <ToggleGroup
                type="single"
                value={tipo}
                onValueChange={(valor) => valor && setTipo(valor as FiltroTipo)}
                aria-label="Filtrar por tipo"
              >
                <ToggleGroupItem value="TODOS">Todos</ToggleGroupItem>
                <ToggleGroupItem value="RECEITA" variant="income">
                  Receitas
                </ToggleGroupItem>
                <ToggleGroupItem value="DESPESA" variant="expense">
                  Despesas
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            {visiveis.length === 0 ? (
              <Empty className="min-h-60">
                <EmptyMedia>
                  <SearchX />
                </EmptyMedia>
                <EmptyTitle>Nada encontrado</EmptyTitle>
                <EmptyDescription>
                  Nenhum lançamento corresponde aos filtros.
                </EmptyDescription>
                {filtrando && (
                  <EmptyContent>
                    <Button size="sm" variant="outline" onClick={limparFiltros}>
                      Limpar filtros
                    </Button>
                  </EmptyContent>
                )}
              </Empty>
            ) : (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      {/* no celular, data e categoria vão para baixo do título */}
                      <TableHead className="hidden w-28 pl-4 sm:table-cell">Data</TableHead>
                      <TableHead className="pl-3 sm:pl-2">Título</TableHead>
                      <TableHead className="hidden sm:table-cell">Categoria</TableHead>
                      <TableHead className="pr-3 text-right sm:pr-2">Valor</TableHead>
                      <TableHead className="hidden w-12 pr-4 sm:table-cell">
                        <span className="sr-only">Ações</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visiveis.map((l) => (
                      <TableRow key={chaveLancamento(l)}>
                        <TableCell className="hidden pl-4 text-muted-foreground tabular-nums sm:table-cell">
                          {formatDateBR(l.data)}
                        </TableCell>
                        <TableCell className="max-w-80 pl-3 whitespace-normal sm:pl-2">
                          <div className="font-medium break-words">{l.titulo}</div>
                          {l.descricao && (
                            <div className="line-clamp-2 text-xs break-words text-muted-foreground sm:line-clamp-none sm:truncate">
                              {l.descricao}
                            </div>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 sm:hidden">
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {formatDateBR(l.data)}
                            </span>
                            <Badge
                              variant={l.tipo === "RECEITA" ? "income" : "expense"}
                              className="max-w-full whitespace-normal break-words"
                            >
                              {l.categoria}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant={l.tipo === "RECEITA" ? "income" : "expense"}>
                            {l.categoria}
                          </Badge>
                        </TableCell>
                        <TableCell
                          className={cn(
                            "pr-3 text-right align-top font-medium tabular-nums sm:pr-2 sm:align-middle",
                            l.tipo === "RECEITA" ? "text-income" : "text-expense",
                          )}
                        >
                          {l.tipo === "RECEITA" ? "+ " : "− "}
                          {formatBRL(l.valor)}
                          {/* no celular o botão fica sob o valor, sem coluna própria */}
                          <div className="-mr-1.5 mt-1 flex justify-end sm:hidden">
                            {botaoExcluir(l)}
                          </div>
                        </TableCell>
                        <TableCell className="hidden pr-4 sm:table-cell">
                          {botaoExcluir(l)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    {/* uma linha por largura: o número de colunas muda no celular */}
                    <TableRow className="hidden hover:bg-transparent sm:table-row">
                      <TableCell colSpan={3} className="pl-4">
                        {totaisRodape}
                      </TableCell>
                      {saldoRodape}
                      <TableCell className="pr-4" />
                    </TableRow>
                    <TableRow className="hover:bg-transparent sm:hidden">
                      <TableCell className="pl-3 whitespace-normal">{totaisRodape}</TableCell>
                      {saldoRodape}
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
            )}
          </>
        )}
      </CardContent>

      <AlertDialog
        open={paraExcluir !== null}
        onOpenChange={(aberto) => !aberto && !excluindo && setParaExcluir(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Excluir {paraExcluir?.tipo === "RECEITA" ? "receita" : "despesa"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              "{paraExcluir?.titulo}" de {paraExcluir && formatBRL(paraExcluir.valor)} será
              removida e o saldo, ajustado. Não é possível desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {erroExclusao && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>{erroExclusao}</AlertTitle>
            </Alert>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={excluindo}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={excluindo}
              onClick={(e) => {
                e.preventDefault(); // mantém aberto até a API responder
                void confirmarExclusao();
              }}
            >
              {excluindo && <LoaderCircle className="animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

function TabelaCarregando() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Carregando lançamentos">
      <div className="flex justify-between gap-3">
        <Skeleton className="h-9 w-full max-w-xs" />
        <Skeleton className="hidden h-9 w-64 sm:block" />
      </div>
      <div className="flex flex-col gap-1 rounded-lg border p-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
