import { Link } from 'react-router-dom';
import { LockClosedIcon } from '@heroicons/react/24/outline';

/** Se muestra cuando `RoleRoute` bloquea el acceso a una ruta por rol. */
export function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <LockClosedIcon className="h-10 w-10 text-slate-400" aria-hidden="true" />
      <h1 className="text-lg font-semibold text-slate-900">No tienes acceso a esta sección</h1>
      <p className="max-w-sm text-sm text-slate-500">
        Tu rol no tiene permiso para ver esta página. Si crees que es un error, contacta a un
        administrador.
      </p>
      <Link to="/" className="mt-2 text-sm font-medium text-brand-600 hover:underline">
        Volver al inicio
      </Link>
    </div>
  );
}
