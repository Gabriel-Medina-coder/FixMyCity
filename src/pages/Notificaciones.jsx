import { useState, useEffect } from "react";
import MainContainer from "../Components/MainContainer";
import {
  EnvelopeSimpleOpen, FunnelSimple, Bell,
  UserSwitch, Warning, Wrench, CheckCircle, Info, Checks,
} from "@phosphor-icons/react";
import { notificacionesApi } from "../api/notificaciones";

const TYPE_ICON = {
  REPORT_ASSIGNED:      Warning,
  STATUS_CHANGED:       Wrench,
  REPORT_REJECTED:      Warning,
  APPLICATION_RESOLVED: CheckCircle,
  LEADER_APPLICATION:   UserSwitch,
  NEW_VOLUNTEER:        UserSwitch,
  LEADER_LEFT:          UserSwitch,
  DUPLICATE_REPORT:     Info,
};

const filtroOpciones = ["Todas", "No leídas", "Leídas"];

function formatHora(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading]               = useState(true);
  const [buscar, setBuscar]                 = useState("");
  const [filtro, setFiltro]                 = useState("Todas");
  const [mostrarFiltro, setMostrarFiltro]   = useState(false);

  useEffect(() => {
    notificacionesApi.getAll()
      .then((res) => setNotificaciones(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtradas = notificaciones.filter((n) => {
    const coincideFiltro =
      filtro === "No leídas" ? !n.read :
      filtro === "Leídas"    ?  n.read : true;
    const coincideBusqueda = n.message?.toLowerCase().includes(buscar.toLowerCase());
    return coincideFiltro && coincideBusqueda;
  });

  const noLeidas = notificaciones.filter((n) => !n.read).length;

  const marcarLeida = async (id) => {
    const n = notificaciones.find((x) => x.id === id);
    if (!n || n.read) return;
    try {
      await notificacionesApi.markAsRead(id);
      setNotificaciones((prev) =>
        prev.map((x) => x.id === id ? { ...x, read: true } : x)
      );
    } catch {
      // silencioso — la UI ya refleja el estado correcto
    }
  };

  const marcarTodas = async () => {
    try {
      await notificacionesApi.markAllRead();
      setNotificaciones((prev) => prev.map((x) => ({ ...x, read: true })));
    } catch {
      //
    }
  };

  return (
    <MainContainer searchValue={buscar} onSearch={setBuscar}>
      <div className="flex flex-col h-full gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <EnvelopeSimpleOpen size={28} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">Notificaciones</h1>
            {noLeidas > 0 && (
              <span className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-purple-600 rounded-full">
                {noLeidas}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {noLeidas > 0 && (
              <button
                onClick={marcarTodas}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-600 transition-colors bg-purple-50 border border-purple-200 rounded-xl hover:bg-purple-100"
                title="Marcar todas como leídas"
              >
                <Checks size={16} weight="bold" />
                Marcar todas
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setMostrarFiltro(!mostrarFiltro)}
                className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-gray-700 transition-colors bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
              >
                <FunnelSimple size={16} weight="bold" />
                {filtro === "Todas" ? "Filtrar" : filtro}
              </button>

              {mostrarFiltro && (
                <div className="absolute right-0 z-10 w-40 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg rounded-xl">
                  {filtroOpciones.map((opcion) => (
                    <button
                      key={opcion}
                      onClick={() => { setFiltro(opcion); setMostrarFiltro(false); }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-gray-50
                        ${filtro === opcion ? "font-semibold text-purple-600 bg-purple-50" : "text-gray-700"}`}
                    >
                      {opcion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-220px)]">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <span className="text-sm text-gray-400">Cargando notificaciones...</span>
            </div>
          ) : filtradas.length > 0 ? (
            filtradas.map((n) => {
              const Icono = TYPE_ICON[n.type] ?? Bell;
              return (
                <button
                  key={n.id}
                  onClick={() => marcarLeida(n.id)}
                  className={`flex items-center gap-4 w-full px-6 py-5 rounded-2xl text-left transition-all
                    ${n.read
                      ? "bg-gray-100 hover:bg-gray-200"
                      : "bg-white shadow-sm hover:shadow-md border-r-4 border-purple-500"
                    }`}
                >
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0
                    ${n.read ? "bg-gray-300" : "bg-gray-900"}`}>
                    <Icono size={20} weight="fill" className="text-white" />
                  </div>

                  <span className={`flex-1 text-sm ${n.read ? "text-gray-400" : "text-gray-800 font-medium"}`}>
                    {n.message}
                  </span>

                  <span className={`text-sm flex-shrink-0 ${n.read ? "text-gray-400" : "text-gray-800 font-bold"}`}>
                    {formatHora(n.createdAt)}
                  </span>

                  {!n.read && (
                    <div className="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full" />
                  )}
                </button>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400">
              <Bell size={40} weight="thin" />
              <p className="text-sm">No hay notificaciones</p>
            </div>
          )}
        </div>
      </div>
    </MainContainer>
  );
}

export default Notificaciones;
