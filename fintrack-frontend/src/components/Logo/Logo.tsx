import { cn } from "@/lib/utils.ts";

/** Ícone do FinTrack: o mesmo desenho de public/favicon.svg. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="64" height="64" rx="15" fill="#1447e6" />
      <g
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 45 L25 32 L34 39 L49 22" />
        <path d="M38 20 H51 V33" />
      </g>
    </svg>
  );
}
