import apiClient from './apiClient';

/**
 * Solo admin. Lista completa de usuarios (staff + dueños).
 *
 * @param {{role?: string, active?: boolean}} [filters={}]
 * @returns {Promise<object[]>}
 */
export async function getUsers(filters = {}) {
  const { data } = await apiClient.get('/users', { params: filters });
  return data.data.users;
}

/**
 * Solo admin/recepcionista. Lista acotada de dueños para el picker de PetForm.
 *
 * @returns {Promise<object[]>}
 */
export async function getOwners() {
  const { data } = await apiClient.get('/users/owners');
  return data.data.owners;
}

/**
 * Admin/recepcionista/veterinario. Lista acotada para el picker de AppointmentForm.
 *
 * @returns {Promise<object[]>}
 */
export async function getVeterinarians() {
  const { data } = await apiClient.get('/users/veterinarians');
  return data.data.veterinarians;
}

/**
 * Solo admin.
 *
 * @param {string} id - Id del usuario.
 * @returns {Promise<object>}
 */
export async function getUserById(id) {
  const { data } = await apiClient.get(`/users/${id}`);
  return data.data.user;
}

/**
 * name, phone, role, active — nunca email ni password (el backend los
 * ignora en este endpoint por diseño, ver users.service.js).
 *
 * @param {string} id - Id del usuario.
 * @param {{name?: string, phone?: string, role?: string, active?: boolean}} payload
 * @returns {Promise<object>} El usuario actualizado.
 */
export async function updateUser(id, payload) {
  const { data } = await apiClient.put(`/users/${id}`, payload);
  return data.data.user;
}

/**
 * Atajo de `updateUser` para activar/desactivar una cuenta.
 *
 * @param {string} id - Id del usuario.
 * @param {boolean} active - `false` desactiva la cuenta (bloquea login y revoca la sesión).
 * @returns {Promise<object>} El usuario actualizado.
 */
export async function setUserActive(id, active) {
  return updateUser(id, { active });
}

/** @param {string} id - Id del usuario a eliminar. */
export async function deleteUser(id) {
  await apiClient.delete(`/users/${id}`);
}
