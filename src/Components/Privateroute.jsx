import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function PrivateRoute({ children }) {
  const { user, isInitialized } = useAuth();

  if (!isInitialized) {
    return <div className="flex items-center justify-center w-screen h-screen">
      <span className="text-gray-400">Cargando...</span>
    </div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default PrivateRoute;
