/**
 * Tarjeta de métrica individual del dashboard (ícono + número + etiqueta).
 *
 * @param {object} props
 * @param {string} props.label
 * @param {number | string} props.value
 * @param {import('react').ComponentType} props.icon - Componente de ícono (ej. de `@heroicons/react`).
 */
export function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50">
        <Icon className="h-6 w-6 text-brand-600" aria-hidden="true" />
      </div>
      <div>
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}
