import { create } from 'zustand';

/**
 * Estado de UI transversal: toasts, un modal de confirmación genérico
 * (usado por las acciones destructivas de varias features) y un flag de
 * loading global (para transiciones de página completas, no por-vista).
 */
export const useUIStore = create((set) => ({
  toasts: [],
  /**
   * Agrega un toast a la cola. `ToastContainer` lo renderiza y lo
   * autodescarta a los 5s.
   *
   * @param {{type?: 'success'|'error'|'info'|'warning', message: string}} toast
   * @returns {string} Id generado para el toast (útil si se quiere remover manualmente).
   */
  addToast: ({ type = 'info', message }) => {
    const id = crypto.randomUUID();
    set((state) => ({ toasts: [...state.toasts, { id, type, message }] }));
    return id;
  },
  /** @param {string} id - Id del toast a quitar. */
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),

  isGlobalLoading: false,
  /** @param {boolean} isGlobalLoading */
  setGlobalLoading: (isGlobalLoading) => set({ isGlobalLoading }),

  confirmDialog: null,
  /**
   * Abre el modal de confirmación global (`ConfirmDialog`). Usado por
   * acciones destructivas (ej. desactivar un usuario) para no repetir
   * la lógica de un modal en cada feature.
   *
   * @param {{title?: string, message: string, onConfirm: () => void}} params
   */
  openConfirm: ({ title, message, onConfirm }) =>
    set({ confirmDialog: { title, message, onConfirm } }),
  /** Cierra el modal de confirmación sin ejecutar `onConfirm`. */
  closeConfirm: () => set({ confirmDialog: null }),
}));
