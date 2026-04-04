import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft,
  MapPin,
  Buildings,
  UsersThree,
  CalendarBlank,
  Clock,
  MonitorPlay,
  PlusCircle,
} from "@phosphor-icons/react";
import { reportesApi } from "../api/reportes";
import { api } from "../api/client";

const STATUS_LABEL = {
  REGISTERED:   "Registrado",
  PENDING_VOTE: "En votación",
  ACCEPTED:     "Aceptado",
  ON_THE_WAY:   "En camino",
  IN_PROGRESS:  "En proceso",
  CLOSED:       "Cerrado",
  REJECTED:     "Rechazado",
};

const STATUS_BADGE = {
  REGISTERED:   "bg-blue-400 text-white",
  PENDING_VOTE: "bg-purple-400 text-white",
  ACCEPTED:     "bg-yellow-400 text-white",
  ON_THE_WAY:   "bg-sky-400 text-white",
  IN_PROGRESS:  "bg-orange-400 text-white",
  CLOSED:       "bg-green-500 text-white",
  REJECTED:     "bg-red-500 text-white",
};

const CheckerPlaceholder = () => (
  <div
    className="w-full h-full rounded-xl"
    style={{
      backgroundImage:
        "repeating-conic-gradient(#d1d5db 0% 25%, #f3f4f6 0% 50%)",
      backgroundSize: "20px 20px",
    }}
  />
);

function formatFecha(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatHora(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }) + " hrs";
}

function ReporteDetalle() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [reporte, setReporte] = useState(null);
  const [squads, setSquads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [asignando, setAsignando] = useState(false);
  const [modalCuadrilla, setModalCuadrilla] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      reportesApi.getById(id),
      api.get("/squads"),
    ])
      .then(([reporteRes, squadsRes]) => {
        setReporte(reporteRes.data);
        setSquads(squadsRes.data ?? []);
      })
      .catch(() => setError("No se pudo cargar el reporte"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAsignarCuadrilla = async (squad) => {
    setAsignando(true);
    setModalCuadrilla(false);
    try {
      await reportesApi.assign(Number(id), squad.id);
      const res = await reportesApi.getById(id);
      setReporte(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setAsignando(false);
    }
  };

  if (loading) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center h-full">
          <span className="text-sm text-gray-400">Cargando reporte...</span>
        </div>
      </MainContainer>
    );
  }

  if (error || !reporte) {
    return (
      <MainContainer>
        <div className="flex flex-col items-center justify-center gap-4 h-full">
          <p className="text-sm text-red-500">{error || "Reporte no encontrado"}</p>
          <button onClick={() => navigate("/reportes")} className="text-sm text-purple-600 hover:underline">
            Volver a reportes
          </button>
        </div>
      </MainContainer>
    );
  }

  const puedeAsignar = reporte.status === "REGISTERED";
  const fotos = reporte.photos ?? [];
  const fotosParaMostrar = fotos.length > 0 ? fotos : [null, null, null];

  return (
    <MainContainer>
      <div className="flex flex-col gap-6">
        {/* Cabecera */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/reportes")}
              className="text-gray-700 transition-colors hover:text-gray-900"
            >
              <ArrowLeft size={26} weight="bold" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">{reporte.title}</h1>
          </div>

          <span
            className={`px-5 py-2 rounded-full text-sm font-bold ${
              STATUS_BADGE[reporte.status] ?? "bg-gray-200 text-gray-700"
            }`}
          >
            {asignando ? "Asignando..." : STATUS_LABEL[reporte.status] ?? reporte.status}
          </span>
        </div>

        {/* Fotos */}
        <div className="grid grid-cols-3 gap-4">
          {fotosParaMostrar.slice(0, 3).map((foto, i) => (
            <div
              key={i}
              className="overflow-hidden bg-gray-100 border border-gray-200 aspect-square rounded-xl"
            >
              {foto?.filePath ? (
                <img
                  src={foto.filePath}
                  alt={`Imagen ${i + 1}`}
                  className="object-cover w-full h-full"
                />
              ) : (
                <CheckerPlaceholder />
              )}
            </div>
          ))}
        </div>

        {/* Datos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <MapPin size={16} weight="fill" /> Dirección
              </div>
              <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                {reporte.address ?? "-"}
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Buildings size={16} weight="fill" /> Municipio
              </div>
              <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                {reporte.municipality ?? "-"}
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <UsersThree size={16} weight="fill" /> Cuadrilla
              </div>

              {puedeAsignar ? (
                <button
                  onClick={() => setModalCuadrilla(true)}
                  disabled={asignando}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 transition-colors bg-gray-100 hover:bg-gray-200 rounded-xl disabled:opacity-50"
                >
                  <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-gray-800 rounded-full">
                    <PlusCircle size={16} weight="fill" className="text-white" />
                  </div>
                  Asignar cuadrilla
                </button>
              ) : (
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  Sin cuadrilla asignada
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <CalendarBlank size={16} weight="fill" /> Fecha
                </div>
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {formatFecha(reporte.createdAt)}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Clock size={16} weight="fill" /> Hora
                </div>
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {formatHora(reporte.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-gray-700">
                <MonitorPlay size={20} weight="fill" /> Descripción
              </div>
              <p className="text-sm leading-relaxed text-gray-700">
                {reporte.description ?? "Sin descripción"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal asignar cuadrilla */}
      {modalCuadrilla && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setModalCuadrilla(false)}
          />
          <div className="relative flex flex-col w-full max-w-sm gap-4 px-8 py-6 mx-4 bg-white shadow-2xl rounded-3xl">
            <h2 className="text-lg font-bold text-gray-900">Asignar cuadrilla</h2>
            {squads.length === 0 ? (
              <p className="text-sm text-gray-400">No hay cuadrillas disponibles</p>
            ) : (
              <div className="flex flex-col gap-2 overflow-y-auto max-h-72">
                {squads.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleAsignarCuadrilla(s)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-left text-gray-800 transition-colors rounded-xl hover:bg-purple-50"
                  >
                    <UsersThree size={20} weight="fill" className="flex-shrink-0 text-purple-600" />
                    {s.name}
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setModalCuadrilla(false)}
              className="w-full py-2 text-sm text-gray-500 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </MainContainer>
  );
}

export default ReporteDetalle;
