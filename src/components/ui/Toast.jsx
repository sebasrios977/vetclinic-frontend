import { useEffect } from 'react';
import { useUIStore } from '../../store/useUIStore';

const STYLES = {
  success: 'bg-green-600',
  error: 'bg-red-600',
  info: 'bg-slate-800',
  warning: 'bg-amber-600',
};

const AUTO_DISMISS_MS = 5000;

/** Un toast individual; se autodescarta a los `AUTO_DISMISS_MS`. */
function ToastItem({ id, type, message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg
        ${STYLES[type] || STYLES.info}`}
    >
      <p className="flex-1">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar notificación"
        className="cursor-pointer text-white/80 hover:text-white"
      >
        ×
      </button>
    </div>
  );
}

/**
 * Igual que ConfirmDialog, este es el otro componente de ui/ que sí
 * conoce el store por naturaleza: un toast global no tiene forma útil de
 * ser "genérico" sin acoplarse a algún origen de eventos compartido.
 * Se monta una vez en App.jsx (fuera del router, para que un toast
 * disparado en /login siga visible aunque el usuario navegue después de
 * loguearse).
 */
export function ToastContainer() {
  const toasts = useUIStore((state) => state.toasts);
  const removeToast = useUIStore((state) => state.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}
