import { useState, type ReactNode } from "react";
import { useOutletContext } from "react-router";
import { CircleAlert, RotateCcw, TriangleAlert } from "lucide-react";

import type { LayoutContext } from "@/App.tsx";
import { centsFromInput, formatBRL, formatCents, formatPercent } from "@/lib/format.ts";
import { totais } from "@/lib/lancamentos.ts";
import { cn } from "@/lib/utils.ts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

/**
 * Simula um gasto sobre o saldo atual, sem registrar nada: o saldo é o mesmo
 * do servidor (todas as receitas menos todas as despesas).
 */
export function Simulador() {
  const { lancamentos } = useOutletContext<LayoutContext>();
  const [gastoCents, setGastoCents] = useState(0);

  const carregando = lancamentos.status === "loading";
  // tudo em centavos para a conta não acumular erro de ponto flutuante
  const saldoCents = Math.round(totais(lancamentos.lancamentos).saldo * 100);
  const restanteCents = saldoCents - gastoCents;
  const simulando = gastoCents > 0;
  const negativo = restanteCents < 0;
  // parcela do saldo que o gasto consome (só faz sentido com saldo positivo)
  const parcela = saldoCents > 0 ? gastoCents / saldoCents : null;

  if (lancamentos.status === "error") {
    return (
      <Alert variant="destructive" className="max-w-3xl">
        <CircleAlert />
        <AlertTitle>Não foi possível carregar o seu saldo</AlertTitle>
        <AlertDescription>
          <p>{lancamentos.erro}</p>
          <Button variant="outline" size="sm" onClick={lancamentos.recarregar}>
            <RotateCcw />
            Tentar novamente
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Quanto você quer gastar?</CardTitle>
          <CardDescription>
            Nada é registrado: é só uma simulação sobre o seu saldo atual.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Field>
            <FieldLabel htmlFor="gasto">Valor do gasto</FieldLabel>
            <InputGroup>
              <InputGroupAddon>R$</InputGroupAddon>
              <Input
                id="gasto"
                inputMode="numeric"
                placeholder="0,00"
                autoFocus
                className="tabular-nums"
                value={formatCents(gastoCents)}
                onChange={(e) => setGastoCents(centsFromInput(e.target.value))}
              />
            </InputGroup>
            <FieldDescription>
              Digite apenas os números; os centavos entram automaticamente.
            </FieldDescription>
          </Field>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button
            variant="outline"
            onClick={() => setGastoCents(0)}
            disabled={!simulando}
          >
            Limpar
          </Button>
        </CardFooter>
      </Card>

      <Card aria-live="polite">
        <CardHeader>
          <CardTitle>Resultado</CardTitle>
          <CardDescription>
            Como ficaria o seu saldo depois desse gasto.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <dl className="grid gap-3 text-sm">
            <Linha rotulo="Saldo atual" carregando={carregando}>
              <span className={cn(saldoCents < 0 && "text-expense")}>
                {formatBRL(saldoCents / 100)}
              </span>
            </Linha>
            <Linha rotulo="Gasto simulado" carregando={carregando}>
              <span className={cn(simulando && "text-expense")}>
                {simulando ? "− " : ""}
                {formatBRL(gastoCents / 100)}
              </span>
            </Linha>
          </dl>

          <Separator />

          <div className="grid gap-1">
            <span className="text-sm text-muted-foreground">
              Saldo após o gasto
            </span>
            {carregando ? (
              <Skeleton className="h-9 w-48" />
            ) : (
              <span
                className={cn(
                  "font-display text-3xl font-bold tabular-nums",
                  negativo ? "text-expense" : "text-income",
                )}
              >
                {formatBRL(restanteCents / 100)}
              </span>
            )}
          </div>

          {!carregando && simulando && parcela !== null && (
            <div className="grid gap-1.5">
              <div
                role="meter"
                aria-label="Parte do saldo usada pelo gasto"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(Math.min(parcela, 1) * 100)}
                className="h-2 overflow-hidden rounded-full bg-income/15"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width]",
                    negativo ? "bg-expense" : "bg-income",
                  )}
                  style={{ width: `${Math.min(parcela, 1) * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {negativo
                  ? "O gasto é maior que todo o seu saldo."
                  : `O gasto usaria ${formatPercent(parcela)} do seu saldo.`}
              </span>
            </div>
          )}

          {!carregando && simulando && negativo && (
            <Alert variant="destructive">
              <TriangleAlert />
              <AlertTitle>Saldo insuficiente</AlertTitle>
              <AlertDescription>
                {saldoCents > 0
                  ? `Faltariam ${formatBRL(-restanteCents / 100)} para cobrir esse gasto.`
                  : `Seu saldo já não cobre gastos; ficaria em ${formatBRL(restanteCents / 100)}.`}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Linha({
  rotulo,
  carregando,
  children,
}: {
  rotulo: string;
  carregando: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className="font-medium tabular-nums">
        {carregando ? <Skeleton className="h-5 w-28" /> : children}
      </dd>
    </div>
  );
}
