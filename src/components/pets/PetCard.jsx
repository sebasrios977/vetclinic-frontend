import { Link } from 'react-router-dom';
import { HeartIcon } from '@heroicons/react/24/outline';
import { Badge } from '../ui/Badge';

const SPECIES_LABELS = { perro: 'Perro', gato: 'Gato', ave: 'Ave', otro: 'Otro' };

/**
 * Tarjeta resumen de una mascota (foto, nombre, especie/raza), enlaza a su ficha.
 *
 * @param {object} props
 * @param {object} props.pet
 * @param {string} props.to - Ruta a la ficha de la mascota (`/pets/:id` o `/my-pets/:id`).
 * @param {boolean} [props.showOwner=false] - Muestra el nombre del dueño (solo relevante para vistas de staff).
 */
export function PetCard({ pet, to, showOwner = false }) {
  return (
    <Link
      to={to}
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm
        transition-shadow hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        {pet.photoUrl ? (
          <img
            src={pet.photoUrl}
            alt={pet.name}
            className="h-14 w-14 rounded-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50">
            <HeartIcon className="h-6 w-6 text-brand-400" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{pet.name}</p>
          <p className="truncate text-sm text-slate-500">
            {SPECIES_LABELS[pet.species] || pet.species}
            {pet.breed ? ` · ${pet.breed}` : ''}
          </p>
        </div>
      </div>
      {showOwner && pet.owner?.name && (
        <Badge color="slate" className="w-fit">
          {pet.owner.name}
        </Badge>
      )}
    </Link>
  );
}
