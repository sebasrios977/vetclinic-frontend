import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as authService from '../../services/authService';
import * as usersService from '../../services/usersService';
import { getErrorMessage } from '../../services/apiClient';
import { applyServerErrors } from '../../utils/applyServerErrors';
import { useUIStore } from '../../store/useUIStore';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';

const createSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  email: z.string().min(1, 'El email es obligatorio').email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  phone: z.string().optional(),
  role: z.enum(['admin', 'veterinario', 'recepcionista'], {
    errorMap: () => ({ message: 'Selecciona un rol' }),
  }),
});

const editSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  phone: z.string().optional(),
  role: z.enum(['admin', 'veterinario', 'recepcionista', 'dueño'], {
    errorMap: () => ({ message: 'Selecciona un rol' }),
  }),
});

/**
 * Crear staff usa authService.createStaff (POST /auth/register con token
 * de admin, que es la única forma en que el backend respeta el `role`
 * enviado). Editar usa usersService.updateUser — no toca email/password.
 * Solo se monta para admin (ver UsersPage).
 *
 * @param {object} props
 * @param {object} [props.user] - Si se pasa, el form edita este usuario; si no, crea staff nuevo.
 * @param {() => void} props.onSuccess
 */
export function UserForm({ user, onSuccess }) {
  const isEditMode = Boolean(user);
  const queryClient = useQueryClient();
  const addToast = useUIStore((state) => state.addToast);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm({
    resolver: zodResolver(isEditMode ? editSchema : createSchema),
    defaultValues: isEditMode
      ? { name: user.name, phone: user.phone || '', role: user.role }
      : { name: '', email: '', password: '', phone: '', role: 'veterinario' },
  });

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEditMode ? usersService.updateUser(user._id, payload) : authService.createStaff(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      addToast({
        type: 'success',
        message: isEditMode ? 'Usuario actualizado' : 'Cuenta de staff creada correctamente',
      });
      onSuccess();
    },
    onError: (error) => {
      const hadFieldErrors = applyServerErrors(setError, error);
      if (!hadFieldErrors) {
        addToast({ type: 'error', message: getErrorMessage(error) });
      }
    },
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="flex flex-col gap-4" noValidate>
      <Input label="Nombre completo" required error={errors.name?.message} {...register('name')} />

      {!isEditMode && (
        <>
          <Input
            label="Email"
            type="email"
            required
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Contraseña"
            type="password"
            required
            helperText="Mínimo 6 caracteres. El usuario puede cambiarla después."
            error={errors.password?.message}
            {...register('password')}
          />
        </>
      )}

      <Input label="Teléfono" type="tel" error={errors.phone?.message} {...register('phone')} />

      <Select label="Rol" required error={errors.role?.message} {...register('role')}>
        <option value="admin">Administrador</option>
        <option value="veterinario">Veterinario</option>
        <option value="recepcionista">Recepcionista</option>
        {isEditMode && <option value="dueño">Dueño</option>}
      </Select>

      <Button type="submit" isLoading={mutation.isPending || isFormSubmitting} fullWidth>
        {isEditMode ? 'Guardar cambios' : 'Crear cuenta de staff'}
      </Button>
    </form>
  );
}
