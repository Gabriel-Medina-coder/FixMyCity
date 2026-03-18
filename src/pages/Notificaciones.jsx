import { useState } from "react";
import MainContainer from "../Components/MainContainer";
import {
  EnvelopeSimpleOpen,
  FunnelSimple,
  Bell,
  UserSwitch,
  Warning,
  Wrench,
  CheckCircle,
  Info,
} from "@phosphor-icons/react";

const notificacionesData = [
  {
    id: 1,
    icono: UserSwitch,
    titulo: '[Solicitud] Cambio de lider "Starsoft" "Basurto Ocampo Andrea"',
    hora: "14:00 p.m",
    leida: false,
  },
  {
    id: 2,
    icono: Warning,
    titulo: "[Alerta] Reporte urgente en Zona Norte pendiente de atención",
    hora: "13:45 p.m",
    leida: false,
  },
  {
    id: 3,
    icono: Wrench,
    titulo: "[Asignación] Cuadrilla 003 asignada al reporte #0045",
    hora: "12:30 p.m",
    leida: false,
  },
  {
    id: 4,
    icono: CheckCircle,
    titulo: "[Resuelta] El reporte #0032 fue marcado como resuelto",
    hora: "11:00 a.m",
    leida: true,
  },
  {
    id: 5,
    icono: Info,
    titulo: "[Información] Actualización del sistema programada para el lunes",
    hora: "10:15 a.m",
    leida: true,
  },
  {
    id: 6,
    icono: UserSwitch,
    titulo: "[Solicitud] Cambio de integrante en Cuadrilla 002",
    hora: "09:50 a.m",
    leida: true,
  },
  {
    id: 7,
    icono: Warning,
    titulo: "[Alerta] Cuadrilla 005 sin líder asignado",
    hora: "09:20 a.m",
    leida: true,
  },
];

const filtroOpciones = ["Todas", "No leídas", "Leídas"];

function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState(notificacionesData);
  const [filtro, setFiltro] = useState("Todas");
  const [mostrarFiltro, setMostrarFiltro] = useState(false);

  const notificacionesFiltradas = notificaciones.filter((n) => {
    if (filtro === "No leídas") return !n.leida;
    if (filtro === "Leídas") return n.leida;
    return true;
  });

  const marcarLeida = (id) => {
    setNotificaciones((prev) =>
      prev.map((n) => (n.id === id ? { ...n, leida: true } : n)),
    );
  };

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  return (
    <MainContainer>
      <div className="flex flex-col h-full gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <EnvelopeSimpleOpen
              size={28}
              weight="fill"
              className="text-gray-900"
            />
            <h1 className="text-2xl font-bold text-gray-900">Notificaciones</h1>
            {noLeidas > 0 && (
              <span className="flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-purple-600 rounded-full">
                {noLeidas}
              </span>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setMostrarFiltro(!mostrarFiltro)}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-gray-700 transition-colors bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
            >
              <FunnelSimple size={16} weight="bold" />
              Filtrar
            </button>

            {mostrarFiltro && (
              <div className="absolute right-0 z-10 w-40 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg rounded-xl">
                {filtroOpciones.map((opcion) => (
                  <button
                    key={opcion}
                    onClick={() => {
                      setFiltro(opcion);
                      setMostrarFiltro(false);
                    }}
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

        <div className="flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-220px)]">
          {notificacionesFiltradas.length > 0 ? (
            notificacionesFiltradas.map(
              ({ id, icono: Icono, titulo, hora, leida }) => (
                <button
                  key={id}
                  onClick={() => marcarLeida(id)}
                  className={`flex items-center gap-4 w-full px-6 py-5 rounded-2xl text-left transition-all
                  ${
                    leida
                      ? "bg-gray-100 hover:bg-gray-200"
                      : "bg-white shadow-sm hover:shadow-md border-r-4 border-purple-500"
                  }`}
                >
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0
                  ${leida ? "bg-gray-300" : "bg-gray-900"}`}
                  >
                    <Icono size={20} weight="fill" className="text-white" />
                  </div>

                  <span
                    className={`flex-1 text-sm ${leida ? "text-gray-400" : "text-gray-800 font-medium"}`}
                  >
                    {titulo}
                  </span>

                  <span
                    className={`text-sm flex-shrink-0 ${leida ? "text-gray-400" : "text-gray-800 font-bold"}`}
                  >
                    {hora}
                  </span>

                  {!leida && (
                    <div className="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full" />
                  )}
                </button>
              ),
            )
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
