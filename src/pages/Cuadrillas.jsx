import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  UsersThree,
  Eye,
  Pencil,
  Trash,
  FunnelSimple,
  Plus,
} from "@phosphor-icons/react";

const cuadrillasData = [
  { id: "001", nombre: "Cuadrilla 001", estado: "activa" },
  { id: "002", nombre: "Cuadrilla 002", estado: "pendiente" },
  { id: "003", nombre: "Cuadrilla 003", estado: "activa" },
  { id: "004", nombre: "Cuadrilla 004", estado: "activa" },
  { id: "005", nombre: "Cuadrilla 005", estado: "activa" },
  { id: "006", nombre: "Cuadrilla 006", estado: "activa" },
  { id: "007", nombre: "Cuadrilla 007", estado: "activa" },
];

const badgeColors = {
  activa: "bg-green-500 text-white",
  pendiente: "bg-gray-300  text-gray-600",
  inactiva: "bg-red-400   text-white",
};

const estadoOpciones = ["Todos", "activa", "pendiente", "inactiva"];

function Cuadrillas() {
  const navigate = useNavigate();
  const [cuadrillas, setCuadrillas] = useState(cuadrillasData);
  const [filtro, setFiltro] = useState("Todos");
  const [mostrarFiltro, setMostrarFiltro] = useState(false);

  const cuadrillasFiltradas = cuadrillas.filter((c) =>
    filtro === "Todos" ? true : c.estado === filtro,
  );

  const handleEliminar = (id) => {
    if (window.confirm(`¿Eliminar la cuadrilla ${id}?`)) {
      setCuadrillas((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleVer = (id) => navigate(`/cuadrillas/${id}`);
  const handleEditar = (id) => navigate(`/cuadrillas/${id}/editar`);
  const handleNueva = () => navigate("/cuadrillas/nueva");

  const sidebarActions = (
    <button
      onClick={handleNueva}
      className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
    >
      <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
        <Plus size={14} weight="bold" className="text-white" />
      </div>
      Nueva cuadrilla
    </button>
  );

  return (
    <MainContainer sidebarActions={sidebarActions}>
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
              Filtrar
            </button>

            {mostrarFiltro && (
              <div className="absolute right-0 z-10 w-40 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg rounded-xl">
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
                  Nombre cuadrilla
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
                {cuadrillasFiltradas.length > 0 ? (
                  cuadrillasFiltradas.map(({ id, nombre, estado }) => (
                    <tr
                      key={id}
                      className="transition-colors border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="w-20 px-6 py-3 text-gray-500">{id}</td>
                      <td className="px-6 py-3 text-gray-800">{nombre}</td>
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
                            title="Ver"
                          >
                            <Eye size={22} weight="fill" />
                          </button>
                          <button
                            onClick={() => handleEditar(id)}
                            className="text-gray-700 transition-colors hover:text-blue-500"
                            title="Editar"
                          >
                            <Pencil size={22} weight="fill" />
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
                      No se encontraron cuadrillas
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-3 text-xs text-gray-400 border-t border-gray-100">
            {cuadrillasFiltradas.length} cuadrilla
            {cuadrillasFiltradas.length !== 1 ? "s" : ""} encontrada
            {cuadrillasFiltradas.length !== 1 ? "s" : ""}
          </div>
        </div>
      </div>
    </MainContainer>
  );
}

export default Cuadrillas;
