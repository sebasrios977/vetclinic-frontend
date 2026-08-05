import {
  HomeIcon,
  HeartIcon,
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

/**
 * Config declarativa de navegación: un solo lugar donde se define qué
 * roles ven cada link. Sidebar y MobileNav solo filtran este array con
 * hasRole(...item.roles) — nunca si/else repetidos por link.
 */
export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: HomeIcon, roles: ['admin', 'veterinario'] },
  { to: '/pets', label: 'Mascotas', icon: HeartIcon, roles: ['admin', 'veterinario', 'recepcionista'] },
  { to: '/my-pets', label: 'Mis Mascotas', icon: HeartIcon, roles: ['dueño'] },
  {
    to: '/appointments',
    label: 'Citas',
    icon: CalendarDaysIcon,
    roles: ['admin', 'veterinario', 'recepcionista', 'dueño'],
  },
  {
    to: '/medical-records',
    label: 'Historias Clínicas',
    icon: ClipboardDocumentListIcon,
    roles: ['admin', 'veterinario', 'recepcionista'],
  },
  { to: '/users', label: 'Usuarios', icon: UsersIcon, roles: ['admin'] },
];
