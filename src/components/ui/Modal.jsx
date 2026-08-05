import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Modal genérico: portal a document.body, cierra con Escape o click en el
 * backdrop, foco inicial en el panel para navegación por teclado.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {string} [props.title]
 * @param {import('react').ReactNode} props.children
 * @param {import('react').ReactNode} [props.footer] - Ej. botones de acción, se renderizan alineados a la derecha.
 */
export function Modal({ isOpen, onClose, title, children, footer }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    panelRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        tabIndex={-1}
        className="relative z-10 w-full max-w-lg rounded-xl bg-white p-6 shadow-lg
          focus:outline-none max-h-[90vh] overflow-y-auto"
      >
        {title && (
          <h2 id="modal-title" className="mb-4 text-lg font-semibold text-slate-900">
            {title}
          </h2>
        )}
        {children}
        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
