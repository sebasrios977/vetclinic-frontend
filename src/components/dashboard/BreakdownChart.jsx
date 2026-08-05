import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useThemeStore } from '../../store/useThemeStore';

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
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';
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
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={isDark ? '#475569' : '#e2e8f0'} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }} />
          <YAxis
            type="category"
            dataKey="name"
            width={90}
            tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
          />
          <Tooltip
            cursor={{ fill: isDark ? '#334155' : '#eff6ff' }}
            contentStyle={{
              backgroundColor: isDark ? '#1e293b' : '#ffffff',
              borderColor: isDark ? '#475569' : '#e2e8f0',
              color: isDark ? '#f8fafc' : '#0f172a',
            }}
          />
          <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
