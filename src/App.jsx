import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext.jsx";
import PrivateRoute from "./Components/PrivateRoute";
import PublicRoute from "./Components/PublicRoute";
import { MODULES, ROLES } from "./constants/routePermissions";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Reportes from "./pages/Reportes";
import Cuadrillas from "./pages/Cuadrillas";
import Notificaciones from "./pages/Notificaciones";
import Usuarios from "./pages/Usuarios";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyCode from "./pages/VerifyCode";
import ResetPassword from "./pages/ResetPassword";
import ReporteDetalle from "./pages/ReporteDetalle";
import CuadrillaDetalle from "./pages/CuadrillaDetalle";
import EditarCuadrilla from "./pages/EditarCuadrilla";
import UsuarioDetalle from "./pages/UsuarioDetalle";
import RegistrarAdmin from "./pages/RegistrarAdmin";
import RegistrarCuadrilla from "./pages/RegistrarCuadrilla";
import Unauthorized from "./pages/Unauthorized";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          richColors
          closeButton
          theme="light"
          expand
        />
        <Routes>
          {/* Rutas públicas — Autenticación */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPassword />
              </PublicRoute>
            }
          />
          <Route
            path="/verify-code"
            element={
              <PublicRoute>
                <VerifyCode />
              </PublicRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <PublicRoute>
                <ResetPassword />
              </PublicRoute>
            }
          />

          {/* Ruta de acceso denegado */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Rutas privadas — Dashboard (solo autenticado) */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
              >
                <Dashboard />
              </PrivateRoute>
            }
          />

          {/* Rutas privadas — Reportes (requiere módulo Reportes) */}
          <Route
            path="/reportes"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.REPORTES}
              >
                <Reportes />
              </PrivateRoute>
            }
          />
          <Route
            path="/reportes/:id"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.REPORTES}
              >
                <ReporteDetalle />
              </PrivateRoute>
            }
          />

          {/* Rutas privadas — Cuadrillas (requiere módulo Cuadrillas) */}
          <Route
            path="/cuadrillas"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.CUADRILLAS}
              >
                <Cuadrillas />
              </PrivateRoute>
            }
          />
          <Route
            path="/cuadrillas/:id"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.CUADRILLAS}
              >
                <CuadrillaDetalle />
              </PrivateRoute>
            }
          />
          <Route
            path="/cuadrillas/:id/editar"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.CUADRILLAS}
              >
                <EditarCuadrilla />
              </PrivateRoute>
            }
          />
          <Route
            path="/cuadrillas/nueva"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.CUADRILLAS}
              >
                <RegistrarCuadrilla />
              </PrivateRoute>
            }
          />

          {/* Rutas privadas — Notificaciones (todos los roles autenticados) */}
          <Route
            path="/notificaciones"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
              >
                <Notificaciones />
              </PrivateRoute>
            }
          />

          {/* Rutas privadas — Usuarios (requiere módulo Usuarios) */}
          <Route
            path="/usuarios"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.USUARIOS}
              >
                <Usuarios />
              </PrivateRoute>
            }
          />
          <Route
            path="/usuarios/:id"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.USUARIOS}
              >
                <UsuarioDetalle />
              </PrivateRoute>
            }
          />
          <Route
            path="/usuarios/nuevo"
            element={
              <PrivateRoute
                requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                requiredModule={MODULES.USUARIOS}
              >
                <RegistrarAdmin />
              </PrivateRoute>
            }
          />

          {/* Ruta por defecto → redirige al login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
