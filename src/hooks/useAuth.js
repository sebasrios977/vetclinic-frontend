import { useAuthStore } from '../store/useAuthStore';
import * as authService from '../services/authService';

/**
 * Shortcut sobre useAuthStore: además de exponer el estado, orquesta las
 * llamadas a authService (login/register) y guarda la sesión resultante.
 * Los componentes usan este hook, nunca authService directamente.
 */
export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const hasRole = useAuthStore((state) => state.hasRole);
  const storeLogin = useAuthStore((state) => state.login);
  const storeLogout = useAuthStore((state) => state.logout);
  const setUser = useAuthStore((state) => state.setUser);

  /**
   * Autentica y guarda la sesión resultante en el store.
   *
   * @param {{email: string, password: string}} credentials
   * @returns {Promise<object>} El usuario autenticado.
   */
  async function login(credentials) {
    const { user, token } = await authService.login(credentials);
    storeLogin({ user, token });
    return user;
  }

  /**
   * Auto-registro como dueño y guarda la sesión resultante en el store.
   *
   * @param {{name: string, email: string, password: string, phone?: string}} payload
   * @returns {Promise<object>} El usuario recién creado.
   */
  async function register(payload) {
    const { user, token } = await authService.register(payload);
    storeLogin({ user, token });
    return user;
  }

  /** Limpia la sesión local (sin llamada al backend). */
  function logout() {
    storeLogout();
  }

  /**
   * Vuelve a pedir el perfil del usuario actual al backend y actualiza el
   * store (ej. después de que un admin le cambia el rol a alguien que
   * sigue logueado).
   *
   * @returns {Promise<object>} El usuario actualizado.
   */
  async function refreshUser() {
    const freshUser = await authService.getMe();
    setUser(freshUser);
    return freshUser;
  }

  return {
    user,
    token,
    isAuthenticated: Boolean(token),
    hasRole,
    login,
    register,
    logout,
    refreshUser,
  };
}
