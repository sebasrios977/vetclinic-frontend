import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Normaliza un valor de fecha (string ISO o `Date`) a un `Date` válido.
 *
 * @param {string | Date | null | undefined} value
 * @returns {Date | null} `null` si `value` es vacío o no es una fecha válida.
 */
function toDate(value) {
  if (!value) return null;
  const date = typeof value === 'string' ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

/**
 * Formatea una fecha en español, en la zona horaria local del navegador.
 *
 * @param {string | Date | null | undefined} value
 * @param {string} [pattern='dd/MM/yyyy'] - Patrón de `date-fns`.
 * @returns {string} Fecha formateada, o `'—'` si `value` es inválido/vacío.
 */
export function formatDate(value, pattern = 'dd/MM/yyyy') {
  const date = toDate(value);
  return date ? format(date, pattern, { locale: es }) : '—';
}

/**
 * @param {string | Date | null | undefined} value
 * @returns {string} Fecha y hora, ej. "25/07/2026 a las 16:00".
 */
export function formatDateTime(value) {
  return formatDate(value, "dd/MM/yyyy 'a las' HH:mm");
}

/**
 * @param {string | Date | null | undefined} value
 * @returns {string} Tiempo relativo en español, ej. "hace 3 días".
 */
export function formatRelative(value) {
  const date = toDate(value);
  return date ? formatDistanceToNow(date, { locale: es, addSuffix: true }) : '—';
}
