import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

/**
 * Instancia única de axios para toda la app. Ningún componente ni
 * service debería importar `axios` directo — siempre pasan por esta
 * instancia, para que el JWT y el manejo de 401 sean consistentes.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

/** Adjunta el JWT de la sesión actual (si hay una) a cada request saliente. */
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Ante cualquier `401` (token inválido/expirado o cuenta desactivada),
 * limpia la sesión local y redirige a `/login`. Cualquier otro error se
 * reenvía tal cual para que cada caller decida cómo mostrarlo.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      useAuthStore.getState().logout();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Extrae un mensaje legible de un error de axios, priorizando el mensaje
 * que devuelve el backend (`{ success: false, message }`) sobre mensajes
 * genéricos de red.
 *
 * @param {import('axios').AxiosError} error - Error capturado de una llamada a `apiClient`.
 * @returns {string} Mensaje listo para mostrar en un toast.
 */
export function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    'Ocurrió un error inesperado. Intenta de nuevo.'
  );
}

/**
 * Extrae los errores de validación por campo que devuelve express-validator
 * a través de validate.middleware.js: [{ field, message }].
 *
 * @param {import('axios').AxiosError} error - Error capturado de una llamada a `apiClient`.
 * @returns {{field: string, message: string}[]} Lista de errores por campo (vacía si el error no es de validación).
 */
export function getFieldErrors(error) {
  return error.response?.data?.errors || [];
}

export default apiClient;
