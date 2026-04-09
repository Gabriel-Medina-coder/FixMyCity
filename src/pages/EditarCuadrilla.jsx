import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft, Trash, MagnifyingGlass, Plus, UsersThree, Warning, X, UserMinus, UserPlus, Crown, Pause, CheckCircle,
} from "@phosphor-icons/react";
import logoStarSoft from "../assets/StarSoft.png";
import { cuadrillasApi } from "../api/cuadrillas";
import { useToast } from "../hooks/useToast";

const MAX_MIEMBROS = 5;
const ROL_LABEL = { LEADER: "Líder", MEMBER: "Voluntario" };
const ROL_BADGE = { LEADER: "bg-red-500 text-white", MEMBER: "bg-green-500 text-white" };
const STATUS_BADGE = {
  ACTIVE: "bg-green-500 text-white", INACTIVE: "bg-gray-400 text-white", PAUSED: "bg-yellow-400 text-white",
};
const STATUS_LABEL = { ACTIVE: "Activo", INACTIVE: "Inactivo", PAUSED: "Pausado" };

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

function ConfirmModal({ onClose, onConfirm, icono: Icono, iconoBg, iconoColor, linea1, nombre, linea2, loading }) {
  const IconComponent = Icono;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button onClick={onClose} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
          <X size={20} weight="bold" />
        </button>
        <div className={`flex items-center justify-center w-16 h-16 ${iconoBg} rounded-full`}>
          <IconComponent size={32} weight="fill" className={iconoColor} />
        </div>
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-lg font-bold text-gray-900">{linea1}</p>
          <p className="text-base font-bold text-purple-600">[{nombre}]</p>
          <p className="text-lg font-bold text-gray-900">{linea2}</p>
        </div>
        <div className="flex w-full gap-3">
          <button onClick={onClose} disabled={loading} className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600 disabled:opacity-50">
            Cancelar
          </button>
          <button onClick={onConfirm} disabled={loading} className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600 disabled:opacity-50">
            {loading ? "..." : "Aceptar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditarCuadrilla() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { success, error: showError } = useToast();

  const [cuadrilla, setCuadrilla] = useState(null);
  const [voluntarios, setVoluntarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accionando, setAccionando] = useState(false);
  const [buscar, setBuscar] = useState("");
  const [modalEliminar, setModalEliminar] = useState(null);
  const [modalAgregar, setModalAgregar] = useState(null);
  const [modalLider, setModalLider] = useState(null);
  const [modalBorrarCuadrilla, setModalBorrarCuadrilla] = useState(false);
  const [modalDeshabilitarCuadrilla, setModalDeshabilitarCuadrilla] = useState(false);
  const [modalReactivarCuadrilla, setModalReactivarCuadrilla] = useState(false);
  const [cuadrillaLlena, setCuadrillaLlena] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const cargarDatos = useCallback(() => {
    setCuadrillaLlena(false);
    return Promise.all([
      cuadrillasApi.getAll(),
      cuadrillasApi.getAvailableVolunteers(id).catch((e) => ({ error: e })),
    ]).then(([squadsRes, volsRes]) => {
      const list = Array.isArray(squadsRes?.data) ? squadsRes.data : (squadsRes?.data?.content ?? []);
      const found = list.find((c) => String(c.id) === String(id));
      if (!found) setError("Cuadrilla no encontrada");
      else setCuadrilla(found);

      if (volsRes?.error?.code === "SQUAD_FULL") {
        setVoluntarios([]);
        setCuadrillaLlena(true);
        return;
      }

      const volData = volsRes?.data;
      const vols = Array.isArray(volData) ? volData : (volData?.content ?? []);
      setVoluntarios(vols);
    });
  }, [id]);

  useEffect(() => {
    cargarDatos().finally(() => setLoading(false));
  }, [cargarDatos]);

  const handleConfirmarEliminar = async () => {
    if (!modalEliminar) return;
    setAccionando(true);
    try {
      await cuadrillasApi.removeMember(id, modalEliminar.userId);
      await cargarDatos();
      success("Miembro removido de la cuadrilla");
      setModalEliminar(null);
    } catch (e) {
      setModalEliminar(null);
      const msg = e.message;
      setModalError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  const handleConfirmarAgregar = async () => {
    if (!modalAgregar) return;
    setAccionando(true);
    try {
      await cuadrillasApi.addMember(id, modalAgregar.username);
      await cargarDatos();
      success("Miembro agregado a la cuadrilla");
      setModalAgregar(null);
    } catch (e) {
      setModalAgregar(null);
      const msg = e.message;
      setModalError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  const handleConfirmarBorrarCuadrilla = async () => {
    setAccionando(true);
    try {
      await cuadrillasApi.deleteSquad(id);
      success("Cuadrilla eliminada correctamente");
      navigate("/cuadrillas");
    } catch (e) {
      setModalBorrarCuadrilla(false);
      const msg = e.message;
      setModalError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  const handleConfirmarDeshabilitarCuadrilla = async () => {
    setAccionando(true);
    try {
      await cuadrillasApi.disable(id);
      await cargarDatos();
      success("Cuadrilla deshabilitada correctamente");
      setModalDeshabilitarCuadrilla(false);
    } catch (e) {
      setModalDeshabilitarCuadrilla(false);
      const msg = e.message;
      setModalError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  const handleConfirmarReactivarCuadrilla = async () => {
    setAccionando(true);
    try {
      await cuadrillasApi.enable(id);
      await cargarDatos();
      success("Cuadrilla reactivada correctamente");
      setModalReactivarCuadrilla(false);
    } catch (e) {
      setModalReactivarCuadrilla(false);
      const msg = e.message;
      setModalError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  const handleConfirmarLider = async () => {
    if (!modalLider) return;
    setAccionando(true);
    try {
      await cuadrillasApi.changeLeader(id, modalLider.username);
      await cargarDatos();
      success("Líder de cuadrilla actualizado");
      setModalLider(null);
    } catch (e) {
      setModalLider(null);
      const msg = e.message;
      setModalError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  if (loading) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center h-full">
          <span className="text-sm text-gray-400">Cargando...</span>
        </div>
      </MainContainer>
    );
  }

  if (error && !cuadrilla) {
    return (
      <MainContainer>
        <div className="flex flex-col items-center justify-center gap-4 h-full">
          <p className="text-sm text-red-500">{error}</p>
          <button onClick={() => navigate("/cuadrillas")} className="text-sm text-purple-600 hover:underline">Volver</button>
        </div>
      </MainContainer>
    );
  }

  const miembros = cuadrilla?.members ?? [];
  const espaciosLibres = MAX_MIEMBROS - miembros.length;

  const voluntariosFiltrados = voluntarios.filter((v) =>
    `${v.firstName ?? ""} ${v.lastName ?? ""} ${v.username}`.toLowerCase().includes(buscar.toLowerCase())
  );

  const nombreVoluntario = (v) =>
    v.firstName ? `${v.firstName} ${v.lastName ?? ""}`.trim() : v.username;

  return (
    <>
      <MainContainer
        sidebarActions={
          <button
            onClick={() => navigate("/cuadrillas/nueva")}
            className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
          >
            <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
              <Plus size={14} weight="bold" className="text-white" />
            </div>
            Nueva cuadrilla
          </button>
        }
      >
        <div className="flex flex-col h-full gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(`/cuadrillas/${id}`)} className="text-gray-700 transition-colors hover:text-gray-900">
                <ArrowLeft size={26} weight="bold" />
              </button>
              <h1 className="text-xl font-bold text-gray-900">Editar cuadrilla</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-5 py-2 rounded-full text-sm font-bold ${STATUS_BADGE[cuadrilla?.status] ?? "bg-gray-200 text-gray-700"}`}>
                {STATUS_LABEL[cuadrilla?.status] ?? cuadrilla?.status}
              </span>
              {cuadrilla?.status === "INACTIVE" ? (
                <button
                  onClick={() => setModalReactivarCuadrilla(true)}
                  disabled={accionando}
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-green-100 text-green-600 hover:bg-green-200 transition-colors disabled:opacity-40"
                  title="Reactivar cuadrilla"
                >
                  <CheckCircle size={18} weight="fill" />
                </button>
              ) : (
                <button
                  onClick={() => setModalDeshabilitarCuadrilla(true)}
                  disabled={accionando}
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-yellow-100 text-yellow-500 hover:bg-yellow-200 transition-colors disabled:opacity-40"
                  title="Deshabilitar cuadrilla"
                >
                  <Pause size={18} weight="fill" />
                </button>
              )}
              <button
                onClick={() => setModalBorrarCuadrilla(true)}
                disabled={accionando}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-red-100 text-red-500 hover:bg-red-200 transition-colors disabled:opacity-40"
                title="Eliminar cuadrilla"
              >
                <Trash size={18} weight="fill" />
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Miembros actuales */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-center py-8 bg-gray-100 rounded-2xl">
                <img src={logoStarSoft} alt="Icono cuadrilla" className="object-contain w-36 h-36 opacity-80" />
              </div>

              <div className="flex flex-col flex-1 gap-3 p-5 bg-white shadow-sm rounded-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UsersThree size={20} weight="fill" className="text-gray-800" />
                    <h2 className="text-base font-bold text-gray-900">Miembros</h2>
                  </div>
                  <span className="text-xs text-gray-400">{miembros.length}/{MAX_MIEMBROS} integrantes</span>
                </div>

                <div className="flex flex-col gap-2">
                  {miembros.map((m) => (
                    <div key={m.userId} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2.5 gap-2">
                      <span className="flex-1 text-sm font-medium text-gray-800 truncate">{m.username}</span>
                      <div className="flex items-center flex-shrink-0 gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROL_BADGE[m.role] ?? "bg-gray-200 text-gray-700"}`}>
                          {ROL_LABEL[m.role] ?? m.role}
                        </span>
                        {m.role !== "LEADER" && (() => {
                          const tieneDenuncias = cuadrilla?.activeReports > 0 || cuadrilla?.hasActiveComplaints === true;
                          return (
                            <button
                              onClick={() => !tieneDenuncias && setModalLider(m)}
                              disabled={accionando || tieneDenuncias}
                              className="text-gray-400 transition-colors hover:text-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed"
                              title={tieneDenuncias ? "No se puede cambiar el líder: la cuadrilla tiene denuncias activas" : "Asignar como líder"}
                            >
                              <Crown size={18} weight="fill" />
                            </button>
                          );
                        })()}
                        {m.role !== "LEADER" && (
                          <button
                            onClick={() => setModalEliminar(m)}
                            disabled={accionando}
                            className="text-gray-400 transition-colors hover:text-red-500 disabled:opacity-40"
                            title="Eliminar de la cuadrilla"
                          >
                            <Trash size={18} weight="fill" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {espaciosLibres > 0 && Array.from({ length: Math.min(espaciosLibres, 3) }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-10 bg-gray-100 border border-gray-300 border-dashed rounded-xl" />
                  ))}
                </div>
              </div>
            </div>

            {/* Voluntarios disponibles */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col flex-1 gap-4 p-5 bg-white shadow-sm rounded-2xl">
                <div className="flex items-center gap-2">
                  <Warning size={20} weight="fill" className="text-gray-800" />
                  <h2 className="text-base font-bold text-gray-900">Voluntarios disponibles</h2>
                  {espaciosLibres > 0 && (
                    <span className="ml-auto text-xs text-gray-400">
                      {espaciosLibres} espacio{espaciosLibres !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 px-4 py-2 border border-gray-200 bg-gray-50 rounded-xl">
                  <input
                    type="text"
                    placeholder="Buscar"
                    value={buscar}
                    onChange={(e) => setBuscar(e.target.value)}
                    className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
                  />
                  <MagnifyingGlass size={18} className="flex-shrink-0 text-gray-400" />
                </div>

                <div className="flex flex-col gap-2 overflow-y-auto max-h-[320px]">
                  {voluntariosFiltrados.length > 0 ? (
                    voluntariosFiltrados.map((v) => (
                      <button
                        key={v.id ?? v.username}
                        onClick={() => espaciosLibres > 0 && setModalAgregar(v)}
                        disabled={espaciosLibres === 0 || accionando}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm text-left transition-colors
                          ${espaciosLibres === 0 ? "bg-gray-50 text-gray-300 cursor-not-allowed" : "bg-gray-50 hover:bg-purple-50 hover:text-purple-700 text-gray-700 cursor-pointer"}`}
                      >
                        <span className="font-medium">{nombreVoluntario(v)}</span>
                        {espaciosLibres > 0 && <Plus size={16} weight="bold" className="flex-shrink-0 text-purple-500" />}
                      </button>
                    ))
                  ) : (
                    <p className="py-6 text-sm text-center text-gray-400">
                      {cuadrillaLlena
                        ? "La cuadrilla ya está completa. No puedes agregar más integrantes."
                        : buscar
                          ? "Sin resultados"
                          : "No hay voluntarios disponibles"}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => navigate(`/cuadrillas/${id}`)}
                className="w-full py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      </MainContainer>

      {modalEliminar && (
        <ConfirmModal
          onClose={() => setModalEliminar(null)}
          onConfirm={handleConfirmarEliminar}
          loading={accionando}
          icono={UserMinus}
          iconoBg="bg-red-100"
          iconoColor="text-red-500"
          linea1="¿Eliminar a"
          nombre={modalEliminar.username}
          linea2="de la cuadrilla?"
        />
      )}
      {modalAgregar && (
        <ConfirmModal
          onClose={() => setModalAgregar(null)}
          onConfirm={handleConfirmarAgregar}
          loading={accionando}
          icono={UserPlus}
          iconoBg="bg-purple-100"
          iconoColor="text-purple-500"
          linea1="¿Agregar a"
          nombre={nombreVoluntario(modalAgregar)}
          linea2="a la cuadrilla?"
        />
      )}
      {modalLider && (
        <ConfirmModal
          onClose={() => setModalLider(null)}
          onConfirm={handleConfirmarLider}
          loading={accionando}
          icono={Crown}
          iconoBg="bg-yellow-100"
          iconoColor="text-yellow-500"
          linea1="¿Asignar a"
          nombre={modalLider.username}
          linea2="como líder de la cuadrilla?"
        />
      )}
      {modalBorrarCuadrilla && (
        <ConfirmModal
          onClose={() => setModalBorrarCuadrilla(false)}
          onConfirm={handleConfirmarBorrarCuadrilla}
          loading={accionando}
          icono={Trash}
          iconoBg="bg-red-100"
          iconoColor="text-red-500"
          linea1="¿Eliminar la cuadrilla"
          nombre={cuadrilla?.name ?? `Cuadrilla ${id}`}
          linea2="permanentemente?"
        />
      )}
      {modalDeshabilitarCuadrilla && (
        <ConfirmModal
          onClose={() => setModalDeshabilitarCuadrilla(false)}
          onConfirm={handleConfirmarDeshabilitarCuadrilla}
          loading={accionando}
          icono={Pause}
          iconoBg="bg-yellow-100"
          iconoColor="text-yellow-500"
          linea1="¿Deshabilitar la cuadrilla"
          nombre={cuadrilla?.name ?? `Cuadrilla ${id}`}
          linea2="temporalmente?"
        />
      )}
      {modalReactivarCuadrilla && (
        <ConfirmModal
          onClose={() => setModalReactivarCuadrilla(false)}
          onConfirm={handleConfirmarReactivarCuadrilla}
          loading={accionando}
          icono={CheckCircle}
          iconoBg="bg-green-100"
          iconoColor="text-green-600"
          linea1="¿Reactivar la cuadrilla"
          nombre={cuadrilla?.name ?? `Cuadrilla ${id}`}
          linea2="para volver a usarla?"
        />
      )}
      {modalError && (
        <ErrorModal mensaje={modalError} onClose={() => setModalError("")} />
      )}
    </>
  );
}

export default EditarCuadrilla;
