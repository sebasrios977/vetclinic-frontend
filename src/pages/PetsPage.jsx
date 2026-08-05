import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import * as petsService from '../services/petsService';
import { useAuth } from '../hooks/useAuth';
import { PetList } from '../components/pets/PetList';
import { PetForm } from '../components/pets/PetForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';

/**
 * Ruta `/pets` (staff): lista todas las mascotas con búsqueda por
 * nombre/dueño (client-side) y creación (admin/veterinario/recepcionista).
 */
export function PetsPage() {
  const { hasRole } = useAuth();
  const canCreate = hasRole('admin', 'veterinario', 'recepcionista');
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: pets, isLoading, isError, refetch } = useQuery({
    queryKey: ['pets'],
    queryFn: () => petsService.getPets(),
  });

  const filteredPets = useMemo(() => {
    if (!pets) return [];
    const term = search.trim().toLowerCase();
    if (!term) return pets;
    return pets.filter(
      (pet) =>
        pet.name.toLowerCase().includes(term) || pet.owner?.name?.toLowerCase().includes(term)
    );
  }, [pets, search]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Mascotas</h1>
        {canCreate && (
          <Button onClick={() => setIsCreateOpen(true)}>
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            Nueva mascota
          </Button>
        )}
      </div>

      <div className="relative max-w-sm">
        <MagnifyingGlassIcon
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <Input
          placeholder="Buscar por nombre o dueño..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          style={{ paddingLeft: '2.25rem' }}
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-24" />
          ))}
        </div>
      )}

      {isError && <ErrorState onRetry={refetch} />}

      {!isLoading && !isError && filteredPets.length === 0 && (
        <EmptyState
          title={search ? 'Sin resultados' : 'Aún no hay mascotas registradas'}
          description={search ? 'Intenta con otro nombre.' : undefined}
        />
      )}

      {!isLoading && !isError && filteredPets.length > 0 && (
        <PetList pets={filteredPets} basePath="/pets" showOwner />
      )}

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Nueva mascota">
        <PetForm onSuccess={() => setIsCreateOpen(false)} />
      </Modal>
    </div>
  );
}
