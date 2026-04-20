import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
 import { AuthProvider } from "./context/AuthContext.jsx";
import PrivateRoute from "./Components/PrivateRoute";
import PublicRoute from "./Components/PublicRoute";
import { MODULES, ROLES } from "./constants/routePermissions";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Reportes = lazy(() => import("./pages/Reportes"));
const Cuadrillas = lazy(() => import("./pages/Cuadrillas"));
const Notificaciones = lazy(() => import("./pages/Notificaciones"));
const Usuarios = lazy(() => import("./pages/Usuarios"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const VerifyCode = lazy(() => import("./pages/VerifyCode"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const ReporteDetalle = lazy(() => import("./pages/ReporteDetalle"));
const CuadrillaDetalle = lazy(() => import("./pages/CuadrillaDetalle"));
const EditarCuadrilla = lazy(() => import("./pages/EditarCuadrilla"));
const UsuarioDetalle = lazy(() => import("./pages/UsuarioDetalle"));
const RegistrarAdmin = lazy(() => import("./pages/RegistrarAdmin"));
const RegistrarCuadrilla = lazy(() => import("./pages/RegistrarCuadrilla"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const Perfil = lazy(() => import("./pages/Perfil"));

function RouteFallback() {
  return (
    <div className="flex items-center justify-center w-screen h-screen bg-[#EFEFEF]">
      <span className="text-sm text-gray-500">Cargando pantalla...</span>
    </div>
  );
}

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
        <Suspense fallback={<RouteFallback />}>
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

            {/* Perfil — disponible para todos los roles autenticados */}
            <Route
              path="/perfil"
              element={
                <PrivateRoute
                  requiredRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}
                >
                  <Perfil />
                </PrivateRoute>
              }
            />

            {/* Ruta por defecto → redirige al login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
