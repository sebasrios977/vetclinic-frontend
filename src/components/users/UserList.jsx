import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PencilIcon } from '@heroicons/react/24/outline';
import * as usersService from '../../services/usersService';
import { getErrorMessage } from '../../services/apiClient';
import { useAuth } from '../../hooks/useAuth';
import { useUIStore } from '../../store/useUIStore';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { getRoleLabel, ROLE_BADGE_COLOR } from '../../utils/roleLabels';

/**
 * Lista de usuarios con acciones de editar y activar/desactivar. La
 * desactivación pasa por el `ConfirmDialog` global; un usuario no puede
 * desactivarse a sí mismo (botón deshabilitado, misma regla que el
 * backend).
 *
 * @param {object} props
 * @param {object[]} props.users
 * @param {(user: object) => void} props.onEdit
 */
export function UserList({ users, onEdit }) {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const addToast = useUIStore((state) => state.addToast);
  const openConfirm = useUIStore((state) => state.openConfirm);

  const toggleActive = useMutation({
    mutationFn: ({ id, active }) => usersService.setUserActive(id, active),
    onSuccess: (_, { active }) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      addToast({ type: 'success', message: active ? 'Cuenta reactivada' : 'Cuenta desactivada' });
    },
    onError: (error) => addToast({ type: 'error', message: getErrorMessage(error) }),
  });

  /** Desactivar pide confirmación (acción con impacto real: bloquea el login de esa persona); reactivar no. */
  function handleToggle(targetUser) {
    if (targetUser.active) {
      openConfirm({
        title: 'Desactivar cuenta',
        message: `"${targetUser.name}" no podrá iniciar sesión hasta que la reactives. ¿Continuar?`,
        onConfirm: () => toggleActive.mutate({ id: targetUser._id, active: false }),
      });
    } else {
      toggleActive.mutate({ id: targetUser._id, active: true });
    }
  }

  return (
    <ul className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
      {users.map((user) => {
        const isSelf = user._id === currentUser?._id;
        return (
          <li key={user._id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{user.name}</p>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
            </div>
            <Badge color={ROLE_BADGE_COLOR[user.role]}>{getRoleLabel(user.role)}</Badge>
            <Badge color={user.active ? 'green' : 'slate'}>
              {user.active ? 'Activo' : 'Inactivo'}
            </Badge>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => onEdit(user)} aria-label="Editar">
                <PencilIcon className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant={user.active ? 'danger' : 'secondary'}
                size="sm"
                disabled={isSelf}
                title={isSelf ? 'No puedes desactivar tu propia cuenta' : undefined}
                isLoading={toggleActive.isPending && toggleActive.variables?.id === user._id}
                onClick={() => handleToggle(user)}
              >
                {user.active ? 'Desactivar' : 'Activar'}
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
