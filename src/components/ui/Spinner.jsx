const SIZES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-[3px]',
};

/**
 * Spinner de carga circular (borde animado).
 *
 * @param {object} props
 * @param {'sm'|'md'|'lg'} [props.size='md']
 */
export function Spinner({ size = 'md', className = '' }) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={`inline-block animate-spin rounded-full border-current border-t-transparent
        ${SIZES[size]} ${className}`}
    />
  );
}
