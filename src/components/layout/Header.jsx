import { useNavigate } from 'react-router-dom';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import { Badge } from '../ui/Badge';
import { ThemeToggle } from '../ui/ThemeToggle';
import { getRoleLabel, ROLE_BADGE_COLOR } from '../../utils/roleLabels';

/** Barra superior: nombre + rol del usuario actual y botón de logout. */
export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  /** Limpia la sesión y redirige a /login. */
  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
      <span className="text-lg font-semibold text-brand-700 md:hidden">VetClinic</span>
      <div className="ml-auto flex items-center gap-3">
        <ThemeToggle />
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-900">{user?.name}</p>
        </div>
        <Badge color={ROLE_BADGE_COLOR[user?.role]}>{getRoleLabel(user?.role)}</Badge>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Cerrar sesión"
          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        >
          <ArrowRightOnRectangleIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
