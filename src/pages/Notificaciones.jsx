import { useState, useEffect, useCallback, useRef } from "react";
import MainContainer from "../Components/MainContainer";
import Paginacion from "../Components/Paginacion";
import AsyncState from "../Components/AsyncState";
import { useAuth } from "../context/useAuth";
import {
  EnvelopeSimpleOpen, FunnelSimple, Bell,
  UserSwitch, Warning, Wrench, CheckCircle, Info, Checks, Check,
} from "@phosphor-icons/react";
import { notificacionesApi } from "../api/notificaciones";
import { aplicacionesApi } from "../api/aplicaciones";
import { useToast } from "../hooks/useToast";
import { formatApiError } from "../utils/errorHelpers";

const POR_PAGINA_API = 20;

const TIPOS_POR_MODULO = {
  Reportes:    ["REPORT_ASSIGNED", "STATUS_CHANGED", "REPORT_REJECTED", "DUPLICATE_REPORT"],
  Cuadrillas:  ["APPLICATION_RESOLVED", "LEADER_APPLICATION", "NEW_VOLUNTEER", "LEADER_LEFT"],
  Usuarios:    ["NEW_VOLUNTEER", "LEADER_APPLICATION", "APPLICATION_RESOLVED"],
  Asignaciones:["REPORT_ASSIGNED"],
};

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

const TYPE_COLOR = {
  REPORT_ASSIGNED:      "bg-yellow-500",
  STATUS_CHANGED:       "bg-blue-500",
  REPORT_REJECTED:      "bg-red-500",
  APPLICATION_RESOLVED: "bg-green-500",
  LEADER_APPLICATION:   "bg-purple-600",
  NEW_VOLUNTEER:        "bg-purple-600",
  LEADER_LEFT:          "bg-gray-500",
  DUPLICATE_REPORT:     "bg-sky-500",
};

const ACTION_TYPES = new Set(["NEW_VOLUNTEER", "LEADER_APPLICATION"]);

const filtroOpciones = ["Todas", "No leídas", "Leídas"];

function formatFecha(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const hoy = new Date();
  const esHoy =
      d.getDate() === hoy.getDate() &&
      d.getMonth() === hoy.getMonth() &&
      d.getFullYear() === hoy.getFullYear();
  const hora = d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
  if (esHoy) return hora;
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short" }) + " · " + hora;
}

function NotificationSkeleton() {
  return (
      <div className="flex items-start gap-4 px-5 py-5 bg-white border border-gray-100 rounded-2xl shadow-sm animate-pulse">
        <div className="w-10 h-10 rounded-full bg-gray-200" />
        <div className="flex-1 space-y-3">
          <div className="w-4/5 h-4 bg-gray-200 rounded" />
          <div className="w-1/2 h-3 bg-gray-100 rounded" />
        </div>
        <div className="w-16 h-3 bg-gray-100 rounded" />
      </div>
  );
}

