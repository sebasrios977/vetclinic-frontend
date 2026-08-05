import apiClient from './apiClient';

/**
 * Solo admin. Métricas generales de la clínica para `DashboardPage`.
 *
 * @returns {Promise<{totalPets: number, petsBySpecies: Record<string, number>, appointmentsToday: number, appointmentsByStatus: Record<string, number>, medicalRecordsThisMonth: number, usersByRole: Record<string, number>}>}
 */
export async function getStats() {
  const { data } = await apiClient.get('/dashboard/stats');
  return data.data.stats;
}
