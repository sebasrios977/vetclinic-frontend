import { forwardRef, useId } from 'react';

/**
 * Select genérico, mismo patrón de label/error que Input. `children` son
 * los <option> — así cada feature decide sus propias opciones sin que
 * este componente conozca el dominio.
 *
 * @param {object} props
 * @param {string} [props.label] - Texto del `<label>` asociado.
 * @param {string} [props.error] - Mensaje de error (si hay, se muestra en rojo y se marca `aria-invalid`).
 * @param {string} [props.helperText] - Texto de ayuda, solo se muestra si no hay `error`.
 * @param {boolean} [props.required=false] - Muestra un asterisco rojo junto al label.
 * @param {import('react').ReactNode} props.children - Los `<option>` del select.
 */
export const Select = forwardRef(function Select(
  { label, error, helperText, required = false, id, className = '', children, ...props },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`cursor-pointer rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm
          focus-visible:ring-2 focus-visible:ring-brand-500
          disabled:cursor-not-allowed disabled:bg-slate-100
          ${error ? 'border-red-400' : 'border-slate-300'} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="text-sm text-red-600">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={helperId} className="text-sm text-slate-500">
          {helperText}
        </p>
      )}
    </div>
  );
});
