import type { ReactNode } from "react";

import { Logo } from "@/components/Logo/Logo.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";

/* Moldura das telas de entrada e cadastro: marca + card centralizado. */
export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center justify-center gap-2.5">
          <Logo className="size-9" />
          <div className="grid leading-tight">
            <span className="font-display text-base font-bold">FinTrack</span>
            <span className="text-xs text-muted-foreground">
              Painel Pessoal
            </span>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
          <CardFooter className="justify-center text-sm text-muted-foreground">
            {footer}
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