function Notificaciones() {
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading]               = useState(true);
  const [buscar, setBuscar]                 = useState("");
  const [filtro, setFiltro]                 = useState("Todas");
  const [mostrarFiltro, setMostrarFiltro]   = useState(false);
  const [procesando, setProcesando]         = useState({});
  const [marcando, setMarcando]             = useState({});
  const [pagina, setPagina]                 = useState(1);
  const [loadError, setLoadError]           = useState("");
  const [totalPaginas, setTotalPaginas]     = useState(0);
  const [unreadCount, setUnreadCount]       = useState(0);
  const cargaInicial = useRef(true);
  const filtroRef = useRef(filtro);

  useEffect(() => { filtroRef.current = filtro; }, [filtro]);

  const loadNotificaciones = useCallback(async (silencioso = false) => {
    if (!silencioso) { setLoading(true); setLoadError(""); }
    try {
      const f = filtroRef.current;
      const read = f === "No leídas" ? false : f === "Leídas" ? true : undefined;
      const params = { page: Math.max(pagina - 1, 0), size: POR_PAGINA_API };
      if (read !== undefined) params.read = read;

      const [res, countRes] = await Promise.all([
        notificacionesApi.getAll(params),
        notificacionesApi.getUnreadCount(),
      ]);
      setUnreadCount(countRes?.data?.data ?? 0);

      const d = res?.data;
      const content = Array.isArray(d) ? d : (Array.isArray(d?.content) ? d.content : []);
      const totalPags = Array.isArray(d)
          ? Math.ceil(d.length / POR_PAGINA_API)
          : (d?.totalPages ?? Math.ceil(content.length / POR_PAGINA_API));

      if (silencioso) {
        setNotificaciones((prev) => {
          const prevMap = new Map(prev.map((n) => [n.id, n]));
          const merged = prev.map((n) => {
            const fresca = content.find((c) => c.id === n.id);
            return fresca ? { ...n, referenceStatus: fresca.referenceStatus } : n;
          });
          return [...content.filter((n) => !prevMap.has(n.id)), ...merged];
        });
      } else {
        setNotificaciones(content);
      }
      setTotalPaginas(totalPags);
    } catch (err) {
      if (!silencioso) {
        const message = formatApiError(err, { action: "cargar las notificaciones" });
        setLoadError(message);
        showError(message);
      }
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, [pagina, showError]);

  const limpiarFiltros = () => {
    setBuscar("");
    setFiltro("Todas");
    setMostrarFiltro(false);
  };

  useEffect(() => { setPagina(1); }, [filtro]);

  const tiposPermitidos = !user?.modules
      ? null
      : [...new Set(
          (user.modules ?? []).flatMap((mod) => TIPOS_POR_MODULO[mod] ?? [])
      )];

  useEffect(() => {
    if (cargaInicial.current) {
      cargaInicial.current = false;
      loadNotificaciones(false);
    } else {
      loadNotificaciones(false);
    }
    const intervalo = setInterval(() => loadNotificaciones(true), 10_000);
    return () => clearInterval(intervalo);
  }, [loadNotificaciones]);

  const filtradasPagina = notificaciones.filter((n) => {
    const coincideModulo   = !tiposPermitidos || tiposPermitidos.includes(n.type);
    const coincideBusqueda = n.message?.toLowerCase().includes(buscar.toLowerCase());
    return coincideModulo && coincideBusqueda;
  });

  const hayFiltrosActivos = buscar.trim() !== "" || filtro !== "Todas";

  const marcarLeida = async (id) => {
    const n = notificaciones.find((x) => x.id === id);
    if (!n || n.read) return;
    setMarcando((prev) => ({ ...prev, [id]: true }));
    try {
      await notificacionesApi.markAsRead(id);
      setNotificaciones((prev) =>
          prev.map((x) => x.id === id ? { ...x, read: true } : x)
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      showError(formatApiError(err, { action: "marcar la notificacion como leida" }));
    } finally {
      setMarcando((prev) => ({ ...prev, [id]: false }));
    }
  };

  const marcarTodas = async () => {
    try {
      await notificacionesApi.markAllRead();
      setNotificaciones((prev) => prev.map((x) => ({ ...x, read: true })));
      success("Todas las notificaciones marcadas como leídas");
      setUnreadCount(0);
    } catch (err) {
      showError(formatApiError(err, { action: "marcar todas las notificaciones como leidas" }));
    }
  };

  const resolverPostulacion = async (notifId, appId, aprobar) => {
    setProcesando((prev) => ({ ...prev, [notifId]: true }));
    try {
      if (aprobar) {
        await aplicacionesApi.approve(appId);
        success("Postulación aprobada");
      } else {
        await aplicacionesApi.reject(appId);
        success("Postulación rechazada");
      }
      try {
        await notificacionesApi.markAsRead(notifId);
      } catch (err) {
        console.warn("No se pudo marcar como leida tras resolver postulacion:", err);
      }
      const nuevoStatus = aprobar ? "APPROVED" : "REJECTED";
      setNotificaciones((prev) =>
          prev.map((x) => {
            if (x.id !== notifId) return x;
            if (!x.read) setUnreadCount((c) => Math.max(0, c - 1));
            return { ...x, read: true, referenceStatus: nuevoStatus };
          })
      );
    } catch (err) {
      const action = aprobar ? "aprobar la postulacion" : "rechazar la postulacion";
      showError(formatApiError(err, { action }));
    } finally {
      setProcesando((prev) => ({ ...prev, [notifId]: false }));
    }
  };

  const esAccionable = (n) =>
      ACTION_TYPES.has(n.type) &&
      n.referenceId != null &&
      n.referenceStatus === "PENDING";

  return (
      <MainContainer searchValue={buscar} onSearch={setBuscar}>
        <div className="flex flex-col h-full min-h-0 gap-6 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <EnvelopeSimpleOpen size={28} weight="fill" className="text-gray-900" />
              <h1 className="text-2xl font-bold text-gray-900">Notificaciones</h1>
              {unreadCount > 0 && (
                  <span className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-purple-600 rounded-full">
                {unreadCount}
              </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                  <button
                      onClick={marcarTodas}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-600 transition-colors bg-purple-50 border border-purple-200 rounded-xl hover:bg-purple-100"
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

          {/* Lista */}
          <div className="flex flex-col flex-1 min-h-0 gap-3 overflow-y-auto">
            {loading ? (
                <div className="flex flex-col gap-3">
                  <NotificationSkeleton />
                  <NotificationSkeleton />
                  <NotificationSkeleton />
                  <NotificationSkeleton />
                </div>
            ) : loadError ? (
                <AsyncState
                    title="No pudimos cargar tus notificaciones"
                    description={loadError}
                    onAction={loadNotificaciones}
                    actionLabel="Reintentar carga"
                />
            ) : filtradasPagina.length > 0 ? (
                filtradasPagina.map((n) => {
                  const Icono        = TYPE_ICON[n.type]  ?? Bell;
                  const colorIcono   = TYPE_COLOR[n.type] ?? "bg-gray-600";
                  const accionable   = esAccionable(n);
                  const cargando     = procesando[n.id];
                  const marcandoEsta = marcando[n.id];
                  const tieneAcciones = accionable || !n.read;

                  return (
                      <div
                          key={n.id}
                          className={`flex flex-col w-full rounded-2xl transition-all
                    ${n.read
                              ? "bg-gray-100"
                              : "bg-white shadow-sm border-l-4 border-purple-500"
                          }`}
                      >
                        <div className="flex items-start gap-4 px-5 pt-5 pb-3">
                          <div className={`flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0 mt-0.5 ${colorIcono}`}>
                            <Icono size={20} weight="fill" className="text-white" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className={`text-sm leading-snug ${n.read ? "text-gray-400" : "text-gray-800 font-medium"}`}>
                              {n.message}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 flex-shrink-0 self-start">
                      <span className={`text-xs ${n.read ? "text-gray-400" : "text-gray-500 font-semibold"}`}>
                        {formatFecha(n.createdAt)}
                      </span>
                            {!n.read && (
                                <div className="w-2 h-2 bg-purple-500 rounded-full" />
                            )}
                          </div>
                        </div>

                        {tieneAcciones && (
                            <div className={`flex items-center justify-between px-5 pb-4 pt-1 gap-3
                      ${n.read ? "" : "border-t border-gray-100"}`}
                            >
                              {accionable ? (
                                  <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => resolverPostulacion(n.id, n.referenceId, true)}
                                        disabled={cargando}
                                        className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                      {cargando ? "..." : "Aceptar"}
                                    </button>
                                    <button
                                        onClick={() => resolverPostulacion(n.id, n.referenceId, false)}
                                        disabled={cargando}
                                        className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                      {cargando ? "..." : "Rechazar"}
                                    </button>
                                  </div>
                              ) : (
                                  <div />
                              )}

                              {!n.read && (
                                  <button
                                      onClick={() => marcarLeida(n.id)}
                                      disabled={marcandoEsta}
                                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-700 disabled:opacity-50 transition-colors ml-auto"
                                  >
                                    <Check size={13} weight="bold" />
                                    {marcandoEsta ? "..." : "Marcar leída"}
                                  </button>
                              )}
                            </div>
                        )}
                      </div>
                  );
                })
            ) : (
                <AsyncState
                    icon={Bell}
                    title={hayFiltrosActivos ? "No hay coincidencias" : "No hay notificaciones"}
                    description={
                      hayFiltrosActivos
                          ? "No encontramos notificaciones que coincidan con la búsqueda o el filtro seleccionado."
                          : "Cuando haya actividad relevante, tus notificaciones aparecerán aquí."
                    }
                    onAction={hayFiltrosActivos ? limpiarFiltros : undefined}
                    actionLabel="Limpiar filtros"
                />
            )}
          </div>

          {totalPaginas > 1 && (
              <div className="flex justify-center pt-2">
                <Paginacion pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />
              </div>
          )}
        </div>
      </MainContainer>
  );
}

export default Notificaciones;