import { useState } from 'react';
import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { PlusIcon } from '@heroicons/react/24/outline';
import * as appointmentsService from '../services/appointmentsService';
import * as usersService from '../services/usersService';
import { useAuth } from '../hooks/useAuth';
import { AppointmentCalendar } from '../components/appointments/AppointmentCalendar';
import { AppointmentList } from '../components/appointments/AppointmentList';
import { AppointmentForm } from '../components/appointments/AppointmentForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { STATUS_LABELS } from '../utils/appointmentStatus';

/**
 * Ruta `/appointments`: agenda día por día. Dueño ve solo lectura de sus
 * propias citas (filtradas por el backend); staff puede crear/editar y
 * filtrar por veterinario/estado.
 */
export function AppointmentsPage() {
  const { user, hasRole } = useAuth();
  const isStaff = hasRole('admin', 'veterinario', 'recepcionista');
  const canManage = isStaff;

  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [veterinarianFilter, setVeterinarianFilter] = useState(
    hasRole('veterinario') ? user._id : ''
  );
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(null); // { mode: 'create'|'edit', appointment? }

  const { data: veterinarians } = useQuery({
    queryKey: ['veterinarians'],
    queryFn: usersService.getVeterinarians,
    enabled: isStaff,
  });

  const filters = {
    date,
    veterinarian: veterinarianFilter || undefined,
    status: statusFilter || undefined,
  };

  const {
    data: appointments,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['appointments', filters],
    queryFn: () => appointmentsService.getAppointments(filters),
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Citas</h1>
        {canManage && (
          <Button onClick={() => setModal({ mode: 'create' })}>
            <PlusIcon className="h-4 w-4" aria-hidden="true" />
            Nueva cita
          </Button>
        )}
      </div>

      <AppointmentCalendar date={date} onDateChange={setDate} />

      {isStaff && (
        <div className="flex flex-wrap gap-3">
          <Select
            value={veterinarianFilter}
            onChange={(event) => setVeterinarianFilter(event.target.value)}
            className="max-w-xs"
          >
            <option value="">Todos los veterinarios</option>
            {(veterinarians || []).map((vet) => (
              <option key={vet._id} value={vet._id}>
                {vet.name}
              </option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="max-w-xs"
          >
            <option value="">Todos los estados</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      )}

      {isLoading && <Skeleton className="h-64" />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && appointments?.length === 0 && (
        <EmptyState title="No hay citas para este día" />
      )}
      {!isLoading && !isError && appointments?.length > 0 && (
        <AppointmentList
          appointments={appointments}
          onSelect={canManage ? (appointment) => setModal({ mode: 'edit', appointment }) : undefined}
        />
      )}

      <Modal
        isOpen={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.mode === 'edit' ? 'Editar cita' : 'Nueva cita'}
      >
        <AppointmentForm appointment={modal?.appointment} onSuccess={() => setModal(null)} />
      </Modal>
    </div>
  );
}
