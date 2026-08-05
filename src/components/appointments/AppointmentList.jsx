import { Badge } from '../ui/Badge';
import { formatDate } from '../../utils/formatDate';
import { STATUS_LABELS, STATUS_BADGE_COLOR } from '../../utils/appointmentStatus';

/**
 * Lista simple, ordenada por hora; cada fila es clickable si onSelect está presente.
 *
 * @param {object} props
 * @param {object[]} props.appointments
 * @param {(appointment: object) => void} [props.onSelect] - Si no se pasa, las filas no son clickables (vista de solo lectura).
 * @param {boolean} [props.showDate=false] - Muestra la fecha además de la hora (útil en listas de varios días).
 */
export function AppointmentList({ appointments, onSelect, showDate = false }) {
  return (
    <ul className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
      {appointments.map((appointment) => {
        const time = new Date(appointment.date).toLocaleTimeString('es', {
          hour: '2-digit',
          minute: '2-digit',
        });

        const content = (
          <>
            <div className="flex w-16 shrink-0 flex-col text-sm text-slate-500">
              <span className="font-medium text-slate-900">{time}</span>
              {showDate && <span>{formatDate(appointment.date)}</span>}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">
                {appointment.pet?.name}
                {appointment.pet?.owner?.name ? ` · ${appointment.pet.owner.name}` : ''}
              </p>
              <p className="truncate text-sm text-slate-500">
                Dr(a). {appointment.veterinarian?.name} — {appointment.reason}
              </p>
            </div>
            <Badge color={STATUS_BADGE_COLOR[appointment.status]}>
              {STATUS_LABELS[appointment.status] || appointment.status}
            </Badge>
          </>
        );

        return (
          <li key={appointment._id}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(appointment)}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-slate-50"
              >
                {content}
              </button>
            ) : (
              <div className="flex items-center gap-3 px-4 py-3">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
