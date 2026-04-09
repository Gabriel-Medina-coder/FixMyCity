import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./Components/PrivateRoute";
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

function App() {
  useEffect(() => {
  }, [])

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
          {/* Ruta pública — Login */}
          <Route path="/login" element={<Login />} />

          {/* Ruta privada — Dashboard (requiere autenticación) */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          {/* Ruta por defecto → redirige al login */}
          <Route path="*" element={<Navigate to="/login" replace />} />

          {/*Ruta de reportes*/}
          <Route
            path="/reportes"
            element={
              <PrivateRoute>
                {" "}
                <Reportes />
              </PrivateRoute>
            }
          />
          {/*Ruta para las cuadrillas*/}
          <Route
            path="/cuadrillas"
            element={
              <PrivateRoute>
                <Cuadrillas />
              </PrivateRoute>
            }
          />
          {/*Ruta de notificaciones*/}
          <Route
            path="/notificaciones"
            element={
              <PrivateRoute>
                <Notificaciones />
              </PrivateRoute>
            }
          />
          {/*Ruta de usuarios*/}
          <Route
            path="/usuarios"
            element={
              <PrivateRoute>
                <Usuarios />
              </PrivateRoute>
            }
          />

          {/*Ruta de olvidaste contraseña */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-code" element={<VerifyCode />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/*Detalle de los reportes */}
          <Route
            path="/reportes/:id"
            element={
              <PrivateRoute>
                <ReporteDetalle />
              </PrivateRoute>
            }
          />

          {/* Detalle cuadrillas*/}
          <Route
            path="/cuadrillas/:id"
            element={
              <PrivateRoute>
                <CuadrillaDetalle />
              </PrivateRoute>
            }
          />

          {/*Ediar Cuadrilla*/}
          <Route
            path="/cuadrillas/:id/editar"
            element={
              <PrivateRoute>
                <EditarCuadrilla />
              </PrivateRoute>
            }
          />

          {/*Detalle usuario*/}
          <Route
            path="/usuarios/:id"
            element={
              <PrivateRoute>
                <UsuarioDetalle />
              </PrivateRoute>
            }
          />

          {/*Registrar admin*/}
          <Route
            path="/usuarios/nuevo"
            element={
              <PrivateRoute>
                <RegistrarAdmin />
              </PrivateRoute>
            }
          />

          {/*Registrar cuadrillas*/}
          <Route
            path="/cuadrillas/nueva"
            element={
              <PrivateRoute>
                <RegistrarCuadrilla />
              </PrivateRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
