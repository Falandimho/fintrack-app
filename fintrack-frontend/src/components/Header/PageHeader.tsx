import type { ReactNode } from "react";
import { Menu, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  /** abre o menu lateral em telas pequenas (botão some quando a sidebar é fixa) */
  onMenuClick?: () => void;
  children?: ReactNode;
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  onMenuClick,
  children,
}: PageHeaderProps) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center justify-between gap-3 border-b bg-card px-4 sm:gap-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        {onMenuClick && (
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2 size-10 shrink-0 md:hidden"
            onClick={onMenuClick}
            aria-label="Abrir menu"
          >
            <Menu className="size-5" />
          </Button>
        )}
        <div className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground sm:flex">
          <Icon className="size-5" />
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="truncate text-base font-bold min-[360px]:text-lg sm:text-xl">{title}</h1>
          {description && (
            <p className="hidden truncate text-[13px] text-muted-foreground sm:block">
              {description}
            </p>
          )}
        </div>
      </div>

      {children && (
        <div className="flex shrink-0 items-center gap-3">{children}</div>
      )}
    </header>
  );
}
