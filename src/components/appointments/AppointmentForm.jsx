import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as appointmentsService from '../../services/appointmentsService';
import * as petsService from '../../services/petsService';
import * as usersService from '../../services/usersService';
import { getErrorMessage } from '../../services/apiClient';
import { applyServerErrors } from '../../utils/applyServerErrors';
import { useUIStore } from '../../store/useUIStore';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { STATUS_LABELS } from '../../utils/appointmentStatus';

const schema = z.object({
  pet: z.string().min(1, 'Selecciona una mascota'),
  veterinarian: z.string().min(1, 'Selecciona un veterinario'),
  date: z.string().min(1, 'La fecha es obligatoria'),
  reason: z.string().min(1, 'El motivo es obligatorio'),
  status: z.string().optional(),
});

/**
 * ISO string -> valor local para <input type="datetime-local">.
 *
 * @param {string | undefined} isoString
 * @returns {string} "YYYY-MM-DDTHH:mm" en hora local, o `''` si no hay fecha.
 */
function toDatetimeLocalValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localTime.toISOString().slice(0, 16);
}

/**
 * Crear/editar cita. Solo se monta para admin/veterinario/recepcionista
 * (dueño no crea citas).
 *
 * @param {object} props
 * @param {object} [props.appointment] - Si se pasa, el form edita esta cita; si no, crea una nueva.
 * @param {(saved: object) => void} props.onSuccess
 */
export function AppointmentForm({ appointment, onSuccess }) {
  const isEditMode = Boolean(appointment);
  const queryClient = useQueryClient();
  const addToast = useUIStore((state) => state.addToast);

  const { data: pets } = useQuery({ queryKey: ['pets'], queryFn: () => petsService.getPets() });
  const { data: veterinarians } = useQuery({
    queryKey: ['veterinarians'],
    queryFn: usersService.getVeterinarians,
  });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      pet: appointment?.pet?._id || '',
      veterinarian: appointment?.veterinarian?._id || '',
      date: toDatetimeLocalValue(appointment?.date),
      reason: appointment?.reason || '',
      status: appointment?.status || 'pendiente',
    },
  });

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEditMode
        ? appointmentsService.updateAppointment(appointment._id, payload)
        : appointmentsService.createAppointment(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      addToast({
        type: 'success',
        message: isEditMode ? 'Cita actualizada' : 'Cita agendada correctamente',
      });
      onSuccess(saved);
    },
    onError: (error) => {
      const hadFieldErrors = applyServerErrors(setError, error);
      if (!hadFieldErrors) {
        addToast({ type: 'error', message: getErrorMessage(error) });
      }
    },
  });

  /** Convierte el valor local del datetime-local input de vuelta a ISO/UTC antes de enviar. */
  function onSubmit(values) {
    mutation.mutate({
      pet: values.pet,
      veterinarian: values.veterinarian,
      date: new Date(values.date).toISOString(),
      reason: values.reason,
      status: values.status,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Select label="Mascota" required error={errors.pet?.message} {...register('pet')}>
        <option value="">Selecciona una mascota</option>
        {(pets || []).map((pet) => (
          <option key={pet._id} value={pet._id}>
            {pet.name} ({pet.owner?.name})
          </option>
        ))}
      </Select>

      <Select
        label="Veterinario"
        required
        error={errors.veterinarian?.message}
        {...register('veterinarian')}
      >
        <option value="">Selecciona un veterinario</option>
        {(veterinarians || []).map((vet) => (
          <option key={vet._id} value={vet._id}>
            {vet.name}
          </option>
        ))}
      </Select>

      <Input
        label="Fecha y hora"
        type="datetime-local"
        required
        error={errors.date?.message}
        {...register('date')}
      />
      <Input label="Motivo" required error={errors.reason?.message} {...register('reason')} />

      {isEditMode && (
        <Select label="Estado" error={errors.status?.message} {...register('status')}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      )}

      <Button type="submit" isLoading={mutation.isPending || isFormSubmitting} fullWidth>
        {isEditMode ? 'Guardar cambios' : 'Agendar cita'}
      </Button>
    </form>
  );
}
