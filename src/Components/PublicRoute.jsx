import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * PublicRoute: Componente guarda para rutas públicas.
 * Si el usuario ya está autenticado, redirige a /dashboard.
 * Si no, permite acceder al componente.
 */
function PublicRoute({ children }) {
  const { user, isInitialized } = useAuth();

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center w-screen h-screen">
        <span className="text-gray-400">Cargando...</span>
      </div>
    );
  }

  // Si ya está autenticado, redirige a dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Si no está autenticado, deja entrar
  return children;
}

export default PublicRoute;

