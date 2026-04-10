import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft, UsersThree, Eye, EyeSlash, SquaresFour, Warning,
  UsersThree as UsersIcon, EnvelopeSimpleOpen, X,
} from "@phosphor-icons/react";
import { usuariosApi } from "../api/usuarios";
import { modulosApi } from "../api/modulos";
import { useToast } from "../hooks/useToast";
import { MUNICIPIOS_MORELOS } from "../constants/municipios";

const ICON_MAP = {
  dashboard:       SquaresFour,
  reportes:        Warning,
  cuadrillas:      UsersIcon,
  notificaciones:  EnvelopeSimpleOpen,
  usuarios:        UsersThree,
};

function iconoPorNombre(name = "") {
  const key = name.toLowerCase();
  return Object.entries(ICON_MAP).find(([k]) => key.includes(k))?.[1] ?? SquaresFour;
}

function ConfirmModal({ mensaje, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button onClick={onCancel} className="absolute text-gray-400 top-4 right-4 hover:text-gray-600">
          <X size={20} weight="bold" />
        </button>
        <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
          <Warning size={32} weight="fill" className="text-yellow-500" />
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-xl font-bold text-gray-900">¿Salir sin guardar?</h2>
          <p className="text-sm text-gray-500">{mensaje}</p>
        </div>
        <div className="flex w-full gap-3">
          <button onClick={onCancel} className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50">
            Cancelar
          </button>
          <button onClick={onConfirm} className="flex-1 py-3 text-sm font-semibold text-white bg-red-500 shadow-md rounded-2xl hover:bg-red-600">
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}

function RegistrarAdmin() {
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const [firstName, setFirstName]   = useState("");
  const [lastName, setLastName]     = useState("");
  const [username, setUsername]     = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [municipality, setMunicipality] = useState("");
  const [showPass, setShowPass]     = useState(false);
  const [modulos, setModulos]               = useState([]);
  const [modulosDisponibles, setModulosDisponibles] = useState([]);
  const [error, setError]           = useState("");
  const [guardando, setGuardando]   = useState(false);
  const [modalSalir, setModalSalir] = useState(false);
  const [pendingNav, setPendingNav] = useState(null);

  const hayCambios = !!(firstName || lastName || username || email || password || municipality || modulos.length > 0);

  useEffect(() => {
    modulosApi.getAll()
      .then((res) => {
        const lista = (res?.data ?? []).map((m) => ({
          id: m.id,
          label: m.name,
          icono: iconoPorNombre(m.name),
        }));
        setModulosDisponibles(lista);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e) => { if (hayCambios) e.preventDefault(); };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hayCambios]);

  const navegarSeguro = (ruta) => {
    if (hayCambios) { setPendingNav(ruta); setModalSalir(true); }
    else navigate(ruta);
  };

  const toggleModulo = (id) => {
    setModulos((prev) => prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !username || !email || !password || !municipality) {
      setError("Todos los campos son obligatorios");
      return;
    }
    if (modulos.length === 0) {
      setError("Selecciona al menos un módulo");
      return;
    }
    setError("");
    setGuardando(true);
    try {
      await usuariosApi.registerAdmin({
        firstName,
        lastName,
        username,
        email,
        password,
        municipality,
        moduleIds: modulos,
      });
      success("Administrador registrado correctamente");
      navigate("/usuarios");
    } catch (e) {
      const msg = e.message;
      setError(msg);
      showError(msg);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <MainContainer>
        <div className="flex flex-col gap-6 overflow-x-hidden overflow-y-auto max-h-[75vh] rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navegarSeguro("/usuarios")} disabled={guardando} className="text-gray-700 transition-colors hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed">
              <ArrowLeft size={26} weight="bold" />
            </button>
            <UsersThree size={26} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">Registrar administrador</h1>
          </div>

          <div className="relative flex flex-col w-full gap-6 p-8 bg-white shadow-sm rounded-2xl">
            {guardando && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-sm rounded-2xl">
                <div className="w-10 h-10 border-4 border-purple-300 border-t-purple-600 rounded-full animate-spin" />
                <p className="text-sm font-semibold text-purple-700">Registrando administrador...</p>
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[
                { label: "Nombre *",   value: firstName, set: setFirstName, placeholder: "Nombre" },
                { label: "Apellido *", value: lastName,  set: setLastName,  placeholder: "Apellido" },
                { label: "Usuario *",  value: username,  set: setUsername,  placeholder: "nombre_usuario" },
              ].map(({ label, value, set, placeholder }) => (
                <div key={label} className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-700">{label}</label>
                  <input
                    type="text"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => set(e.target.value)}
                    className="w-full px-5 py-3 text-sm text-gray-700 placeholder-gray-400 border-2 border-purple-300 rounded-full focus:outline-none focus:border-purple-500"
                  />
                </div>
              ))}

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">Municipio *</label>
                <select
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  className="w-full px-5 py-3 text-sm text-gray-700 border-2 border-purple-300 rounded-full focus:outline-none focus:border-purple-500 bg-white appearance-none cursor-pointer"
                >
                  <option value="">Selecciona un municipio</option>
                  {MUNICIPIOS_MORELOS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">Correo *</label>
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3 text-sm text-gray-700 placeholder-gray-400 border-2 border-purple-300 rounded-full focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">Contraseña *</label>
              <div className="flex items-center px-5 py-3 border-2 border-purple-300 rounded-full focus-within:border-purple-500">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 8 caracteres, 1 mayúscula, 1 especial"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="flex-shrink-0 text-gray-400 hover:text-purple-500">
                  {showPass ? <EyeSlash size={18} weight="fill" /> : <Eye size={18} weight="fill" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-sm font-semibold text-gray-700">Módulos con acceso *</label>
              <div className="flex flex-col gap-2">
                {modulosDisponibles.map(({ id, label, icono: Icono }) => {
                  const activo = modulos.includes(id);
                  const IconComponent = Icono;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleModulo(id)}
                      className={`flex items-center justify-between px-5 py-3 rounded-full border-2 transition-colors text-sm font-medium
                        ${activo ? "border-purple-500 bg-purple-50 text-purple-700" : "border-gray-200 bg-white text-gray-700 hover:border-purple-300"}`}
                    >
                      <div className="flex items-center gap-3">
                        <IconComponent size={18} weight="fill" className={activo ? "text-purple-600" : "text-gray-500"} />
                        {label}
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${activo ? "bg-purple-600 border-purple-600" : "border-gray-300"}`}>
                        {activo && (
                          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && <p className="text-sm text-center text-red-500">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => navegarSeguro("/usuarios")}
                disabled={guardando}
                className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-full hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleGuardar}
                disabled={guardando}
                className="flex-1 py-3 text-sm font-semibold text-white bg-green-500 rounded-full shadow-md hover:bg-green-600 disabled:opacity-60"
              >
                {guardando ? "Registrando..." : "Registrar"}
              </button>
            </div>
          </div>
        </div>
      </MainContainer>

      {modalSalir && (
        <ConfirmModal
          mensaje="Los datos ingresados se perderán si sales ahora."
          onConfirm={() => { setModalSalir(false); navigate(pendingNav || "/usuarios"); }}
          onCancel={() => setModalSalir(false)}
        />
      )}
    </>
  );
}

export default RegistrarAdmin;
