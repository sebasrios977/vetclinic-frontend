import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { Badge } from '../ui/Badge';
import { formatDate } from '../../utils/formatDate';

/** Badge de vacuna próxima a vencer (o ya vencida), usado en fichas de mascota. */
export function VaccinationAlert({ vaccination }) {
  const { name, nextDueDate, overdue } = vaccination;

  if (!nextDueDate) return null;

  return (
    <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
      <ExclamationTriangleIcon className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
      <span className="flex-1 text-amber-900">
        <strong>{name}</strong>{' '}
        {overdue ? 'venció el' : 'vence el'} {formatDate(nextDueDate)}
      </span>
      <Badge color={overdue ? 'red' : 'amber'}>{overdue ? 'Vencida' : 'Próxima'}</Badge>
    </div>
  );
}
