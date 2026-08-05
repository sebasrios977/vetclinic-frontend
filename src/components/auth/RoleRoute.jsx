import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Restringe el acceso a roles específicos. Uso como layout route (envuelve
 * varias rutas hijas vía <Outlet/>):
 *   <Route element={<RoleRoute allowed={['admin']} />}>...</Route>
 * o envolviendo un elemento puntual:
 *   <RoleRoute allowed={['admin','veterinario']}><Page /></RoleRoute>
 */
export function RoleRoute({ allowed = [], children }) {
  const { hasRole } = useAuth();

  if (!hasRole(...allowed)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children ?? <Outlet />;
}
