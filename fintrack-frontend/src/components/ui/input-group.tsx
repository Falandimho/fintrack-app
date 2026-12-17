import * as React from "react";

import { cn } from "@/lib/utils";

/* Input com prefixo/sufixo (ex.: "R$"). O foco do input destaca o grupo. */

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        "flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-input/30 shadow-xs transition-[color,box-shadow] has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50 has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/40",
        "[&>input]:h-full [&>input]:border-0 [&>input]:bg-transparent [&>input]:shadow-none [&>input]:focus-visible:ring-0",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupAddon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-addon"
      className={cn(
        "flex h-full shrink-0 items-center px-3 text-sm text-muted-foreground select-none first:pr-0 last:pl-0",
        className,
      )}
      {...props}
    />
  );
}

export { InputGroup, InputGroupAddon };
