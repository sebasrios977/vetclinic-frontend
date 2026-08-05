import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PlusIcon } from '@heroicons/react/24/outline';
import * as usersService from '../services/usersService';
import { UserList } from '../components/users/UserList';
import { UserForm } from '../components/users/UserForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { ROLE_LABELS } from '../utils/roleLabels';

/** Ruta `/users` (solo admin): gestión de staff, con filtro por rol. */
export function UsersPage() {
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal] = useState(null); // { mode: 'create'|'edit', user? }

  const filters = { role: roleFilter || undefined };

  const {
    data: users,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['users', filters],
    queryFn: () => usersService.getUsers(filters),
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Usuarios</h1>
        <Button onClick={() => setModal({ mode: 'create' })}>
          <PlusIcon className="h-4 w-4" aria-hidden="true" />
          Nuevo staff
        </Button>
      </div>

      <Select
        value={roleFilter}
        onChange={(event) => setRoleFilter(event.target.value)}
        className="max-w-xs"
      >
        <option value="">Todos los roles</option>
        {Object.entries(ROLE_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>

      {isLoading && <Skeleton className="h-64" />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && users?.length === 0 && <EmptyState title="Sin usuarios" />}
      {!isLoading && !isError && users?.length > 0 && (
        <UserList users={users} onEdit={(user) => setModal({ mode: 'edit', user })} />
      )}

      <Modal
        isOpen={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === 'edit' ? 'Editar usuario' : 'Nueva cuenta de staff'}
      >
        <UserForm user={modal?.user} onSuccess={() => setModal(null)} />
      </Modal>
    </div>
  );
}
