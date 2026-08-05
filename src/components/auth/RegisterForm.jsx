import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useUIStore } from '../../store/useUIStore';
import { getErrorMessage } from '../../services/apiClient';
import { applyServerErrors } from '../../utils/applyServerErrors';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

const schema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  email: z.string().min(1, 'El email es obligatorio').email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  phone: z.string().optional(),
});

/**
 * Auto-registro público: siempre crea una cuenta con rol "dueño" (el
 * backend lo fuerza así cuando no hay un admin autenticado detrás).
 */
export function RegisterForm() {
  const { register: registerUser } = useAuth();
  const addToast = useUIStore((state) => state.addToast);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  /** @param {{name: string, email: string, password: string, phone?: string}} values */
  async function onSubmit(values) {
    setIsSubmitting(true);
    try {
      await registerUser(values);
      navigate('/', { replace: true });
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
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Input
        label="Nombre completo"
        autoComplete="name"
        required
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        required
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        required
        helperText="Mínimo 6 caracteres"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        label="Teléfono"
        type="tel"
        autoComplete="tel"
        error={errors.phone?.message}
        {...register('phone')}
      />
      <Button type="submit" isLoading={isSubmitting} fullWidth>
        Crear cuenta
      </Button>
    </form>
  );
}
