import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  children?: ReactNode;
}

export function PageHeader({ title, description, icon: Icon, children }: PageHeaderProps) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center justify-between gap-4 border-b bg-card px-6">
      <div className="flex items-center gap-4">
        <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-foreground">
          <Icon className="size-5" />
        </div>
        <div className="flex flex-col gap-0.5">
          <h1 className="text-xl font-bold">{title}</h1>
          {description && (
            <p className="text-[13px] text-muted-foreground">{description}</p>
          )}
        </div>
      </div>

      {children && <div className="flex items-center gap-3">{children}</div>}
    </header>
  );
}
