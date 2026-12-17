import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input.tsx";
import { InputGroup } from "@/components/ui/input-group.tsx";

/* Campo de senha com botão para mostrar/ocultar o que foi digitado. */
export function CampoSenha(props: Omit<ComponentProps<typeof Input>, "type">) {
  const [visivel, setVisivel] = useState(false);

  return (
    <InputGroup>
      <Input {...props} type={visivel ? "text" : "password"} />
      <button
        type="button"
        onClick={() => setVisivel((v) => !v)}
        aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
        aria-pressed={visivel}
        className="flex h-full shrink-0 items-center rounded-r-md px-3 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4"
      >
        {visivel ? <EyeOff /> : <Eye />}
      </button>
    </InputGroup>
  );
}
