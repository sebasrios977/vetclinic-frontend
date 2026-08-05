import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import * as medicalRecordsService from '../../services/medicalRecordsService';
import { getErrorMessage } from '../../services/apiClient';
import { applyServerErrors } from '../../utils/applyServerErrors';
import { useUIStore } from '../../store/useUIStore';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';

const schema = z.object({
  reason: z.string().min(1, 'El motivo de la consulta es obligatorio'),
  diagnosis: z.string().min(1, 'El diagnóstico es obligatorio'),
  treatment: z.string().optional(),
  weight: z.string().optional(),
  temperature: z.string().optional(),
  notes: z.string().optional(),
  prescriptions: z
    .array(
      z.object({
        medication: z.string().min(1, 'El medicamento es obligatorio'),
        dosage: z.string().min(1, 'La dosis es obligatoria'),
        duration: z.string().optional(),
      })
    )
    .optional(),
});

/**
 * Crear/editar registro médico. Solo se monta para admin/veterinario.
 *
 * @param {object} props
 * @param {string} props.petId - Id de la mascota (se usa solo al crear; el backend no permite reasignar `pet` en un update).
 * @param {object} [props.record] - Si se pasa, el form edita este registro; si no, crea uno nuevo.
 * @param {(saved: object) => void} props.onSuccess
 */
export function MedicalRecordForm({ petId, record, onSuccess }) {
  const isEditMode = Boolean(record);
  const queryClient = useQueryClient();
  const addToast = useUIStore((state) => state.addToast);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      reason: record?.reason || '',
      diagnosis: record?.diagnosis || '',
      treatment: record?.treatment || '',
      weight: record?.weight != null ? String(record.weight) : '',
      temperature: record?.temperature != null ? String(record.temperature) : '',
      notes: record?.notes || '',
      prescriptions: record?.prescriptions?.length ? record.prescriptions : [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'prescriptions' });

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEditMode
        ? medicalRecordsService.updateMedicalRecord(record._id, payload)
        : medicalRecordsService.createMedicalRecord(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['medical-records'] });
      addToast({
        type: 'success',
        message: isEditMode ? 'Registro actualizado' : 'Consulta registrada correctamente',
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

  /** Descarta filas de prescripción vacías antes de enviar (el usuario pudo abrir "+ Agregar" y no llenarla). */
  function onSubmit(values) {
    const prescriptions = (values.prescriptions || []).filter((p) => p.medication && p.dosage);

    const payload = {
      reason: values.reason,
      diagnosis: values.diagnosis,
      treatment: values.treatment || undefined,
      weight: values.weight ? Number(values.weight) : undefined,
      temperature: values.temperature ? Number(values.temperature) : undefined,
      notes: values.notes || undefined,
      prescriptions,
    };

    if (!isEditMode) {
      payload.pet = petId;
    }

    mutation.mutate(payload);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Input
        label="Motivo de la consulta"
        required
        error={errors.reason?.message}
        {...register('reason')}
      />
      <Textarea
        label="Diagnóstico"
        required
        error={errors.diagnosis?.message}
        {...register('diagnosis')}
      />
      <Textarea label="Tratamiento" error={errors.treatment?.message} {...register('treatment')} />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Peso (kg)"
          type="number"
          step="0.1"
          min="0"
          error={errors.weight?.message}
          {...register('weight')}
        />
        <Input
          label="Temperatura (°C)"
          type="number"
          step="0.1"
          min="0"
          error={errors.temperature?.message}
          {...register('temperature')}
        />
      </div>

      <Textarea label="Notas" error={errors.notes?.message} {...register('notes')} />

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Prescripciones</span>
          <button
            type="button"
            onClick={() => append({ medication: '', dosage: '', duration: '' })}
            className="flex cursor-pointer items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
          >
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            Agregar
          </button>
        </div>
        {fields.length === 0 && (
          <p className="text-sm text-slate-500">Sin prescripciones agregadas.</p>
        )}
        <div className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-2 rounded-lg border border-slate-200 p-3">
              <div className="grid flex-1 grid-cols-3 gap-2">
                <Input
                  label="Medicamento"
                  error={errors.prescriptions?.[index]?.medication?.message}
                  {...register(`prescriptions.${index}.medication`)}
                />
                <Input
                  label="Dosis"
                  error={errors.prescriptions?.[index]?.dosage?.message}
                  {...register(`prescriptions.${index}.dosage`)}
                />
                <Input label="Duración" {...register(`prescriptions.${index}.duration`)} />
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label="Quitar prescripción"
                className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600"
              >
                <TrashIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <Button type="submit" isLoading={mutation.isPending || isFormSubmitting} fullWidth>
        {isEditMode ? 'Guardar cambios' : 'Registrar consulta'}
      </Button>
    </form>
  );
}
