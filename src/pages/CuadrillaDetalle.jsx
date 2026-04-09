import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import { ArrowLeft, Pencil, UsersThree, Plus, Pause, CheckCircle, X } from "@phosphor-icons/react";
import logoStarSoft from "../assets/StarSoft.png";
import { cuadrillasApi } from "../api/cuadrillas";
import { useToast } from "../hooks/useToast";

const STATUS_LABEL = { ACTIVE: "Activo", INACTIVE: "Inactivo", PAUSED: "Pausado" };
const STATUS_BADGE = {
  ACTIVE:   "bg-green-500 text-white",
  INACTIVE: "bg-gray-400 text-white",
  PAUSED:   "bg-yellow-400 text-white",
};
const ROL_LABEL = { LEADER: "Líder", MEMBER: "Voluntario" };
const ROL_BADGE = { LEADER: "bg-red-500 text-white", MEMBER: "bg-green-500 text-white" };

function ConfirmModal({
  onClose,
  onConfirm,
  loading,
  nombre,
  titulo,
  descripcion,
  icono,
  iconoBg,
  iconoColor,
  textoBoton,
  botonBg,
  botonHover,
}) {
  const IconComponent = icono;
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
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-lg font-bold text-gray-900">{titulo}</h2>
          <p className="text-sm text-gray-600">{descripcion}</p>
          <p className="text-base font-bold text-purple-600">[{nombre}]</p>
        </div>
        <div className="flex w-full gap-3">
          <button onClick={onClose} disabled={loading} className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50 disabled:opacity-50">
            Cancelar
          </button>
          <button onClick={onConfirm} disabled={loading} className={`flex-1 py-3 text-sm font-semibold text-white shadow-md rounded-2xl disabled:opacity-50 ${botonBg} ${botonHover}`}>
            {loading ? "..." : textoBoton}
          </button>
        </div>
      </div>
    </div>
  );
}

