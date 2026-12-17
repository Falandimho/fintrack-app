import { useState, type ReactNode } from "react";
import { ChartColumnBig, Table2 } from "lucide-react";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description?: ReactNode;
  loading?: boolean;
  /** Conteúdo no lugar do gráfico quando não há dados (ex.: <Empty />). */
  empty?: ReactNode;
  /** Mesmos dados do gráfico em tabela — alternativa acessível ao hover. */
  table: ReactNode;
  /** Altura da área do gráfico (classe Tailwind). */
  heightClassName?: string;
  className?: string;
  children: ReactNode;
}

/* Card de gráfico com alternância Gráfico/Tabela. */
export function ChartCard({
  title,
  description,
  loading = false,
  empty,
  table,
  heightClassName = "h-72",
  className,
  children,
}: ChartCardProps) {
  const [visao, setVisao] = useState<"grafico" | "tabela">("grafico");
  const mostrarAlternancia = !loading && !empty;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {mostrarAlternancia && (
          <CardAction>
            <ToggleGroup
              type="single"
              value={visao}
              onValueChange={(v) => v && setVisao(v as typeof visao)}
              aria-label={`Visualização de ${title}`}
              className="h-8"
            >
              <ToggleGroupItem value="grafico" aria-label="Ver gráfico" className="px-2">
                <ChartColumnBig />
              </ToggleGroupItem>
              <ToggleGroupItem value="tabela" aria-label="Ver tabela" className="px-2">
                <Table2 />
              </ToggleGroupItem>
            </ToggleGroup>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex-1">
        {loading ? (
          <Skeleton className={cn("w-full", heightClassName)} />
        ) : empty ? (
          <div className={cn("flex", heightClassName)}>{empty}</div>
        ) : visao === "grafico" ? (
          <div className={heightClassName}>{children}</div>
        ) : (
          <div className={cn("overflow-auto rounded-lg border", heightClassName)}>{table}</div>
        )}
      </CardContent>
    </Card>
  );
}
