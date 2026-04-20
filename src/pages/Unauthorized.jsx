import { useNavigate } from "react-router-dom";
import { Warning } from "@phosphor-icons/react";

/**
 * Página de acceso denegado.
 * Se muestra cuando el usuario intenta acceder a una ruta sin permisos.
 */
function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center w-screen h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-red-100 rounded-full">
            <Warning size={64} className="text-red-600" weight="fill" />
          </div>
        </div>
        <h1 className="mb-2 text-4xl font-bold text-gray-900">Acceso Denegado</h1>
        <p className="max-w-md mb-8 text-gray-600">
          No tienes permisos para acceder a esta sección. Si crees que es un error,
          contacta al administrador.
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2 font-semibold text-white transition-colors bg-purple-600 rounded-lg hover:bg-purple-700"
        >
          Volver al Dashboard
        </button>
      </div>
    </div>
  );
}

export default Unauthorized;