import apiClient from './apiClient';

/**
 * Autentica con email/contraseña.
 *
 * @param {{email: string, password: string}} credentials
 * @returns {Promise<{user: object, token: string}>}
 */
export async function login({ email, password }) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data.data;
}

/**
 * Auto-registro público de dueños. El backend ignora cualquier `role`
 * enviado sin un admin autenticado detrás, así que aquí nunca se manda.
 *
 * @param {{name: string, email: string, password: string, phone?: string}} data
 * @returns {Promise<{user: object, token: string}>}
 */
export async function register({ name, email, password, phone }) {
  const { data } = await apiClient.post('/auth/register', { name, email, password, phone });
  return data.data;
}

/**
 * Crear staff (veterinario/recepcionista/admin). Usa el mismo endpoint de
 * registro, pero como quien llama es un admin autenticado, el backend sí
 * respeta el `role` enviado. Ver users.controller.js / auth.service.js.
 *
 * Nota: llamar directo a este service (no al hook `useAuth`) para no
 * pisar la sesión de quien está creando la cuenta con la del staff nuevo.
 *
 * @param {{name: string, email: string, password: string, phone?: string, role: string}} data
 * @returns {Promise<{user: object, token: string}>}
 */
export async function createStaff({ name, email, password, phone, role }) {
  const { data } = await apiClient.post('/auth/register', { name, email, password, phone, role });
  return data.data;
}

/**
 * Trae el perfil del usuario dueño del token actual.
 *
 * @returns {Promise<object>} El usuario autenticado.
 */
export async function getMe() {
  const { data } = await apiClient.get('/auth/me');
  return data.data.user;
}
