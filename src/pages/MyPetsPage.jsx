import { useQuery } from '@tanstack/react-query';
import * as petsService from '../services/petsService';
import { PetList } from '../components/pets/PetList';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';

/** Ruta `/my-pets` (dueño): lista de solo lectura de las propias mascotas. */
export function MyPetsPage() {
  const { data: pets, isLoading, isError, refetch } = useQuery({
    queryKey: ['pets'],
    queryFn: () => petsService.getPets(),
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-slate-900">Mis mascotas</h1>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24" />
          ))}
        </div>
      )}

      {isError && <ErrorState onRetry={refetch} />}

      {!isLoading && !isError && pets?.length === 0 && (
        <EmptyState
          title="Aún no tienes mascotas registradas"
          description="Cuando la clínica registre a tu mascota, aparecerá aquí."
        />
      )}

      {!isLoading && !isError && pets?.length > 0 && <PetList pets={pets} basePath="/my-pets" />}
    </div>
  );
}
