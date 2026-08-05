import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { HeartIcon, CalendarDaysIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import * as dashboardService from '../services/dashboardService';
import * as appointmentsService from '../services/appointmentsService';
import { useAuth } from '../hooks/useAuth';
import { StatCard } from '../components/dashboard/StatCard';
import { BreakdownChart } from '../components/dashboard/BreakdownChart';
import { AppointmentList } from '../components/appointments/AppointmentList';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { SPECIES_LABELS } from '../utils/speciesLabels';
import { STATUS_LABELS } from '../utils/appointmentStatus';

/** Métricas generales + gráficos (solo se renderiza para rol admin). */
function AdminDashboard() {
  const { data: stats, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardService.getStats,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-24" />
        ))}
      </div>
    );
  }

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Mascotas registradas" value={stats.totalPets} icon={HeartIcon} />
        <StatCard label="Citas hoy" value={stats.appointmentsToday} icon={CalendarDaysIcon} />
        <StatCard
          label="Consultas este mes"
          value={stats.medicalRecordsThisMonth}
          icon={ClipboardDocumentListIcon}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BreakdownChart title="Mascotas por especie" data={stats.petsBySpecies} labels={SPECIES_LABELS} />
        <BreakdownChart title="Citas por estado" data={stats.appointmentsByStatus} labels={STATUS_LABELS} />
      </div>
    </div>
  );
}

/** Citas del día del veterinario logueado (se renderiza para cualquier rol que no sea admin). */
function VeterinarianDashboard() {
  const { user } = useAuth();
  const today = format(new Date(), 'yyyy-MM-dd');

  const { data: appointments, isLoading, isError, refetch } = useQuery({
    queryKey: ['appointments', { date: today, veterinarian: user._id }],
    queryFn: () => appointmentsService.getAppointments({ date: today, veterinarian: user._id }),
  });

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-medium text-slate-900">Tus citas de hoy</h2>
      {isLoading && <Skeleton className="h-48" />}
      {isError && <ErrorState onRetry={refetch} />}
      {!isLoading && !isError && appointments?.length === 0 && (
        <EmptyState title="No tienes citas agendadas para hoy" />
      )}
      {!isLoading && !isError && appointments?.length > 0 && (
        <AppointmentList appointments={appointments} />
      )}
    </div>
  );
}

/** Ruta "/" para admin/veterinario (ver `HomeRedirect`); el contenido depende del rol. */
export function DashboardPage() {
  const { hasRole } = useAuth();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
      {hasRole('admin') ? <AdminDashboard /> : <VeterinarianDashboard />}
    </div>
  );
}
