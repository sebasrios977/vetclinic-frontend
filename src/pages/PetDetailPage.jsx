import { useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeftIcon, PlusIcon } from '@heroicons/react/24/outline';
import * as petsService from '../services/petsService';
import * as medicalRecordsService from '../services/medicalRecordsService';
import { useAuth } from '../hooks/useAuth';
import { PetProfile } from '../components/pets/PetProfile';
import { PetForm } from '../components/pets/PetForm';
import { VaccinationForm } from '../components/pets/VaccinationForm';
import { MedicalRecordList } from '../components/medical-records/MedicalRecordList';
import { MedicalRecordForm } from '../components/medical-records/MedicalRecordForm';
import { MedicalRecordDetail } from '../components/medical-records/MedicalRecordDetail';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';

/**
 * Ficha de una mascota (`/pets/:id` o `/my-pets/:id`, mismo componente
 * para ambas rutas). Orquesta 3 queries (mascota, vacunas próximas,
 * historial médico) y los modales de editar mascota, agregar vacuna, y
 * crear/ver/editar un registro médico.
 */
export function PetDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const canManageRecords = hasRole('admin', 'veterinario');
  const backPath = location.pathname.startsWith('/my-pets') ? '/my-pets' : '/pets';

  const [isEditPetOpen, setIsEditPetOpen] = useState(false);
  const [isAddVaccinationOpen, setIsAddVaccinationOpen] = useState(false);
  const [recordModal, setRecordModal] = useState(null); // { mode: 'create'|'detail'|'edit', record? }

  const {
    data: pet,
    isLoading: isPetLoading,
    isError: isPetError,
    refetch: refetchPet,
  } = useQuery({ queryKey: ['pets', id], queryFn: () => petsService.getPetById(id) });

  const { data: vaccinationsData } = useQuery({
    queryKey: ['pets', id, 'vaccinations-upcoming'],
    queryFn: () => petsService.getUpcomingVaccinations(id),
    enabled: Boolean(pet),
  });

  const {
    data: records,
    isLoading: isRecordsLoading,
    isError: isRecordsError,
    refetch: refetchRecords,
  } = useQuery({
    queryKey: ['medical-records', { pet: id }],
    queryFn: () => medicalRecordsService.getMedicalRecords({ pet: id }),
    enabled: Boolean(pet),
  });

  /** Cierra el modal de crear/ver/editar consulta, cualquiera sea su modo actual. */
  function closeRecordModal() {
    setRecordModal(null);
  }

  if (isPetLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (isPetError || !pet) {
    return <ErrorState message="No se pudo cargar la mascota." onRetry={refetchPet} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Link to={backPath} className="flex w-fit items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
        Volver
      </Link>

      <PetProfile
        pet={pet}
        upcomingVaccinations={vaccinationsData?.upcoming || []}
        onEdit={() => setIsEditPetOpen(true)}
        onAddVaccination={() => setIsAddVaccinationOpen(true)}
      />

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-slate-900">Historial de consultas</h2>
          {canManageRecords && (
            <Button variant="secondary" size="sm" onClick={() => setRecordModal({ mode: 'create' })}>
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
              Nueva consulta
            </Button>
          )}
        </div>

        {isRecordsLoading && <Skeleton className="h-32" />}
        {isRecordsError && <ErrorState onRetry={refetchRecords} />}
        {!isRecordsLoading && !isRecordsError && records?.length === 0 && (
          <EmptyState title="Sin consultas registradas todavía" />
        )}
        {!isRecordsLoading && !isRecordsError && records?.length > 0 && (
          <MedicalRecordList
            records={records}
            onSelect={(record) => setRecordModal({ mode: 'detail', record })}
          />
        )}
      </section>

      <Modal isOpen={isEditPetOpen} onClose={() => setIsEditPetOpen(false)} title="Editar mascota">
        <PetForm
          pet={pet}
          onSuccess={() => {
            setIsEditPetOpen(false);
            queryClient.invalidateQueries({ queryKey: ['pets', id] });
          }}
        />
      </Modal>

      <Modal
        isOpen={isAddVaccinationOpen}
        onClose={() => setIsAddVaccinationOpen(false)}
        title="Agregar vacuna"
      >
        <VaccinationForm petId={id} onSuccess={() => setIsAddVaccinationOpen(false)} />
      </Modal>

      <Modal
        isOpen={Boolean(recordModal)}
        onClose={closeRecordModal}
        title={
          recordModal?.mode === 'detail'
            ? 'Detalle de consulta'
            : recordModal?.mode === 'edit'
              ? 'Editar consulta'
              : 'Nueva consulta'
        }
      >
        {recordModal?.mode === 'create' && (
          <MedicalRecordForm petId={id} onSuccess={closeRecordModal} />
        )}
        {recordModal?.mode === 'edit' && (
          <MedicalRecordForm
            petId={id}
            record={recordModal.record}
            onSuccess={closeRecordModal}
          />
        )}
        {recordModal?.mode === 'detail' && (
          <MedicalRecordDetail
            record={recordModal.record}
            onEdit={() => setRecordModal({ mode: 'edit', record: recordModal.record })}
          />
        )}
      </Modal>
    </div>
  );
}
