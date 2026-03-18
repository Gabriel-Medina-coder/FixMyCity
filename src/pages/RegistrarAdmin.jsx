import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft,
  UsersThree,
  Eye,
  EyeSlash,
  SquaresFour,
  Warning,
  UsersThree as UsersIcon,
  EnvelopeSimpleOpen,
  X,
} from "@phosphor-icons/react";

const modulosDisponibles = [
  { id: "dashboard", label: "Dashboard", icono: SquaresFour },
  { id: "reportes", label: "Reportes", icono: Warning },
  { id: "cuadrillas", label: "Cuadrillas", icono: UsersIcon },
  { id: "notificaciones", label: "Notificaciones", icono: EnvelopeSimpleOpen },
  { id: "usuarios", label: "Usuarios", icono: UsersThree },
];

function ConfirmModal({ mensaje, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button
          onClick={onCancel}
          className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600"
        >
          <X size={20} weight="bold" />
        </button>
        <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
          <Warning size={32} weight="fill" className="text-yellow-500" />
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-xl font-bold text-gray-900">
            ¿Salir sin guardar?
          </h2>
          <p className="text-sm text-gray-500">{mensaje}</p>
        </div>
        <div className="flex w-full gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 text-sm font-semibold text-gray-600 transition-colors border-2 border-gray-200 rounded-2xl hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
          >
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}

function RegistrarAdmin() {
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [modulos, setModulos] = useState([]);
  const [error, setError] = useState("");
  const [modalSalir, setModalSalir] = useState(false);
  const [pendingNav, setPendingNav] = useState(null);

  const hayCambios = !!(nombre || correo || password || modulos.length > 0);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hayCambios) e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hayCambios]);

  const navegarSeguro = (ruta) => {
    if (hayCambios) {
      setPendingNav(ruta);
      setModalSalir(true);
    } else {
      navigate(ruta);
    }
  };

  const handleConfirmarSalir = () => {
    setModalSalir(false);
    navigate(pendingNav || "/usuarios");
  };

  const toggleModulo = (id) => {
    setModulos((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  };

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!nombre || !correo || !password) {
      setError("Todos los campos son obligatorios");
      return;
    }
    if (modulos.length === 0) {
      setError("Selecciona al menos un módulo");
      return;
    }
    navigate("/usuarios");
  };

  return (
    <>
      <MainContainer>
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navegarSeguro("/usuarios")}
              className="text-gray-700 transition-colors hover:text-gray-900"
            >
              <ArrowLeft size={26} weight="bold" />
            </button>
            <UsersThree size={26} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">
              Registrar usuario
            </h1>
          </div>

          <div className="flex flex-col w-full gap-6 p-8 bg-white shadow-sm rounded-2xl">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Nombre *
              </label>
              <input
                type="text"
                placeholder="Nombre completo"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full px-5 py-3 text-sm text-gray-700 placeholder-gray-400 transition-colors border-2 border-purple-300 rounded-full focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Correo *
              </label>
              <input
                type="email"
                placeholder="example@email.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full px-5 py-3 text-sm text-gray-700 placeholder-gray-400 transition-colors border-2 border-purple-300 rounded-full focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                Contraseña *
              </label>
              <div className="flex items-center px-5 py-3 transition-colors border-2 border-purple-300 rounded-full focus-within:border-purple-500">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <div className="flex flex-col gap-3">
              <label className="text-sm font-semibold text-gray-700">
                Módulos con acceso *
              </label>
              <div className="flex flex-col gap-2">
                {modulosDisponibles.map(({ id, label, icono: Icono }) => {
                  const activo = modulos.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleModulo(id)}
                      className={`flex items-center justify-between px-5 py-3 rounded-full border-2 transition-colors text-sm font-medium
                        ${activo ? "border-purple-500 bg-purple-50 text-purple-700" : "border-gray-200 bg-white text-gray-700 hover:border-purple-300"}`}
                    >
                      <div className="flex items-center gap-3">
                        <Icono
                          size={18}
                          weight="fill"
                          className={
                            activo ? "text-purple-600" : "text-gray-500"
                          }
                        />
                        {label}
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${activo ? "bg-purple-600 border-purple-600" : "border-gray-300"}`}
                      >
                        {activo && (
                          <svg
                            width="10"
                            height="8"
                            viewBox="0 0 10 8"
                            fill="none"
                          >
                            <path
                              d="M1 4L3.5 6.5L9 1"
                              stroke="white"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p className="text-sm text-center text-red-500">{error}</p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => navegarSeguro("/usuarios")}
                className="flex-1 py-3 text-sm font-semibold text-gray-600 transition-colors border-2 border-gray-200 rounded-full hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleGuardar}
                className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 rounded-full shadow-md hover:bg-green-600"
              >
                Registrar
              </button>
            </div>
          </div>
        </div>
      </MainContainer>

      {modalSalir && (
        <ConfirmModal
          mensaje="Los datos ingresados se perderán si sales ahora."
          onConfirm={handleConfirmarSalir}
          onCancel={() => setModalSalir(false)}
        />
      )}
    </>
  );
}

export default RegistrarAdmin;
