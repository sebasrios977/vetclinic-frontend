import { HeartIcon, PencilIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';
import { VaccinationAlert } from './VaccinationAlert';
import { formatDate } from '../../utils/formatDate';

const SPECIES_LABELS = { perro: 'Perro', gato: 'Gato', ave: 'Ave', otro: 'Otro' };

/** Par label/valor de la ficha (ej. "Peso: 4.2 kg"), muestra "—" si `value` es falsy. */
function InfoRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-800">{value || '—'}</dd>
    </div>
  );
}

/**
 * Ficha completa de una mascota: datos + vacunas. El historial de
 * consultas se compone aparte en PetDetailPage con MedicalRecordList,
 * porque pertenece al dominio de historias clínicas, no al de mascotas.
 */
export function PetProfile({ pet, upcomingVaccinations = [], onEdit, onAddVaccination }) {
  const { hasRole } = useAuth();
  const canEdit = hasRole('admin', 'recepcionista');
  const canManageVaccinations = hasRole('admin', 'veterinario');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-start">
        {pet.photoUrl ? (
          <img
            src={pet.photoUrl}
            alt={pet.name}
            className="h-24 w-24 shrink-0 rounded-xl object-cover"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-brand-50">
            <HeartIcon className="h-10 w-10 text-brand-400" aria-hidden="true" />
          </div>
        )}

        <div className="flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{pet.name}</h1>
              <p className="text-sm text-slate-500">
                {SPECIES_LABELS[pet.species] || pet.species}
                {pet.breed ? ` · ${pet.breed}` : ''}
              </p>
            </div>
            {canEdit && (
              <Button variant="secondary" size="sm" onClick={onEdit}>
                <PencilIcon className="h-4 w-4" aria-hidden="true" />
                Editar
              </Button>
            )}
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <InfoRow label="Nacimiento" value={pet.birthDate ? formatDate(pet.birthDate) : null} />
            <InfoRow label="Peso" value={pet.weight ? `${pet.weight} kg` : null} />
            {pet.owner?.name && <InfoRow label="Dueño" value={pet.owner.name} />}
          </dl>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-medium text-slate-900">Vacunas</h2>
          {canManageVaccinations && (
            <Button variant="secondary" size="sm" onClick={onAddVaccination}>
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
              Agregar vacuna
            </Button>
          )}
        </div>

        {upcomingVaccinations.length > 0 && (
          <div className="mb-4 flex flex-col gap-2">
            {upcomingVaccinations.map((vaccination) => (
              <VaccinationAlert key={vaccination.name + vaccination.nextDueDate} vaccination={vaccination} />
            ))}
          </div>
        )}

        {pet.vaccinations?.length > 0 ? (
          <ul className="flex flex-col divide-y divide-slate-100">
            {pet.vaccinations.map((vaccination, index) => (
              <li key={index} className="flex items-center justify-between py-2 text-sm">
                <span className="font-medium text-slate-800">{vaccination.name}</span>
                <span className="text-slate-500">
                  Aplicada el {formatDate(vaccination.dateApplied)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">Sin vacunas registradas todavía.</p>
        )}
      </section>
    </div>
  );
}
