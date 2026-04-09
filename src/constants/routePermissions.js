/**
 * Matriz central de permisos por ruta.
 * Define qué roles y módulos son necesarios para acceder a cada ruta.
 */

export const ROLES = {
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
};

export const MODULES = {
  REPORTES: "Reportes",
  CUADRILLAS: "Cuadrillas",
  USUARIOS: "Usuarios",
};

const MODULE_ALIAS_MAP = Object.values(MODULES).reduce((acc, moduleName) => {
  acc[moduleName.toLowerCase()] = moduleName;
  return acc;
}, {});

function resolveRawModuleName(moduleItem) {
  if (typeof moduleItem === "string") return moduleItem;
  if (!moduleItem || typeof moduleItem !== "object") return "";
  return moduleItem.name || moduleItem.moduleName || moduleItem.module || "";
}

export function normalizeModuleName(moduleName) {
  return String(moduleName || "").trim().toLowerCase();
}

export function normalizeUserModules(modules) {
  if (!Array.isArray(modules)) return [];

  const canonicalModules = modules
    .map(resolveRawModuleName)
    .map((moduleName) => moduleName.trim())
    .filter(Boolean)
    .map((moduleName) => MODULE_ALIAS_MAP[normalizeModuleName(moduleName)] || moduleName);

  return [...new Set(canonicalModules)];
}

export function hasModuleAccess(user, requiredModule) {
  if (!requiredModule) return true;
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;

  const requiredNormalized = normalizeModuleName(requiredModule);
  const userModules = normalizeUserModules(user.modules);
  return userModules.some((moduleName) => normalizeModuleName(moduleName) === requiredNormalized);
}

/**
 * Reglas de acceso por ruta.
 * - `requiredRoles`: array de roles permitidos (si vacío, cualquier rol autenticado)
 * - `requiredModule`: módulo específico requerido (si SUPER_ADMIN, se omite validación)
 */
export const ROUTE_PERMISSIONS = {
  // Rutas públicas (sin autenticación)
  "/login": { isPublic: true },
  "/forgot-password": { isPublic: true },
  "/verify-code": { isPublic: true },
  "/reset-password": { isPublic: true },

  // Rutas privadas - Dashboard (solo autenticado)
  "/dashboard": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },

  // Rutas privadas - Reportes
  "/reportes": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.REPORTES,
  },
  "/reportes/:id": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.REPORTES,
  },

  // Rutas privadas - Cuadrillas
  "/cuadrillas": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.CUADRILLAS,
  },
  "/cuadrillas/:id": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.CUADRILLAS,
  },
  "/cuadrillas/:id/editar": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.CUADRILLAS,
  },
  "/cuadrillas/nueva": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.CUADRILLAS,
  },

  // Rutas privadas - Notificaciones (todos los roles autenticados)
  "/notificaciones": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },

  // Rutas privadas - Usuarios
  "/usuarios": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.USUARIOS,
  },
  "/usuarios/:id": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.USUARIOS,
  },
  "/usuarios/nuevo": {
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
    requiredModule: MODULES.USUARIOS,
  },

  // Ruta de acceso denegado
  "/unauthorized": { isPublic: true },
};

/**
 * Función auxiliar para verificar si un usuario puede acceder a una ruta.
 * @param {Object} user - Usuario autenticado { role, modules }
 * @param {Object} routeRule - Regla de la ruta desde ROUTE_PERMISSIONS
 * @returns {boolean} true si tiene acceso
 */
export function canAccessRoute(user, routeRule) {
  if (!routeRule) return false;

  // Ruta pública (sin requerir autenticación)
  if (routeRule.isPublic) return true;

  // Sin usuario autenticado, no puede entrar
  if (!user) return false;

  // Validar rol
  if (routeRule.requiredRoles && !routeRule.requiredRoles.includes(user.role)) {
    return false;
  }

  return hasModuleAccess(user, routeRule.requiredModule);
}

/**
 * Obtener lista de módulos accesibles para el menú.
 * @param {Object} user - Usuario autenticado
 * @returns {Array} Array de nombres de módulos permitidos
 */
export function getAccessibleModules(user) {
  if (!user) return [];

  // SUPER_ADMIN ve todos
  if (user.role === ROLES.SUPER_ADMIN) {
    return Object.values(MODULES);
  }

  // ADMIN ve solo sus módulos asignados
  return normalizeUserModules(user.modules);
}

