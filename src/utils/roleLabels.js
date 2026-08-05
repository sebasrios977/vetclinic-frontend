export const ROLE_LABELS = {
  admin: 'Administrador',
  veterinario: 'Veterinario',
  recepcionista: 'Recepcionista',
  dueño: 'Dueño',
};

/**
 * @param {string} role - Rol crudo del backend (`admin`, `veterinario`, etc.).
 * @returns {string} Etiqueta legible en español, o el rol tal cual si no está mapeado.
 */
export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role;
}

/** Color de Badge (ver components/ui/Badge.jsx) asociado a cada rol. */
export const ROLE_BADGE_COLOR = {
  admin: 'brand',
  veterinario: 'green',
  recepcionista: 'amber',
  dueño: 'slate',
};
