import * as React from "react";
import { ResponsiveContainer } from "recharts";

import { cn } from "@/lib/utils";

/*
 * Base dos gráficos (Recharts) no padrão do shadcn/ui: o container aplica as
 * cores de texto, grade e cursor do tema; o tooltip segue a hierarquia
 * "valor primeiro, rótulo depois".
 */

function ChartContainer({
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  children: React.ComponentProps<typeof ResponsiveContainer>["children"];
}) {
  return (
    <div
      data-slot="chart"
      className={cn(
        "flex w-full justify-center text-xs",
        "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground",
        "[&_.recharts-cartesian-grid_line]:stroke-border",
        "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted/40",
        "[&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
        className,
      )}
      {...props}
    >
      <ResponsiveContainer>{children}</ResponsiveContainer>
    </div>
  );
}

function ChartTooltipFrame({
  title,
  value,
  detail,
  color,
}: {
  title: React.ReactNode;
  value: React.ReactNode;
  detail?: React.ReactNode;
  /** Cor da série: vira o traço-chave ao lado do valor. */
  color?: string;
}) {
  return (
    <div className="grid min-w-36 gap-1 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-xl">
      <div className="text-muted-foreground">{title}</div>
      <div className="flex items-center gap-2">
        {color && (
          <span
            aria-hidden
            className="h-0.5 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
        )}
        <span className="text-sm font-semibold tabular-nums">{value}</span>
      </div>
      {detail && <div className="text-muted-foreground">{detail}</div>}
    </div>
  );
}

export { ChartContainer, ChartTooltipFrame };
