import { useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import {
  LockKey,
  Eye,
  EyeSlash,
  ArrowRight,
  CheckCircle,
} from "@phosphor-icons/react";
import AuthLayout from "../Components/AuthLayout";
import { authApi } from "../api/auth";
import { useToast } from "../hooks/useToast";
import { formatApiError } from "../utils/errorHelpers";

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [exito, setExito] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { success, error: showError } = useToast();
  const resetToken = location.state?.resetToken || sessionStorage.getItem("fmc_reset_token") || "";
  if (!resetToken) return <Navigate to="/forgot-password" replace />;

  const validaciones = [
    { texto: "Mínimo 8 caracteres", ok: password.length >= 8 },
    { texto: "Al menos una mayúscula", ok: /[A-Z]/.test(password) },
    { texto: "Al menos un número", ok: /\d/.test(password) },
    {
      texto: "Las contraseñas coinciden",
      ok: password === confirm && confirm !== "",
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(resetToken, password, confirm);
      success("Contraseña restablecida correctamente", { duration: 3000 });
      setExito(true);
      sessionStorage.removeItem("fmc_reset_email");
      sessionStorage.removeItem("fmc_reset_token");
      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch (e) {
      const msg = formatApiError(e, { action: "restablecer la contrasena" });
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center w-full max-w-sm gap-7">
        <div className="flex items-center justify-center w-24 h-24 bg-purple-100 rounded-full">
          <LockKey size={42} weight="fill" className="text-purple-600" />
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-bold text-gray-900">Nueva Contraseña</h2>
          <p className="text-sm leading-relaxed text-gray-500">
            Crea una nueva clave segura para acceder a tu cuenta y seguir
            reportando incidentes en Morelos.
          </p>
        </div>

        {!exito ? (
          <form onSubmit={handleSubmit} className="flex flex-col w-full gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Nueva contraseña
              </label>
              <div className="flex items-center gap-3 px-4 py-3 transition-colors bg-white border-2 border-gray-200 rounded-2xl focus-within:border-purple-400">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="flex-shrink-0 text-gray-400 transition-colors hover:text-purple-500"
                >
                  {showPass ? (
                    <EyeSlash size={18} weight="fill" />
                  ) : (
                    <Eye size={18} weight="fill" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Confirmar nueva contraseña
              </label>
              <div className="flex items-center gap-3 px-4 py-3 transition-colors bg-white border-2 border-gray-200 rounded-2xl focus-within:border-purple-400">
                <input
                  type={showConfirm ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="flex-shrink-0 text-gray-400 transition-colors hover:text-purple-500"
                >
                  {showConfirm ? (
                    <EyeSlash size={18} weight="fill" />
                  ) : (
                    <Eye size={18} weight="fill" />
                  )}
                </button>
              </div>
            </div>

            {password && (
              <div className="flex flex-col gap-1">
                {validaciones.map(({ texto, ok }) => (
                  <div key={texto} className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full flex-shrink-0 transition-colors ${ok ? "bg-green-500" : "bg-gray-300"}`}
                    />
                    <span
                      className={`text-xs transition-colors ${ok ? "text-green-600" : "text-gray-400"}`}
                    >
                      {texto}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <p className="text-xs text-center text-red-500">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center w-full gap-2 py-3 text-sm font-semibold text-white transition-colors bg-purple-600 shadow-md hover:bg-purple-700 active:bg-purple-800 disabled:opacity-60 rounded-2xl shadow-purple-200"
            >
              {loading ? (
                "Actualizando..."
              ) : (
                <>
                  Actualizar Contraseña
                  <ArrowRight size={18} weight="bold" />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
              <CheckCircle size={36} weight="fill" className="text-green-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              ¡Contraseña actualizada!
            </h3>
            <p className="text-sm text-gray-500">
              Redirigiendo al inicio de sesión...
            </p>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}

export default ResetPassword;
