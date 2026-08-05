import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import * as medicalRecordsService from '../services/medicalRecordsService';
import { MedicalRecordList } from '../components/medical-records/MedicalRecordList';
import { MedicalRecordDetail } from '../components/medical-records/MedicalRecordDetail';
import { MedicalRecordForm } from '../components/medical-records/MedicalRecordForm';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';

/**
 * Vista de todas las consultas de la clínica (no solo las de una mascota).
 * Crear consultas nuevas se hace desde la ficha de la mascota (PetDetailPage),
 * donde el pet ya está en contexto; aquí es navegación/lectura + edición.
 */
export function MedicalRecordsPage() {
  const [selected, setSelected] = useState(null); // { mode: 'detail'|'edit', record }

  const { data: records, isLoading, isError, refetch } = useQuery({
    queryKey: ['medical-records', {}],
    queryFn: () => medicalRecordsService.getMedicalRecords(),
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-slate-900">Historias clínicas</h1>

      {isLoading && <Skeleton className="h-64" />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && records?.length === 0 && (
        <EmptyState title="Sin consultas registradas todavía" />
      )}
      {!isLoading && !isError && records?.length > 0 && (
        <MedicalRecordList
          records={records}
          showPet
          onSelect={(record) => setSelected({ mode: 'detail', record })}
        />
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.mode === 'edit' ? 'Editar consulta' : 'Detalle de consulta'}
      >
        {selected?.mode === 'edit' && (
          <MedicalRecordForm
            petId={selected.record.pet?._id}
            record={selected.record}
            onSuccess={() => setSelected(null)}
          />
        )}
        {selected?.mode === 'detail' && (
          <MedicalRecordDetail
            record={selected.record}
            onEdit={() => setSelected({ mode: 'edit', record: selected.record })}
          />
        )}
      </Modal>
    </div>
  );
}
