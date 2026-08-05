const COLORS = {
  brand: 'bg-brand-100 text-brand-800',
  green: 'bg-green-100 text-green-800',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-800',
  slate: 'bg-slate-100 text-slate-700',
};

/**
 * Pastilla de color para roles, estados, etc.
 *
 * @param {object} props
 * @param {'brand'|'green'|'amber'|'red'|'slate'} [props.color='slate']
 * @param {import('react').ReactNode} props.children
 */
export function Badge({ color = 'slate', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
        ${COLORS[color] || COLORS.slate} ${className}`}
    >
      {children}
    </span>
  );
}
