import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

/**
 * Barra horizontal simple para desgloses tipo { perro: 2, gato: 1 }. No
 * renderiza nada si `data` está vacío (evita un gráfico en blanco).
 *
 * @param {object} props
 * @param {string} props.title
 * @param {Record<string, number>} [props.data={}] - Mapa clave -> cantidad (ej. `stats.petsBySpecies`).
 * @param {Record<string, string>} [props.labels={}] - Traduce cada clave a una etiqueta legible.
 */
export function BreakdownChart({ title, data = {}, labels = {} }) {
  const chartData = Object.entries(data).map(([key, value]) => ({
    name: labels[key] || key,
    value,
  }));

  if (chartData.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-medium text-slate-700">{title}</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 16 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis
            type="category"
            dataKey="name"
            width={90}
            tick={{ fontSize: 12, fill: '#64748b' }}
          />
          <Tooltip cursor={{ fill: '#eff6ff' }} />
          <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
