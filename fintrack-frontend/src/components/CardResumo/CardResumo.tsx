import type { LucideIcon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { formatBRL } from "@/lib/format.ts";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

const iconBoxVariants = cva(
  "flex size-12 items-center justify-center rounded-xl [&_svg]:size-5",
  {
    variants: {
      variant: {
        income: "bg-income/12 text-income",
        expense: "bg-expense/12 text-expense",
      },
    },
  },
);

export type CardVariant = NonNullable<
  VariantProps<typeof iconBoxVariants>["variant"]
>;

interface CardResumoProps {
  title: string;
  /** null = indisponível (erro ao carregar). */
  value: number | null;
  icon: LucideIcon;
  variant: CardVariant;
  loading?: boolean;
  hint?: string;
}

export function CardResumo({
  title,
  value,
  icon: Icon,
  variant,
  loading = false,
  hint,
}: CardResumoProps) {
  return (
    <Card className="@container/card">
      <CardHeader className="items-center has-data-[slot=card-action]:grid-cols-1 @[16rem]/card:has-data-[slot=card-action]:grid-cols-[1fr_auto]">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="font-display text-2xl font-bold whitespace-nowrap">
          {loading ? (
            <Skeleton className="h-7 w-36" />
          ) : value === null ? (
            <span className="text-muted-foreground">—</span>
          ) : (
            formatBRL(value)
          )}
        </CardTitle>
        {hint && (
          <CardDescription className="text-xs">{hint}</CardDescription>
        )}
        {/* o ícone só aparece quando o card tem largura para ele e o valor */}
        <CardAction className="row-span-3 hidden self-center @[16rem]/card:block">
          <div className={iconBoxVariants({ variant })}>
            <Icon />
          </div>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
