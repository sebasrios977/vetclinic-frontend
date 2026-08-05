import { AppRouter } from './router/AppRouter';
import { ToastContainer } from './components/ui/Toast';
import { ConfirmDialog } from './components/ui/ConfirmDialog';

/**
 * Raíz de la app. `ToastContainer`/`ConfirmDialog` viven fuera de
 * `AppRouter` (no dentro de `AppLayout`) para estar disponibles incluso
 * en rutas públicas como `/login` — ver el bug que esto arregló en el
 * historial del proyecto.
 */
function App() {
  return (
    <>
      <AppRouter />
      <ToastContainer />
      <ConfirmDialog />
    </>
  );
}

export default App;
