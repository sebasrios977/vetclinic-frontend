/**
 * Bloque con animación de pulso, para estados de carga. El tamaño se
 * controla 100% vía `className` (ej. `h-24 w-full`).
 */
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />;
}
