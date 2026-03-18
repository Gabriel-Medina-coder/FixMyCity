import { useState } from "react";
import MainContainer from "../Components/MainContainer";
import { UsersThree, Eye, Trash, FunnelSimple, Plus } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

const usuariosData = [
  { id: "001", nombre: "Medina Nava César Gabriel",     estado: "En cuadrilla",  esAdmin: false },
  { id: "002", nombre: "Megia Barrera Jose Eduardo",    estado: "En cuadrilla",  esAdmin: true  },
  { id: "003", nombre: "Basurto Ocampo Laura Andrea",   estado: "Sin cuadrilla", esAdmin: false },
  { id: "004", nombre: "Gutiérrez Reynoso Jonathan",    estado: "En cuadrilla",  esAdmin: false },
  { id: "006", nombre: "Valenzuela Guijosa David",      estado: "En cuadrilla",  esAdmin: false },
  { id: "007", nombre: "Araujo Muñoz Daniela",          estado: "En cuadrilla",  esAdmin: false },
  { id: "008", nombre: "Araujo Ocampo Alan Gadiel",     estado: "En cuadrilla",  esAdmin: false },
  { id: "009", nombre: "Castro Zarrabal Anthonhy",      estado: "Sin cuadrilla", esAdmin: false },
  { id: "010", nombre: "Ramírez Torres Luis Fernando",  estado: "En cuadrilla",  esAdmin: false },
  { id: "011", nombre: "Flores Mendoza Karla Patricia", estado: "Sin cuadrilla", esAdmin: false },
  { id: "012", nombre: "Hernández Pérez Miguel Ángel",  estado: "En cuadrilla",  esAdmin: true  },
];

const badgeColors = {
  "En cuadrilla":  "bg-green-500 text-white",
  "Sin cuadrilla": "bg-gray-300  text-gray-600",
};

const filtroOpciones = ["Todos", "En cuadrilla", "Sin cuadrilla", "Administrador"];

function Usuarios() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios]           = useState(usuariosData);
  const [filtro, setFiltro]               = useState("Todos");
  const [mostrarFiltro, setMostrarFiltro] = useState(false);
  const [buscar, setBuscar]               = useState("");

  const usuariosFiltrados = usuarios.filter((u) => {
    const coincideFiltro =
      filtro === "Todos"          ? true :
      filtro === "Administrador"  ? u.esAdmin :
      u.estado === filtro;
    const coincideBusqueda =
      u.nombre.toLowerCase().includes(buscar.toLowerCase()) ||
      u.id.includes(buscar);
    return coincideFiltro && coincideBusqueda;
  });

  const handleEliminar = (id) => {
    if (window.confirm(`¿Eliminar al usuario ${id}?`)) {
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
    }
  };

  const handleVer = (id) => navigate(`/usuarios/${id}`);

  return (
    <MainContainer
      sidebarActions={
        <button
          onClick={() => navigate("/usuarios/nuevo")}
          className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
        >
          <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
            <Plus size={14} weight="bold" className="text-white" />
          </div>
          Nuevo administrador
        </button>
      }
    >
      <div className="flex flex-col h-full gap-6">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UsersThree size={28} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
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

        <div className="flex flex-col flex-1 overflow-hidden bg-white shadow-sm rounded-2xl">

          <table className="w-full text-sm">
            <thead className="border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-base font-bold text-left text-gray-800">ID</th>
                <th className="px-6 py-4 text-base font-bold text-left text-gray-800">Nombre</th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Rol</th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Estado</th>
                <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Acciones</th>
              </tr>
            </thead>
          </table>

          <div className="overflow-y-auto flex-1 max-h-[calc(100vh-280px)]">
            <table className="w-full text-sm">
              <tbody>
                {usuariosFiltrados.length > 0 ? (
                  usuariosFiltrados.map(({ id, nombre, estado, esAdmin }) => (
                    <tr key={id} className="transition-colors border-b border-gray-100 hover:bg-gray-50">
                      <td className="w-20 px-6 py-3 text-gray-500">{id}</td>
                      <td className="px-6 py-3 text-gray-800">{nombre}</td>
                      <td className="px-6 py-3 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold
                          ${esAdmin ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}>
                          {esAdmin ? "Administrador" : "Voluntario"}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-center">
                        <span className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${badgeColors[estado]}`}>
                          {estado}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button onClick={() => handleVer(id)} className="text-gray-700 transition-colors hover:text-purple-600" title="Ver detalle">
                            <Eye size={22} weight="fill" />
                          </button>
                          <button onClick={() => handleEliminar(id)} className="text-gray-700 transition-colors hover:text-red-500" title="Eliminar">
                            <Trash size={22} weight="fill" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-sm text-center text-gray-400">
                      No se encontraron usuarios
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-3 text-xs text-gray-400 border-t border-gray-100">
            {usuariosFiltrados.length} usuario{usuariosFiltrados.length !== 1 ? "s" : ""} encontrado{usuariosFiltrados.length !== 1 ? "s" : ""}
          </div>
        </div>
      </div>
    </MainContainer>
  );
}

export default Usuarios;