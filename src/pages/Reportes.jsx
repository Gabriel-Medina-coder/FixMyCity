import { useState } from "react";
import MainContainer from "../Components/MainContainer";
import { Warning, Eye, Trash, FunnelSimple } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

const reportesData = [
  { id: "001", reporte: "Bache", estado: "Urgente" },
  { id: "002", reporte: "Arbol caido", estado: "Pendiente" },
  { id: "003", reporte: "Basura", estado: "Urgente" },
  { id: "004", reporte: "Limpieza", estado: "En proceso" },
  { id: "005", reporte: "Control de trafico", estado: "Pendiente" },
  { id: "006", reporte: "Bache", estado: "Urgente" },
  { id: "007", reporte: "Control de trafico", estado: "En proceso" },
  { id: "008", reporte: "Bache", estado: "En proceso" },
  { id: "009", reporte: "Limpieza", estado: "Pendiente" },
  { id: "010", reporte: "Arbol caido", estado: "Urgente" },
  { id: "011", reporte: "Bache", estado: "En proceso" },
  { id: "012", reporte: "Bache", estado: "Resuelta" },
  { id: "013", reporte: "Control de trafico", estado: "Urgente" },
  { id: "014", reporte: "Limpieza", estado: "Urgente" },
  { id: "015", reporte: "Arbol caido", estado: "Resuelta" },
  { id: "016", reporte: "Incidente menor", estado: "Pendiente" },
  { id: "017", reporte: "Organización", estado: "En proceso" },
  { id: "018", reporte: "Accidente", estado: "Urgente" },
  { id: "019", reporte: "Bache", estado: "Resuelta" },
  { id: "020", reporte: "Control de trafico", estado: "Pendiente" },
];

const badgeColors = {
  Urgente: "bg-red-500    text-white",
  Resuelta: "bg-green-500  text-white",
  Pendiente: "bg-yellow-400 text-white",
  "En proceso": "bg-orange-400 text-white",
};

const estadoOpciones = [
  "Todos",
  "Urgente",
  "Pendiente",
  "En proceso",
  "Resuelta",
];

function Reportes() {
  const navigate = useNavigate();
  const [buscar, setBuscar] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [mostrarFiltro, setMostrarFiltro] = useState(false);
  const [reportes, setReportes] = useState(reportesData);

  const reportesFiltrados = reportes.filter((r) => {
    const coincideBusqueda =
      r.reporte.toLowerCase().includes(buscar.toLowerCase()) ||
      r.id.includes(buscar);
    const coincideEstado = filtro === "Todos" || r.estado === filtro;
    return coincideBusqueda && coincideEstado;
  });

  const handleEliminar = (id) => {
    if (window.confirm(`¿Eliminar el reporte ${id}?`)) {
      setReportes((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const handleVer = (id) => navigate(`/reportes/${id}`);

  return (
    <MainContainer>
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
              Filtrar
            </button>

            {mostrarFiltro && (
              <div className="absolute right-0 z-10 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg w-44 rounded-xl">
                {estadoOpciones.map((opcion) => (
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

        <div className="flex flex-col flex-1 overflow-hidden bg-white shadow-sm rounded-2xl">
          <table className="w-full text-sm">
            <thead className="border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-base font-bold text-left text-gray-800">
                  ID
                </th>
                <th className="px-6 py-4 text-base font-bold text-left text-gray-800">
                  Reporte
                </th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">
                  Estado
                </th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">
                  Acciones
                </th>
              </tr>
            </thead>
          </table>

          <div className="overflow-y-auto flex-1 max-h-[calc(100vh-280px)]">
            <table className="w-full text-sm">
              <tbody>
                {reportesFiltrados.length > 0 ? (
                  reportesFiltrados.map(({ id, reporte, estado }) => (
                    <tr
                      key={id}
                      className="transition-colors border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="w-20 px-6 py-3 text-gray-500">{id}</td>
                      <td className="px-6 py-3 text-gray-800">[{reporte}]</td>
                      <td className="px-6 py-3 text-center">
                        <span
                          className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${badgeColors[estado]}`}
                        >
                          {estado}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={() => handleVer(id)}
                            className="text-gray-700 transition-colors hover:text-purple-600"
                            title="Ver detalle"
                          >
                            <Eye size={22} weight="fill" />
                          </button>
                          <button
                            onClick={() => handleEliminar(id)}
                            className="text-gray-700 transition-colors hover:text-red-500"
                            title="Eliminar"
                          >
                            <Trash size={22} weight="fill" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-10 text-sm text-center text-gray-400"
                    >
                      No se encontraron reportes
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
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
