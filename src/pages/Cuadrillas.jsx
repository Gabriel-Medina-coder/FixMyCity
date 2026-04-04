import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import { UsersThree, Eye, Pencil, FunnelSimple, Plus } from "@phosphor-icons/react";
import { cuadrillasApi } from "../api/cuadrillas";

const STATUS_LABEL = { ACTIVE: "Activo", INACTIVE: "Inactivo", PAUSED: "Pausado" };
const STATUS_BADGE = {
  ACTIVE:   "bg-green-500 text-white",
  INACTIVE: "bg-gray-400 text-white",
  PAUSED:   "bg-yellow-400 text-white",
};

const FILTRO_OPCIONES = [
  { valor: "Todos",    label: "Todos" },
  { valor: "ACTIVE",   label: "Activo" },
  { valor: "INACTIVE", label: "Inactivo" },
  { valor: "PAUSED",   label: "Pausado" },
];

function Cuadrillas() {
  const navigate = useNavigate();
  const [cuadrillas, setCuadrillas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [mostrarFiltro, setMostrarFiltro] = useState(false);

  useEffect(() => {
    cuadrillasApi
      .getAll()
      .then((res) => setCuadrillas(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtradas = cuadrillas.filter((c) => {
    const coincideEstado = filtro === "Todos" || c.status === filtro;
    const coincideBusqueda =
      c.name?.toLowerCase().includes(buscar.toLowerCase()) ||
      c.municipality?.toLowerCase().includes(buscar.toLowerCase()) ||
      String(c.id).includes(buscar);
    return coincideEstado && coincideBusqueda;
  });

  const sidebarActions = (
    <button
      onClick={() => navigate("/cuadrillas/nueva")}
      className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
    >
      <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
        <Plus size={14} weight="bold" className="text-white" />
      </div>
      Nueva cuadrilla
    </button>
  );

  return (
    <MainContainer sidebarActions={sidebarActions} searchValue={buscar} onSearch={setBuscar}>
      <div className="flex flex-col h-full gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UsersThree size={28} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">Cuadrillas</h1>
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
              <div className="absolute right-0 z-10 w-40 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg rounded-xl">
                {FILTRO_OPCIONES.map(({ valor, label }) => (
                  <button
                    key={valor}
                    onClick={() => { setFiltro(valor); setMostrarFiltro(false); }}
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
                <th className="px-6 py-4 text-base font-bold text-left text-gray-800">Nombre cuadrilla</th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Estado</th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Acciones</th>
              </tr>
            </thead>
          </table>

          <div className="overflow-y-auto flex-1 max-h-[calc(100vh-280px)]">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <span className="text-sm text-gray-400">Cargando cuadrillas...</span>
              </div>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {filtradas.length > 0 ? (
                    filtradas.map((c) => (
                      <tr key={c.id} className="transition-colors border-b border-gray-100 hover:bg-gray-50">
                        <td className="w-20 px-6 py-3 text-gray-500">{c.id}</td>
                        <td className="px-6 py-3 text-gray-800">{c.name}</td>
                        <td className="px-6 py-3 text-center">
                          <span className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[c.status] ?? "bg-gray-200 text-gray-700"}`}>
                            {STATUS_LABEL[c.status] ?? c.status}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-center">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              onClick={() => navigate(`/cuadrillas/${c.id}`)}
                              className="text-gray-700 transition-colors hover:text-purple-600"
                              title="Ver"
                            >
                              <Eye size={22} weight="fill" />
                            </button>
                            <button
                              onClick={() => navigate(`/cuadrillas/${c.id}/editar`)}
                              className="text-gray-700 transition-colors hover:text-blue-500"
                              title="Editar"
                            >
                              <Pencil size={22} weight="fill" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-sm text-center text-gray-400">
                        No se encontraron cuadrillas
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          <div className="px-6 py-3 text-xs text-gray-400 border-t border-gray-100">
            {filtradas.length} cuadrilla{filtradas.length !== 1 ? "s" : ""} encontrada{filtradas.length !== 1 ? "s" : ""}
          </div>
        </div>
      </div>
    </MainContainer>
  );
}

export default Cuadrillas;
