import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { DashboardPage } from '../pages/DashboardPage';

/**
 * "/" no es la misma vista para todos los roles: admin/veterinario tienen
 * dashboard propio, recepcionista y dueño aterrizan en su vista principal.
 */
export function HomeRedirect() {
  const { hasRole } = useAuth();

  if (hasRole('admin', 'veterinario')) {
    return <DashboardPage />;
  }

  if (hasRole('recepcionista')) {
    return <Navigate to="/appointments" replace />;
  }

  return <Navigate to="/my-pets" replace />;
}
