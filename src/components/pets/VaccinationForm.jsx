import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as petsService from '../../services/petsService';
import { getErrorMessage } from '../../services/apiClient';
import { applyServerErrors } from '../../utils/applyServerErrors';
import { useUIStore } from '../../store/useUIStore';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

const schema = z.object({
  name: z.string().min(1, 'El nombre de la vacuna es obligatorio'),
  dateApplied: z.string().min(1, 'La fecha de aplicación es obligatoria'),
  nextDueDate: z.string().optional(),
});

/** Solo se monta para admin/veterinario (ver PetProfile). */
export function VaccinationForm({ petId, onSuccess }) {
  const queryClient = useQueryClient();
  const addToast = useUIStore((state) => state.addToast);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: (payload) => petsService.addVaccination(petId, payload),
    onSuccess: (pet) => {
      queryClient.invalidateQueries({ queryKey: ['pets', petId] });
      queryClient.invalidateQueries({ queryKey: ['pets', petId, 'vaccinations-upcoming'] });
      addToast({ type: 'success', message: 'Vacuna agregada correctamente' });
      onSuccess(pet);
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
      <Input label="Nombre de la vacuna" required error={errors.name?.message} {...register('name')} />
      <Input
        label="Fecha de aplicación"
        type="date"
        required
        error={errors.dateApplied?.message}
        {...register('dateApplied')}
      />
      <Input
        label="Próxima fecha (opcional)"
        type="date"
        error={errors.nextDueDate?.message}
        {...register('nextDueDate')}
      />
      <Button type="submit" isLoading={mutation.isPending || isFormSubmitting} fullWidth>
        Agregar vacuna
      </Button>
    </form>
  );
}
