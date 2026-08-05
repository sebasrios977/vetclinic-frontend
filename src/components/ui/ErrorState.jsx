import { Button } from './Button';

/**
 * Placeholder para vistas que fallaron al cargar datos, con botón de reintentar opcional.
 *
 * @param {object} props
 * @param {string} [props.message]
 * @param {() => void} [props.onRetry] - Si se pasa, muestra el botón "Reintentar".
 */
export function ErrorState({ message = 'Ocurrió un error al cargar los datos.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center">
      <p className="text-sm font-medium text-red-700">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}
