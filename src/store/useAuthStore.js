import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Estado de sesión. Solo persiste `user` (ya sanitizado por el backend,
 * nunca incluye password) y `token` — nada más se guarda en localStorage.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      /** Guarda la sesión (usuario + JWT) tras un login/registro exitoso. */
      login: ({ user, token }) => set({ user, token }),
      /** Actualiza solo los datos del usuario, sin tocar el token (ej. tras `GET /auth/me`). */
      setUser: (user) => set({ user }),
      /** Limpia la sesión local. No llama al backend (no hay "logout" server-side con JWT). */
      logout: () => set({ user: null, token: null }),

      /** @returns {boolean} `true` si hay un token guardado. */
      isAuthenticated: () => Boolean(get().token),

      /**
       * @param {...string} roles - Roles a chequear.
       * @returns {boolean} `true` si el rol del usuario actual está entre `roles`.
       */
      hasRole: (...roles) => {
        const role = get().user?.role;
        return Boolean(role) && roles.includes(role);
      },
    }),
    {
      name: 'vetclinic-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
