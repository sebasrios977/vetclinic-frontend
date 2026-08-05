import { useUIStore } from '../../store/useUIStore';
import { Modal } from './Modal';
import { Button } from './Button';

/**
 * Única excepción a "ui/ no conoce el store": el confirm dialog global es
 * intrínsecamente estado global (evita pasar isOpen/onConfirm por props
 * a través de toda la app para cada acción destructiva). Se monta una vez
 * en App.jsx (fuera del router, para estar disponible en cualquier ruta,
 * pública o autenticada); cualquier feature lo dispara con
 * useUIStore.getState().openConfirm({ title, message, onConfirm }).
 */
export function ConfirmDialog() {
  const confirmDialog = useUIStore((state) => state.confirmDialog);
  const closeConfirm = useUIStore((state) => state.closeConfirm);

  const isOpen = Boolean(confirmDialog);

  function handleConfirm() {
    confirmDialog?.onConfirm();
    closeConfirm();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeConfirm}
      title={confirmDialog?.title || 'Confirmar acción'}
      footer={
        <>
          <Button variant="secondary" onClick={closeConfirm}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleConfirm}>
            Confirmar
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-600">{confirmDialog?.message}</p>
    </Modal>
  );
}
