import apiClient from './apiClient';

/**
 * Lista citas (el backend filtra a "solo las de mis mascotas" si el usuario es dueño).
 *
 * @param {{date?: string, veterinarian?: string, status?: string}} [filters={}] - `date` en formato "YYYY-MM-DD".
 * @returns {Promise<object[]>}
 */
export async function getAppointments(filters = {}) {
  const { data } = await apiClient.get('/appointments', { params: filters });
  return data.data.appointments;
}

/**
 * @param {string} id - Id de la cita.
 * @returns {Promise<object>}
 */
export async function getAppointmentById(id) {
  const { data } = await apiClient.get(`/appointments/${id}`);
  return data.data.appointment;
}

/**
 * @param {{pet: string, veterinarian: string, date: string, reason: string, status?: string}} payload
 * @returns {Promise<object>} La cita creada.
 * @throws Rechaza con 409 (vía axios) si el veterinario ya tiene una cita en ese horario.
 */
export async function createAppointment(payload) {
  const { data } = await apiClient.post('/appointments', payload);
  return data.data.appointment;
}

/**
 * @param {string} id - Id de la cita.
 * @param {object} payload - Campos a actualizar.
 * @returns {Promise<object>} La cita actualizada.
 */
export async function updateAppointment(id, payload) {
  const { data } = await apiClient.put(`/appointments/${id}`, payload);
  return data.data.appointment;
}

/** @param {string} id - Id de la cita a eliminar. */
export async function deleteAppointment(id) {
  await apiClient.delete(`/appointments/${id}`);
}
