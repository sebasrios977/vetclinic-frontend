import { forwardRef, useId } from 'react';

/**
 * Input genérico con label + mensaje de error accesible. `forwardRef` es
 * necesario para que funcione con `register()` de react-hook-form.
 *
 * @param {object} props
 * @param {string} [props.label] - Texto del `<label>` asociado.
 * @param {string} [props.error] - Mensaje de error (si hay, se muestra en rojo y se marca `aria-invalid`).
 * @param {string} [props.helperText] - Texto de ayuda, solo se muestra si no hay `error`.
 * @param {boolean} [props.required=false] - Muestra un asterisco rojo junto al label.
 */
export const Input = forwardRef(function Input(
  { label, error, helperText, required = false, id, className = '', ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`rounded-lg border px-3 py-2 text-sm text-slate-900 shadow-sm
          placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-brand-500
          disabled:cursor-not-allowed disabled:bg-slate-100
          ${error ? 'border-red-400' : 'border-slate-300'} ${className}`}
        {...props}
      />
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
