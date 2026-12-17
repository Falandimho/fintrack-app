// Chamadas para /api passam pelo proxy (Vite em dev, nginx em produção).
export const API_URL: string = import.meta.env.VITE_API_URL ?? "/api";
