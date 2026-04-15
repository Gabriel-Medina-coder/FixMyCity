import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useToast } from "../hooks/useToast";
import { formatApiError } from "../utils/errorHelpers";
import { LockKey, User, Eye, EyeSlash } from "@phosphor-icons/react";
import loginImage from "../assets/LoginImage.svg";
import nombreStarSoft from "../assets/StarSoftName.png";
import logoStarSoft from "../assets/StarSoft.png";
import logoFMC from "../assets/fixMycityPositivo.png";
import { Link } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { success, error: showError, warning } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      success("¡Sesión iniciada correctamente!");
      navigate("/dashboard");
    } catch (err) {
      const errorMsg = formatApiError(err, { action: "iniciar sesion" });
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Mostrar advertencia si fue redirigido por sesión expirada
  const reason = location.state?.reason;
  useEffect(() => {
    if (reason === "session_expired") {
      warning("Tu sesión expiró. Por favor, inicia sesión de nuevo.");
    }
  }, [reason, warning]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 min-h-screen bg-[#EFEFEF] w-full">
      <div className="flex flex-col items-center justify-center gap-8 px-8 py-12">
        <div className="flex justify-center">
          <img src={logoFMC} className="w-60" alt="FixMyCity logo" />
        </div>

        <h1 className="text-4xl font-black tracking-tight text-gray-900">
          ¡Bienvenido!
        </h1>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col w-full max-w-full gap-5"
        >
          <div className="flex flex-col gap-2">
            <div className="flex flex-row items-center gap-2">
              <User size={22} weight="fill" className="text-gray-800" />
              <label className="text-sm font-medium text-gray-800">
                Usuario *
              </label>
            </div>
            <input
              type="text"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-5 py-3 text-sm text-gray-600 placeholder-gray-400 transition-colors bg-transparent border-2 rounded-full border-[#A14DA0] focus:outline-none focus:border-[#7E1F86]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-row items-center gap-2">
              <LockKey size={22} weight="fill" className="text-gray-800" />
              <label className="text-sm font-medium text-gray-800">
                Contraseña *
              </label>
            </div>
            <div className="flex items-center w-full border-2 border-[#A14DA0] rounded-full focus-within:border-[#7E1F86] transition-colors overflow-hidden">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="flex-1 px-5 py-3 text-sm text-gray-600 placeholder-gray-400 bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="pr-4 text-gray-400 transition-colors hover:text-[#A14DA0]"
              >
                {showPassword ? <EyeSlash size={18} weight="fill" /> : <Eye size={18} weight="fill" />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-center text-red-500">{error}</p>}

          <input
            type="submit"
            value={loading ? "Iniciando sesión..." : "Iniciar sesión"}
            disabled={loading}
            className="w-full py-3 text-base font-semibold text-white transition-colors rounded-full shadow-md cursor-pointer bg-[#A14DA0] hover:bg-[#7E1F86] active:bg-[#7E1F86] disabled:opacity-60"
          />
        </form>

        <div className="flex flex-col w-full max-w-lg gap-4">
          <hr className="border-gray-400" />
          <Link
            to="/forgot-password"
            replace
            className="text-sm font-medium text-center text-[#A14DA0] transition-colors hover:text-[#7E1F86]"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>

      <div className="relative flex-col hidden md:flex">
        <div className="absolute z-10 flex flex-row items-center gap-2 top-6 right-6">
          <img src={nombreStarSoft} className="w-20 h-20" alt="StarSoft name" />
          <img src={logoStarSoft} className="w-10 h-10" alt="StarSoft logo" />
        </div>
        <div className="flex items-center justify-center flex-1 p-8 pt-20">
          <img
            src={loginImage}
            className="object-contain w-full h-full"
            alt="Login illustration"
          />
        </div>
      </div>
    </div>
  );
}

export default Login;
