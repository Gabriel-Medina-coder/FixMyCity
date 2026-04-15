import { useState, useRef } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { EnvelopeSimple, CheckCircle, ArrowRight } from "@phosphor-icons/react";
import AuthLayout from "../Components/AuthLayout";
import { authApi } from "../api/auth";
import { useToast } from "../hooks/useToast";

const maskEmail = (email) => {
  if (!email) return "";
  const [user, domain] = email.split("@");
  return `${user[0]}***@${domain}`;
};

function VerifyCode() {
  const [codigo, setCodigo] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reenviad, setReenv] = useState(false);
  const inputs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { success, error: showError, info } = useToast();
  const email = location.state?.email || sessionStorage.getItem("fmc_reset_email") || "";
  if (!email) return <Navigate to="/forgot-password" replace />;

  const activeToken = sessionStorage.getItem("fmc_reset_token");
  if (activeToken) return <Navigate to="/reset-password" replace />;

  sessionStorage.setItem("fmc_reset_email", email);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const nuevo = [...codigo];
    nuevo[index] = value;
    setCodigo(nuevo);

    if (value && index < 3) inputs.current[index + 1].focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !codigo[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const codigoCompleto = codigo.join("");
    if (codigoCompleto.length < 4) {
      setError("Ingresa los 4 dígitos del código");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await authApi.verifyResetCode(email, codigoCompleto);
      const { resetToken } = res?.data ?? {};
      sessionStorage.setItem("fmc_reset_token", resetToken);
      success("Código validado correctamente", { duration: 2000 });
      navigate("/reset-password", { state: { resetToken }, replace: true });
    } catch (e) {
      const msg = e.message || "Código inválido";
      setError(msg);
      if (e.code === "IDENTITY_VERIFICATION_FAILED") {
        showError(msg, { duration: 3000 });
        setTimeout(() => {
          sessionStorage.removeItem("fmc_reset_email");
          navigate("/login", { replace: true });
        }, 3000);
      } else {
        showError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReenviar = async () => {
    setReenv(true);
    try {
      await authApi.forgotPassword(email);
      info("Código reenviado a tu correo", { duration: 3000 });
    } finally {
      setTimeout(() => setReenv(false), 3000);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center w-full max-w-sm gap-8">
        <div className="flex items-center justify-center w-24 h-24 bg-purple-100 rounded-full">
          <EnvelopeSimple size={42} weight="fill" className="text-purple-600" />
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-xl font-bold text-gray-900">Revisa tu correo</h2>
          <p className="text-sm leading-relaxed text-gray-500">
            Hemos enviado un código de seguridad de 4 dígitos a{" "}
            <span className="font-bold text-gray-800">{maskEmail(email)}</span>
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col items-center w-full gap-6"
        >
          <div className="flex gap-4">
            {codigo.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputs.current[i] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className={`w-16 h-16 text-center text-2xl font-bold rounded-2xl border-2 bg-white
                  focus:outline-none transition-colors
                  ${
                    digit
                      ? "border-purple-500 text-purple-700"
                      : "border-gray-200 text-gray-800"
                  } focus:border-purple-500`}
              />
            ))}
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading || codigo.join("").length < 4}
            className="flex items-center justify-center w-full gap-2 py-3 text-sm font-semibold text-white transition-colors bg-purple-600 shadow-md hover:bg-purple-700 disabled:opacity-50 rounded-2xl shadow-purple-200"
          >
            {loading ? (
              "Verificando..."
            ) : (
              <>
                {" "}
                Continuar <CheckCircle size={18} weight="fill" />{" "}
              </>
            )}
          </button>
        </form>

        <p className="text-sm text-gray-500">
          ¿Ya la recordaste?{" "}
          <button
            onClick={() => { sessionStorage.removeItem("fmc_reset_email"); navigate("/login", { replace: true }); }}
            className="font-semibold text-purple-600 transition-colors hover:text-purple-800"
          >
            Volver al Login
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}

export default VerifyCode;
