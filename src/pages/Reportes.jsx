import { useState, useEffect } from "react";
import MainContainer from "../Components/MainContainer";
import { Warning, Eye, FunnelSimple } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { reportesApi } from "../api/reportes";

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

const FILTRO_OPCIONES = [
  { valor: "Todos",        label: "Todos" },
  { valor: "REGISTERED",   label: "Registrado" },
  { valor: "PENDING_VOTE", label: "En votación" },
  { valor: "ACCEPTED",     label: "Aceptado" },
  { valor: "ON_THE_WAY",   label: "En camino" },
  { valor: "IN_PROGRESS",  label: "En proceso" },
  { valor: "CLOSED",       label: "Cerrado" },
  { valor: "REJECTED",     label: "Rechazado" },
];

function Reportes() {
  const navigate = useNavigate();
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState("");
  const [filtro, setFiltro] = useState("Todos");

  const [mostrarFiltro, setMostrarFiltro] = useState(false);

  useEffect(() => {
    reportesApi
      .getAll()
      .then((res) => setReportes(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  const reportesFiltrados = reportes.filter((r) => {
    const coincideBusqueda =
      r.title.toLowerCase().includes(buscar.toLowerCase()) ||
      String(r.id).includes(buscar);
    const coincideEstado = filtro === "Todos" || r.status === filtro;
    return coincideBusqueda && coincideEstado;
  });

  return (
    <MainContainer searchValue={buscar} onSearch={setBuscar}>
      <div className="flex flex-col h-full gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Warning size={28} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
          </div>

          <div className="relative">
            <button
              onClick={() => setMostrarFiltro(!mostrarFiltro)}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-gray-700 transition-colors bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
            >
              <FunnelSimple size={16} weight="bold" />
              {filtro === "Todos" ? "Filtrar" : STATUS_LABEL[filtro]}
            </button>

            {mostrarFiltro && (
              <div className="absolute right-0 z-10 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg w-44 rounded-xl">
                {FILTRO_OPCIONES.map(({ valor, label }) => (
                  <button
                    key={valor}
                    onClick={() => {
                      setFiltro(valor);
                      setMostrarFiltro(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-gray-50
                      ${filtro === valor ? "font-semibold text-purple-600 bg-purple-50" : "text-gray-700"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col flex-1 overflow-hidden bg-white shadow-sm rounded-2xl">
          <table className="w-full text-sm">
            <thead className="border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-base font-bold text-left text-gray-800">ID</th>
                <th className="px-6 py-4 text-base font-bold text-left text-gray-800">Reporte</th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Estado</th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Acciones</th>
              </tr>
            </thead>
          </table>

          <div className="overflow-y-auto flex-1 max-h-[calc(100vh-280px)]">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <span className="text-sm text-gray-400">Cargando reportes...</span>
              </div>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {reportesFiltrados.length > 0 ? (
                    reportesFiltrados.map((r) => (
                      <tr
                        key={r.id}
                        className="transition-colors border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="w-20 px-6 py-3 text-gray-500">{r.id}</td>
                        <td className="px-6 py-3 text-gray-800">{r.title}</td>
                        <td className="px-6 py-3 text-center">
                          <span
                            className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${
                              STATUS_BADGE[r.status] ?? "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {STATUS_LABEL[r.status] ?? r.status}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-center">
                          <button
                            onClick={() => navigate(`/reportes/${r.id}`)}
                            className="text-gray-700 transition-colors hover:text-purple-600"
                            title="Ver detalle"
                          >
                            <Eye size={22} weight="fill" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-sm text-center text-gray-400">
                        No se encontraron reportes
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          <div className="px-6 py-3 text-xs text-gray-400 border-t border-gray-100">
            {reportesFiltrados.length} reporte
            {reportesFiltrados.length !== 1 ? "s" : ""} encontrado
            {reportesFiltrados.length !== 1 ? "s" : ""}
          </div>
        </div>
      </div>
    </MainContainer>
  );
}

export default Reportes;
