import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { NAV_ITEMS } from './navConfig';

/** Menú inferior fijo para móvil (<768px); el Sidebar lo reemplaza en desktop. */
export function MobileNav() {
  const { hasRole } = useAuth();
  const items = NAV_ITEMS.filter((item) => hasRole(...item.roles));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white md:hidden">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${
              isActive ? 'text-brand-700' : 'text-slate-500'
            }`
          }
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          <span className="truncate px-1">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
