import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { hasModuleAccess } from "../constants/routePermissions";

/**
 * PrivateRoute: Componente guarda para rutas privadas.
 * Valida autenticación, rol y permisos de módulo.
 *
 * Props:
 *  - children: componente a renderizar si tiene acceso
 *  - requiredRoles: array de roles permitidos (opcional; si vacío, cualquier autenticado)
 *  - requiredModule: módulo específico requerido (opcional)
 */
function PrivateRoute({ children, requiredRoles, requiredModule }) {
  const { user, isInitialized } = useAuth();

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center w-screen h-screen">
        <span className="text-gray-400">Cargando...</span>
      </div>
    );
  }

  // No autenticado: redirige a login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Validar rol si está especificado
  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Validar módulo con el helper centralizado
  if (!hasModuleAccess(user, requiredModule)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default PrivateRoute;
