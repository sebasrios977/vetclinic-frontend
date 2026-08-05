import apiClient from './apiClient';

/**
 * Lista mascotas (el backend filtra a "solo las propias" si el usuario es dueño).
 *
 * @param {{owner?: string}} [filters={}]
 * @returns {Promise<object[]>}
 */
export async function getPets(filters = {}) {
  const { data } = await apiClient.get('/pets', { params: filters });
  return data.data.pets;
}

/**
 * @param {string} id - Id de la mascota.
 * @returns {Promise<object>}
 */
export async function getPetById(id) {
  const { data } = await apiClient.get(`/pets/${id}`);
  return data.data.pet;
}

/**
 * Catálogo de razas válidas por especie, para poblar el `<select>` de raza en `PetForm`.
 *
 * @returns {Promise<Record<string, string[]>>}
 */
export async function getBreeds() {
  const { data } = await apiClient.get('/pets/breeds');
  return data.data.breeds;
}

/**
 * @param {object} payload - `{ name, species, breed?, birthDate?, weight?, photoUrl?, owner }`.
 * @returns {Promise<object>} La mascota creada.
 */
export async function createPet(payload) {
  const { data } = await apiClient.post('/pets', payload);
  return data.data.pet;
}

/**
 * @param {string} id - Id de la mascota.
 * @param {object} payload - Campos a actualizar.
 * @returns {Promise<object>} La mascota actualizada.
 */
export async function updatePet(id, payload) {
  const { data } = await apiClient.put(`/pets/${id}`, payload);
  return data.data.pet;
}

/** @param {string} id - Id de la mascota a eliminar. */
export async function deletePet(id) {
  await apiClient.delete(`/pets/${id}`);
}

/**
 * @param {string} id - Id de la mascota.
 * @param {{name: string, dateApplied: string, nextDueDate?: string}} vaccination
 * @returns {Promise<object>} La mascota con la vacuna ya agregada.
 */
export async function addVaccination(id, vaccination) {
  const { data } = await apiClient.post(`/pets/${id}/vaccinations`, vaccination);
  return data.data.pet;
}

/**
 * @param {string} id - Id de la mascota.
 * @param {number} [days] - Horizonte en días (default del backend: 30).
 * @returns {Promise<{pet: object, upcoming: object[]}>}
 */
export async function getUpcomingVaccinations(id, days) {
  const { data } = await apiClient.get(`/pets/${id}/vaccinations/upcoming`, {
    params: days ? { days } : {},
  });
  return data.data;
}
