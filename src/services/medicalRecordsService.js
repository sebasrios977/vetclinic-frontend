import apiClient from './apiClient';

/**
 * Lista registros médicos (el backend filtra a "solo los de mis mascotas" si el usuario es dueño).
 *
 * @param {{pet?: string}} [filters={}]
 * @returns {Promise<object[]>}
 */
export async function getMedicalRecords(filters = {}) {
  const { data } = await apiClient.get('/medical-records', { params: filters });
  return data.data.records;
}

/**
 * @param {string} id - Id del registro médico.
 * @returns {Promise<object>}
 */
export async function getMedicalRecordById(id) {
  const { data } = await apiClient.get(`/medical-records/${id}`);
  return data.data.record;
}

/**
 * @param {object} payload - `{ pet, appointment?, reason, diagnosis, treatment?, weight?, temperature?, notes?, prescriptions? }`.
 * @returns {Promise<object>} El registro creado.
 */
export async function createMedicalRecord(payload) {
  const { data } = await apiClient.post('/medical-records', payload);
  return data.data.record;
}

/**
 * @param {string} id - Id del registro médico.
 * @param {object} payload - Campos a actualizar.
 * @returns {Promise<object>} El registro actualizado.
 */
export async function updateMedicalRecord(id, payload) {
  const { data } = await apiClient.put(`/medical-records/${id}`, payload);
  return data.data.record;
}

/** @param {string} id - Id del registro médico a eliminar. */
export async function deleteMedicalRecord(id) {
  await apiClient.delete(`/medical-records/${id}`);
}
