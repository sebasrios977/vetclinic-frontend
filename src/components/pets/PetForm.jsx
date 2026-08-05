import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as petsService from '../../services/petsService';
import * as usersService from '../../services/usersService';
import { getErrorMessage } from '../../services/apiClient';
import { applyServerErrors } from '../../utils/applyServerErrors';
import { useUIStore } from '../../store/useUIStore';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { CreateOwnerModal } from './CreateOwnerModal';

const SPECIES_WITH_CATALOG = ['perro', 'gato'];

const schema = z.object({
  name: z.string().min(1, 'El nombre de la mascota es obligatorio'),
  species: z.enum(['perro', 'gato', 'ave', 'otro'], {
    errorMap: () => ({ message: 'Selecciona una especie' }),
  }),
  breed: z.string().optional(),
  birthDate: z.string().optional(),
  weight: z.string().optional(),
  photoUrl: z.string().optional(),
  owner: z.string().optional(),
});

/**
 * Crear/editar mascota. En edición no se muestra `owner` (el backend no
 * lo acepta en el PUT). La raza cambia de <Select> (catálogo por especie)
 * a texto libre según la especie, igual que valida pets.service.js.
 */
export function PetForm({ pet, onSuccess }) {
  const isEditMode = Boolean(pet);
  const queryClient = useQueryClient();
  const addToast = useUIStore((state) => state.addToast);
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);

  const { data: breedsCatalog } = useQuery({
    queryKey: ['pet-breeds'],
    queryFn: petsService.getBreeds,
  });

  const { data: owners } = useQuery({
    queryKey: ['owners'],
    queryFn: usersService.getOwners,
    enabled: !isEditMode,
  });

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: pet?.name || '',
      species: pet?.species || 'perro',
      breed: pet?.breed || '',
      birthDate: pet?.birthDate ? pet.birthDate.slice(0, 10) : '',
      weight: pet?.weight != null ? String(pet.weight) : '',
      photoUrl: pet?.photoUrl || '',
      owner: pet?.owner?._id || pet?.owner || '',
    },
  });

  const species = watch('species');
  const hasBreedCatalog = SPECIES_WITH_CATALOG.includes(species);

  // Si cambia la especie después de que el usuario ya eligió una raza,
  // esa raza probablemente ya no es válida (ej. pasar de perro a gato).
  useEffect(() => {
    if (species !== pet?.species) {
      setValue('breed', '');
    }
  }, [species]); // eslint-disable-line react-hooks/exhaustive-deps

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEditMode ? petsService.updatePet(pet._id, payload) : petsService.createPet(payload),
    onSuccess: (savedPet) => {
      queryClient.invalidateQueries({ queryKey: ['pets'] });
      addToast({
        type: 'success',
        message: isEditMode ? 'Mascota actualizada' : 'Mascota registrada correctamente',
      });
      onSuccess(savedPet);
    },
    onError: (error) => {
      const hadFieldErrors = applyServerErrors(setError, error);
      if (!hadFieldErrors) {
        addToast({ type: 'error', message: getErrorMessage(error) });
      }
    },
  });

  /** Arma el payload para create/update, omitiendo campos vacíos como `undefined`. */
  function onSubmit(values) {
    const payload = {
      name: values.name,
      species: values.species,
      breed: values.breed || undefined,
      birthDate: values.birthDate || undefined,
      weight: values.weight ? Number(values.weight) : undefined,
      photoUrl: values.photoUrl || undefined,
    };

    if (!isEditMode) {
      payload.owner = values.owner;
    }

    mutation.mutate(payload);
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Input label="Nombre" required error={errors.name?.message} {...register('name')} />

        <Select label="Especie" required error={errors.species?.message} {...register('species')}>
          <option value="perro">Perro</option>
          <option value="gato">Gato</option>
          <option value="ave">Ave</option>
          <option value="otro">Otro</option>
        </Select>

        {hasBreedCatalog ? (
          <Select label="Raza" error={errors.breed?.message} {...register('breed')}>
            <option value="">Selecciona una raza</option>
            {(breedsCatalog?.[species] || []).map((breed) => (
              <option key={breed} value={breed}>
                {breed}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            label="Raza"
            helperText="Sin catálogo para esta especie, escribe libremente"
            error={errors.breed?.message}
            {...register('breed')}
          />
        )}

        <Input
          label="Fecha de nacimiento"
          type="date"
          error={errors.birthDate?.message}
          {...register('birthDate')}
        />
        <Input
          label="Peso (kg)"
          type="number"
          step="0.1"
          min="0"
          error={errors.weight?.message}
          {...register('weight')}
        />
        <Input
          label="Foto (URL)"
          type="url"
          placeholder="https://..."
          helperText="Link a una imagen ya alojada externamente"
          error={errors.photoUrl?.message}
          {...register('photoUrl')}
        />

        {!isEditMode && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label htmlFor="owner" className="text-sm font-medium text-slate-700">
                Dueño<span className="ml-0.5 text-red-600">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsOwnerModalOpen(true)}
                className="cursor-pointer text-sm font-medium text-brand-600 hover:underline"
              >
                + Nuevo dueño
              </button>
            </div>
            <Controller
              name="owner"
              control={control}
              render={({ field }) => (
                <Select id="owner" error={errors.owner?.message} {...field}>
                  <option value="">Selecciona un dueño</option>
                  {(owners || []).map((owner) => (
                    <option key={owner._id} value={owner._id}>
                      {owner.name} — {owner.email}
                    </option>
                  ))}
                </Select>
              )}
            />
          </div>
        )}

        <Button type="submit" isLoading={mutation.isPending || isFormSubmitting} fullWidth>
          {isEditMode ? 'Guardar cambios' : 'Registrar mascota'}
        </Button>
      </form>

      <CreateOwnerModal
        isOpen={isOwnerModalOpen}
        onClose={() => setIsOwnerModalOpen(false)}
        onCreated={(owner) => {
          queryClient.invalidateQueries({ queryKey: ['owners'] });
          setValue('owner', owner._id);
          setIsOwnerModalOpen(false);
        }}
      />
    </>
  );
}
