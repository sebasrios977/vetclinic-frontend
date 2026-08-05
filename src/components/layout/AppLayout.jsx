import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { Header } from './Header';

/**
 * Shell de las rutas autenticadas: sidebar/nav móvil + header +
 * `<Outlet/>` para el contenido de cada página. Se monta como layout
 * route dentro de `ProtectedRoute` en `AppRouter.jsx`.
 */
export function AppLayout() {
  return (
    <div className="flex min-h-svh bg-slate-50">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 pb-20 md:p-6 md:pb-6">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
