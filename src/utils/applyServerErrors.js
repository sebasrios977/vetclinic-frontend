import { getFieldErrors } from '../services/apiClient';

/**
 * Mapea los errores de validación que devuelve express-validator
 * (validate.middleware.js: [{ field, message }]) a los campos del form de
 * react-hook-form. Devuelve true si encontró y aplicó al menos uno, para
 * que el caller decida si además necesita mostrar un toast genérico.
 *
 * @param {import('react-hook-form').UseFormSetError<any>} setError - `setError` de `useForm()`.
 * @param {import('axios').AxiosError} error - Error capturado de una llamada a `apiClient`.
 * @returns {boolean} `true` si aplicó al menos un error de campo.
 */
export function applyServerErrors(setError, error) {
  const fieldErrors = getFieldErrors(error);

  fieldErrors.forEach(({ field, message }) => {
    setError(field, { type: 'server', message });
  });

  return fieldErrors.length > 0;
}
