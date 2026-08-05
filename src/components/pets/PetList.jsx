import { PetCard } from './PetCard';

/** Grilla pura: loading/error/empty los maneja la página, no este componente. */
export function PetList({ pets, basePath, showOwner = false }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {pets.map((pet) => (
        <PetCard key={pet._id} pet={pet} to={`${basePath}/${pet._id}`} showOwner={showOwner} />
      ))}
    </div>
  );
}
