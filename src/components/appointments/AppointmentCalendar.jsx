import { addDays, format, isToday, parseISO, subDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Button } from '../ui/Button';

/**
 * Navegador de fecha (agenda día por día) — junto con AppointmentList
 * arma la vista de "calendario" de citas. No trae los datos, solo
 * controla qué día se está mirando.
 *
 * @param {object} props
 * @param {string} props.date - Día actual en formato "YYYY-MM-DD".
 * @param {(date: string) => void} props.onDateChange
 */
export function AppointmentCalendar({ date, onDateChange }) {
  const current = parseISO(date);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onDateChange(format(subDays(current, 1), 'yyyy-MM-dd'))}
        aria-label="Día anterior"
      >
        <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
      </Button>

      <input
        type="date"
        value={date}
        onChange={(event) => onDateChange(event.target.value)}
        className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 shadow-sm
          focus-visible:ring-2 focus-visible:ring-brand-500
          [&::-webkit-calendar-picker-indicator]:cursor-pointer"
      />

      <Button
        variant="secondary"
        size="sm"
        onClick={() => onDateChange(format(addDays(current, 1), 'yyyy-MM-dd'))}
        aria-label="Día siguiente"
      >
        <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
      </Button>

      {!isToday(current) && (
        <Button variant="ghost" size="sm" onClick={() => onDateChange(format(new Date(), 'yyyy-MM-dd'))}>
          Hoy
        </Button>
      )}

      <span className="text-sm capitalize text-slate-500">
        {format(current, "EEEE d 'de' MMMM", { locale: es })}
      </span>
    </div>
  );
}
