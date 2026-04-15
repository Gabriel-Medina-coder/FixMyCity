import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Envelope, ArrowRight, LockKeyOpen } from "@phosphor-icons/react";
import AuthLayout from "../Components/AuthLayout";
import { authApi } from "../api/auth";
import { useToast } from "../hooks/useToast";
import { formatApiError } from "../utils/errorHelpers";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  // Si el flujo ya inició, redirige a la página correcta
  const activeToken = sessionStorage.getItem("fmc_reset_token");
  const activeEmail = sessionStorage.getItem("fmc_reset_email");
  if (activeToken) return <Navigate to="/reset-password" replace />;
  if (activeEmail) return <Navigate to="/verify-code" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      success("Revisa tu correo para continuar", { duration: 3000 });
      navigate("/verify-code", { state: { email }, replace: true });
    } catch (e) {
      const msg = formatApiError(e, { action: "enviar el correo de recuperacion" });
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center w-full max-w-sm gap-8">
        <div className="flex items-center justify-center w-24 h-24 bg-purple-100 rounded-full">
          <LockKeyOpen size={42} weight="fill" className="text-[#A14DA0]" />
        </div>

        <p className="text-sm leading-relaxed text-center text-gray-600">
          Introduce el correo electrónico asociado a tu cuenta para recibir las
          instrucciones de recuperación.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col w-full gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">
              Correo electrónico
            </label>
            <div className="flex items-center gap-3 px-4 py-3 transition-colors bg-white border border-gray-200 shadow-sm rounded-2xl focus-within:border-[#A14DA0]">
              <Envelope
                size={18}
                weight="fill"
                className="flex-shrink-0 text-[#A14DA0]"
              />
              <input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-sm text-center text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center w-full gap-2 py-3 text-sm font-semibold text-white transition-colors bg-[#A14DA0] shadow-md hover:bg-[#A14DA0] disabled:opacity-60 rounded-2xl shadow-purple-200"
          >
            {loading ? (
              "Enviando..."
            ) : (
              <>
                {" "}
                Continuar <ArrowRight size={18} weight="bold" />{" "}
              </>
            )}
          </button>
        </form>

        <p className="text-sm text-gray-500">
          ¿Ya la recordaste?{" "}
          <button
            onClick={() => navigate("/login", { replace: true })}
            className="font-semibold text-[#A14DA0] transition-colors hover:text-[#A14DA0]"
          >
            Volver al Login
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}

export default ForgotPassword;