function CuadrillaDetalle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { success, error: showError } = useToast();
  const [cuadrilla, setCuadrilla] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accionando, setAccionando] = useState(false);
  const [modalDeshabilitar, setModalDeshabilitar] = useState(false);
  const [modalReactivar, setModalReactivar] = useState(false);

  useEffect(() => {
    cuadrillasApi
      .getAll()
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : (res?.data?.content ?? []);
        const found = list.find((c) => String(c.id) === String(id));
        if (!found) setError("Cuadrilla no encontrada");
        else setCuadrilla(found);
      })
      .catch(() => setError("No se pudo cargar la cuadrilla"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDeshabilitar = async () => {
    setAccionando(true);
    try {
      await cuadrillasApi.disable(id);
      setCuadrilla((prev) => (prev ? { ...prev, status: "INACTIVE" } : prev));
      success("Cuadrilla deshabilitada correctamente");
      setModalDeshabilitar(false);
    } catch (e) {
      const msg = e.message;
      setModalDeshabilitar(false);
      setError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  const handleReactivar = async () => {
    setAccionando(true);
    try {
      await cuadrillasApi.enable(id);
      setCuadrilla((prev) => (prev ? { ...prev, status: "ACTIVE" } : prev));
      success("Cuadrilla reactivada correctamente");
      setModalReactivar(false);
    } catch (e) {
      const msg = e.message;
      setModalReactivar(false);
      setError(msg);
      showError(msg);
    } finally {
      setAccionando(false);
    }
  };

  if (loading) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center h-full">
          <span className="text-sm text-gray-400">Cargando cuadrilla...</span>
        </div>
      </MainContainer>
    );
  }

  if (error || !cuadrilla) {
    return (
      <MainContainer>
        <div className="flex flex-col items-center justify-center gap-4 h-full">
          <p className="text-sm text-red-500">{error || "Cuadrilla no encontrada"}</p>
          <button onClick={() => navigate("/cuadrillas")} className="text-sm text-purple-600 hover:underline">
            Volver a cuadrillas
          </button>
        </div>
      </MainContainer>
    );
  }

  const miembros = cuadrilla.members ?? [];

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
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/cuadrillas")} className="text-gray-700 transition-colors hover:text-gray-900">
              <ArrowLeft size={26} weight="bold" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">{cuadrilla.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-5 py-2 rounded-full text-sm font-bold ${STATUS_BADGE[cuadrilla.status] ?? "bg-gray-200 text-gray-700"}`}>
              {STATUS_LABEL[cuadrilla.status] ?? cuadrilla.status}
            </span>
            {cuadrilla.status === "INACTIVE" ? (
              <button
                onClick={() => setModalReactivar(true)}
                disabled={accionando}
                className="text-gray-600 transition-colors hover:text-green-600 disabled:opacity-40"
                title="Reactivar"
              >
                <CheckCircle size={22} weight="fill" />
              </button>
            ) : (
              <button
                onClick={() => setModalDeshabilitar(true)}
                disabled={accionando}
                className="text-gray-600 transition-colors hover:text-yellow-500 disabled:opacity-40"
                title="Deshabilitar"
              >
                <Pause size={22} weight="fill" />
              </button>
            )}
            <button
              onClick={() => navigate(`/cuadrillas/${id}/editar`)}
              className="text-gray-600 transition-colors hover:text-blue-500"
              title="Editar"
            >
              <Pencil size={22} weight="fill" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-center py-10 bg-gray-100 rounded-2xl">
              <img src={logoStarSoft} alt="Icono cuadrilla" className="object-contain w-40 h-40 opacity-80" />
            </div>

            <div className="flex flex-col gap-4 p-5 bg-white shadow-sm rounded-2xl">
              <div className="flex items-center gap-2">
                <UsersThree size={22} weight="fill" className="text-gray-800" />
                <h2 className="text-lg font-bold text-gray-900">Miembros</h2>
                <span className="ml-auto text-xs text-gray-400">{miembros.length} integrante{miembros.length !== 1 ? "s" : ""}</span>
              </div>

              {miembros.length === 0 ? (
                <p className="text-sm text-center text-gray-400 py-4">Sin miembros asignados</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {miembros.map((m) => (
                    <div key={m.userId} className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl">
                      <span className="text-sm font-medium text-gray-800">{m.username}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROL_BADGE[m.role] ?? "bg-gray-200 text-gray-700"}`}>
                        {ROL_LABEL[m.role] ?? m.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4 p-5 bg-white shadow-sm rounded-2xl">
            <h2 className="text-lg font-bold text-gray-900">Información</h2>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Municipio</p>
                <p className="text-sm text-gray-800 mt-1">{cuadrilla.municipality ?? "-"}</p>
              </div>
              {cuadrilla.description && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Descripción</p>
                  <p className="text-sm text-gray-800 mt-1">{cuadrilla.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </MainContainer>

      {modalDeshabilitar && (
        <ConfirmModal
          onClose={() => setModalDeshabilitar(false)}
          onConfirm={handleDeshabilitar}
          loading={accionando}
          icono={Pause}
          iconoBg="bg-yellow-100"
          iconoColor="text-yellow-500"
          nombre={cuadrilla?.name ?? `Cuadrilla ${id}`}
          titulo="¿Deshabilitar cuadrilla?"
          descripcion="Pasará a estado inactivo y no podrá seleccionarse para nuevas asignaciones."
          textoBoton="Deshabilitar"
          botonBg="bg-yellow-500"
          botonHover="hover:bg-yellow-600"
        />
      )}
      {modalReactivar && (
        <ConfirmModal
          onClose={() => setModalReactivar(false)}
          onConfirm={handleReactivar}
          loading={accionando}
          icono={CheckCircle}
          iconoBg="bg-green-100"
          iconoColor="text-green-600"
          nombre={cuadrilla?.name ?? `Cuadrilla ${id}`}
          titulo="¿Reactivar cuadrilla?"
          descripcion="Volverá a estar activa y podrá seleccionarse nuevamente."
          textoBoton="Reactivar"
          botonBg="bg-green-500"
          botonHover="hover:bg-green-600"
        />
      )}
    </>
  );
}

export default CuadrillaDetalle;
