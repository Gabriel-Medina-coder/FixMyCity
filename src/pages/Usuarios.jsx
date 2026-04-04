import { useState, useEffect } from "react";
import MainContainer from "../Components/MainContainer";
import { UsersThree, Eye, FunnelSimple, Plus, UserMinus } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { usuariosApi } from "../api/usuarios";

const ROLE_LABEL = { SUPER_ADMIN: "Super Admin", ADMIN: "Administrador", CITIZEN: "Ciudadano" };
const ROLE_BADGE = {
  SUPER_ADMIN: "bg-purple-700 text-white",
  ADMIN:       "bg-purple-100 text-purple-700",
  CITIZEN:     "bg-gray-100 text-gray-600",
};
const STATUS_LABEL  = { ACTIVE: "Activo", INACTIVE: "Inactivo" };
const STATUS_BADGE  = { ACTIVE: "bg-green-500 text-white", INACTIVE: "bg-red-400 text-white" };

const FILTRO_OPCIONES = [
  { valor: "Todos",      label: "Todos" },
  { valor: "ADMIN",      label: "Administrador" },
  { valor: "SUPER_ADMIN",label: "Super Admin" },
  { valor: "CITIZEN",    label: "Ciudadano" },
  { valor: "ACTIVE",     label: "Activo" },
  { valor: "INACTIVE",   label: "Inactivo" },
];

function Usuarios() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [filtro, setFiltro]               = useState("Todos");
  const [mostrarFiltro, setMostrarFiltro] = useState(false);
  const [buscar, setBuscar]               = useState("");
  const [error, setError]                 = useState("");

  useEffect(() => {
    usuariosApi.getAll()
      .then((res) => setUsuarios(res.data ?? []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const usuariosFiltrados = usuarios.filter((u) => {
    const coincideFiltro =
      filtro === "Todos"   ? true :
      filtro === "ACTIVE" || filtro === "INACTIVE"
        ? u.status === filtro
        : u.role === filtro;
    const nombre = `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim();
    const coincideBusqueda =
      nombre.toLowerCase().includes(buscar.toLowerCase()) ||
      u.username?.toLowerCase().includes(buscar.toLowerCase()) ||
      String(u.id).includes(buscar);
    return coincideFiltro && coincideBusqueda;
  });

  const handleDesactivar = async (u) => {
    if (!window.confirm(`¿Desactivar a ${u.firstName} ${u.lastName}?`)) return;
    try {
      await usuariosApi.disable(u.id);
      setUsuarios((prev) =>
        prev.map((x) => x.id === u.id ? { ...x, status: "INACTIVE" } : x)
      );
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <MainContainer
      searchValue={buscar}
      onSearch={setBuscar}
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

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setMostrarFiltro(!mostrarFiltro)}
                className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-gray-700 transition-colors bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
              >
                <FunnelSimple size={16} weight="bold" />
                {filtro === "Todos" ? "Filtrar" : FILTRO_OPCIONES.find(f => f.valor === filtro)?.label}
              </button>
              {mostrarFiltro && (
                <div className="absolute right-0 z-10 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg w-44 rounded-xl">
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
        </div>

        {error && (
          <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
            Error al cargar usuarios: {error}
          </div>
        )}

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
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <span className="text-sm text-gray-400">Cargando usuarios...</span>
              </div>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {usuariosFiltrados.length > 0 ? (
                    usuariosFiltrados.map((u) => (
                      <tr key={u.id} className="transition-colors border-b border-gray-100 hover:bg-gray-50">
                        <td className="w-20 px-6 py-3 text-gray-500">{u.id}</td>
                        <td className="px-6 py-3">
                          <p className="font-medium text-gray-800">
                            {u.firstName} {u.lastName}
                          </p>
                          <p className="text-xs text-gray-400">{u.username}</p>
                        </td>
                        <td className="px-6 py-3 text-center">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${ROLE_BADGE[u.role] ?? "bg-gray-100 text-gray-600"}`}>
                            {ROLE_LABEL[u.role] ?? u.role}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-center">
                          <span className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[u.status] ?? "bg-gray-200 text-gray-700"}`}>
                            {STATUS_LABEL[u.status] ?? u.status}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-center">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              onClick={() => navigate(`/usuarios/${u.id}`)}
                              className="text-gray-700 transition-colors hover:text-purple-600"
                              title="Ver detalle"
                            >
                              <Eye size={22} weight="fill" />
                            </button>
                            {u.status === "ACTIVE" && (
                              <button
                                onClick={() => handleDesactivar(u)}
                                className="text-gray-700 transition-colors hover:text-red-500"
                                title="Desactivar"
                              >
                                <UserMinus size={22} weight="fill" />
                              </button>
                            )}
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
            )}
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
