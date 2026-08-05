import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as authService from '../../services/authService';
import { getErrorMessage } from '../../services/apiClient';
import { applyServerErrors } from '../../utils/applyServerErrors';
import { useUIStore } from '../../store/useUIStore';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

const schema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  email: z.string().min(1, 'El email es obligatorio').email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  phone: z.string().optional(),
});

/**
 * Registra un dueño nuevo SIN afectar la sesión de quien lo crea (usa
 * authService directo, no useAuth().register(), que sí reemplazaría la
 * sesión actual por la del dueño recién creado).
 */
export function CreateOwnerModal({ isOpen, onClose, onCreated }) {
  const addToast = useUIStore((state) => state.addToast);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  /** Limpia el form y cierra el modal (cancelar, o después de crear con éxito). */
  function handleClose() {
    reset();
    onClose();
  }

  /** @param {{name: string, email: string, password: string, phone?: string}} values */
  async function onSubmit(values) {
    setIsSubmitting(true);
    try {
      const { user } = await authService.register(values);
      addToast({ type: 'success', message: `Dueño "${user.name}" registrado correctamente` });
      reset();
      onCreated(user);
    } catch (error) {
      const hadFieldErrors = applyServerErrors(setError, error);
      if (!hadFieldErrors) {
        addToast({ type: 'error', message: getErrorMessage(error) });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Registrar nuevo dueño">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Input
          label="Nombre completo"
          required
          error={errors.name?.message}
          {...register('name')}
        />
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
          helperText="Mínimo 6 caracteres. El dueño puede cambiarla después."
          error={errors.password?.message}
          {...register('password')}
        />
        <Input label="Teléfono" type="tel" error={errors.phone?.message} {...register('phone')} />
        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Registrar dueño
          </Button>
        </div>
      </form>
    </Modal>
  );
}
