import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../hooks/useToast";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft, UsersThree, MagnifyingGlass, Plus, X, UserPlus, Warning, Crown,
} from "@phosphor-icons/react";
import logoStarSoft from "../assets/StarSoft.png";
import { cuadrillasApi } from "../api/cuadrillas";
import { MUNICIPIOS_MORELOS } from "../constants/municipios";

const MAX_MIEMBROS = 5;

function ConfirmModal({ onClose, onConfirm, icono: Icono, iconoBg, iconoColor, linea1, nombre, linea2, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button onClick={onClose} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
          <X size={20} weight="bold" />
        </button>
        <div className={`flex items-center justify-center w-16 h-16 ${iconoBg} rounded-full`}>
          <Icono size={32} weight="fill" className={iconoColor} />
        </div>
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-lg font-bold text-gray-900">{linea1}</p>
          <p className="text-base font-bold text-purple-600">[{nombre}]</p>
          <p className="text-lg font-bold text-gray-900">{linea2}</p>
        </div>
        <div className="flex w-full gap-3">
          <button onClick={onClose} disabled={loading} className="flex-1 py-3 text-sm font-semibold text-white bg-red-500 shadow-md rounded-2xl hover:bg-red-600 disabled:opacity-50">
            Cancelar
          </button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 py-3 text-sm font-semibold text-white bg-green-500 shadow-md rounded-2xl hover:bg-green-600 disabled:opacity-50">
            {loading ? "..." : "Aceptar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ErrorModal({ mensaje, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button onClick={onClose} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
          <X size={20} weight="bold" />
        </button>
        <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
          <Warning size={32} weight="fill" className="text-red-500" />
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-lg font-bold text-gray-900">Error</h2>
          <p className="text-sm text-gray-600">{mensaje}</p>
        </div>
        <button
          onClick={onClose}
          className="w-full py-3 text-sm font-semibold text-white bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}

function SalirModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button onClick={onCancel} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
          <X size={20} weight="bold" />
        </button>
        <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
          <Warning size={32} weight="fill" className="text-yellow-500" />
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-xl font-bold text-gray-900">¿Salir sin guardar?</h2>
          <p className="text-sm text-gray-500">Los datos ingresados se perderán si sales ahora.</p>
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

function RegistrarCuadrilla() {
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  const [voluntariosDisponibles, setVoluntariosDisponibles] = useState([]);
  const [miembros, setMiembros] = useState([]);
  const [municipality, setMunicipality] = useState("");
  const [description, setDescription] = useState("");
  const [buscar, setBuscar] = useState("");
  const [modalAgregar, setModalAgregar] = useState(null);
  const [modalSalir, setModalSalir] = useState(false);
  const [pendingNav, setPendingNav] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  useEffect(() => {
    Promise.all([
      cuadrillasApi.getVolunteers(),
      cuadrillasApi.getAll(),
    ]).then(([volsRes, squadsRes]) => {
      const vols = (() => { const d = volsRes?.data; return Array.isArray(d) ? d : (d?.content ?? []); })();
      const squads = (() => { const d = squadsRes?.data; return Array.isArray(d) ? d : (d?.content ?? []); })();

      const usernamesEnCuadrilla = new Set(
        squads.flatMap((s) => (s.members ?? []).map((m) => m.username))
      );

      setVoluntariosDisponibles(vols.filter((v) => !usernamesEnCuadrilla.has(v.username)));
    });
  }, []);

  const hayCambios = miembros.length > 0 || municipality.trim() !== "" || description.trim() !== "";

  const navegarSeguro = (ruta) => {
    if (hayCambios) {
      setPendingNav(ruta);
      setModalSalir(true);
    } else {
      navigate(ruta);
    }
  };

  const nombreVoluntario = (v) =>
    v.firstName ? `${v.firstName} ${v.lastName ?? ""}`.trim() : v.username;

  const filtrados = voluntariosDisponibles.filter(
    (v) =>
      !miembros.find((m) => m.username === v.username) &&
      nombreVoluntario(v).toLowerCase().includes(buscar.toLowerCase())
  );

  const handleConfirmarAgregar = () => {
    if (!modalAgregar || miembros.length >= MAX_MIEMBROS) return;
    const rol = miembros.length === 0 ? "Líder" : "Voluntario";
    setMiembros((prev) => [...prev, { ...modalAgregar, rol }]);
    setModalAgregar(null);
  };

  const handleEliminar = (username) => {
    setMiembros((prev) => {
      const nuevos = prev.filter((m) => m.username !== username);
      if (prev.find((m) => m.username === username)?.rol === "Líder" && nuevos.length > 0) {
        nuevos[0] = { ...nuevos[0], rol: "Líder" };
      }
      return nuevos;
    });
  };

  const handleRegistrar = async () => {
    if (!municipality.trim()) {
      setModalError("El municipio es obligatorio");
      return;
    }
    if (miembros.length === 0) {
      setModalError("Agrega al menos un miembro a la cuadrilla");
      return;
    }
    setGuardando(true);
    try {

      const lider = miembros.find((m) => m.rol === "Líder") ?? miembros[0];
      await cuadrillasApi.create(
        municipality.trim(),
        description.trim() || undefined,
        miembros.map((m) => m.username),
        lider?.username
      );
      success("Cuadrilla registrada correctamente");
      navigate("/cuadrillas");
    } catch (e) {
      const msg = e.message;
      setModalError(msg);
      showError(msg);
    } finally {
      setGuardando(false);
    }
  };

  const espaciosLibres = MAX_MIEMBROS - miembros.length;

  return (
    <>
      <MainContainer
        sidebarActions={
          <button
            onClick={() => navegarSeguro("/cuadrillas/nueva")}
            className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
          >
            <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
              <Plus size={14} weight="bold" className="text-white" />
            </div>
            Nueva cuadrilla
          </button>
        }
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navegarSeguro("/cuadrillas")} className="text-gray-700 transition-colors hover:text-gray-900">
              <ArrowLeft size={26} weight="bold" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Registrar cuadrilla</h1>
          </div>

          {/* Campos requeridos */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">Municipio *</label>
              <select
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                className="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 bg-white appearance-none cursor-pointer"
              >
                <option value="">Selecciona un municipio</option>
                {MUNICIPIOS_MORELOS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">Descripción</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción opcional"
                maxLength={500}
                className="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Miembros seleccionados */}
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-center py-10 bg-gray-100 rounded-2xl">
                <img src={logoStarSoft} alt="Icono cuadrilla" className="object-contain w-36 h-36 opacity-80" />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <UsersThree size={22} weight="fill" className="text-gray-800" />
                  <h2 className="text-lg font-bold text-gray-900">Miembros</h2>
                  <span className="ml-auto text-xs text-gray-400">{miembros.length}/{MAX_MIEMBROS}</span>
                </div>

                <div className="flex flex-col gap-2">
                  {miembros.map(({ username, rol }) => (
                    <div key={username} className="flex items-center justify-between px-4 py-3 bg-white border border-gray-200 shadow-sm rounded-xl">
                      <div className="flex items-center gap-2">
                        {rol === "Líder" && <Crown size={16} weight="fill" className="flex-shrink-0 text-yellow-500" />}
                        <span className="text-sm font-medium text-gray-800">{username}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${rol === "Líder" ? "bg-red-500 text-white" : "bg-green-500 text-white"}`}>
                          {rol}
                        </span>
                        <button onClick={() => handleEliminar(username)} className="text-gray-400 transition-colors hover:text-red-500">
                          <X size={16} weight="bold" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {Array.from({ length: espaciosLibres }).map((_, i) => (
                    <div key={`empty-${i}`} className="flex items-center gap-3 px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl">
                      <Plus size={18} weight="bold" className="flex-shrink-0 text-gray-400" />
                      <span className="text-sm text-gray-400">Agregar voluntario</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Voluntarios disponibles */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col flex-1 gap-4 p-5 bg-white shadow-sm rounded-2xl">
                <div className="flex items-center gap-2">
                  <Warning size={20} weight="fill" className="text-gray-800" />
                  <h2 className="text-lg font-bold text-gray-900">Voluntarios</h2>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 transition-colors border-2 border-gray-200 rounded-full focus-within:border-purple-400">
                  <input
                    type="text"
                    placeholder="Buscar"
                    value={buscar}
                    onChange={(e) => setBuscar(e.target.value)}
                    className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
                  />
                  <MagnifyingGlass size={18} className="flex-shrink-0 text-gray-400" />
                </div>

                <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px]">
                  {filtrados.length > 0 ? (
                    filtrados.map((v) => (
                      <button
                        key={v.id ?? v.username}
                        onClick={() => espaciosLibres > 0 && setModalAgregar(v)}
                        disabled={espaciosLibres === 0}
                        className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-left transition-colors
                          ${espaciosLibres === 0 ? "bg-gray-50 cursor-not-allowed" : "bg-purple-50 hover:bg-purple-100 cursor-pointer"}`}
                      >
                        <span className={`text-sm font-medium ${espaciosLibres === 0 ? "text-gray-300" : "text-purple-700"}`}>
                          {nombreVoluntario(v)}
                        </span>
                        <Plus size={20} weight="bold" className={espaciosLibres === 0 ? "text-gray-300" : "text-purple-500"} />
                      </button>
                    ))
                  ) : (
                    <p className="py-6 text-sm text-center text-gray-400">
                      {buscar ? "Sin resultados" : "No hay voluntarios disponibles"}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => navegarSeguro("/cuadrillas")}
                  className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleRegistrar}
                  disabled={guardando}
                  className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600 disabled:opacity-60"
                >
                  {guardando ? "Registrando..." : "Registrar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </MainContainer>

      {modalAgregar && (
        <ConfirmModal
          onClose={() => setModalAgregar(null)}
          onConfirm={handleConfirmarAgregar}
          icono={UserPlus}
          iconoBg="bg-purple-100"
          iconoColor="text-purple-500"
          linea1="¿Agregar a"
          nombre={nombreVoluntario(modalAgregar)}
          linea2={miembros.length === 0 ? "como líder?" : "a la cuadrilla?"}
        />
      )}

      {modalSalir && (
        <SalirModal
          onConfirm={() => { setModalSalir(false); navigate(pendingNav || "/cuadrillas"); }}
          onCancel={() => setModalSalir(false)}
        />
      )}
      {modalError && (
        <ErrorModal mensaje={modalError} onClose={() => setModalError("")} />
      )}
    </>
  );
}

export default RegistrarCuadrilla;
