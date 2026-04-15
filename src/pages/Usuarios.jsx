import { useState, useEffect } from "react";
import MainContainer from "../Components/MainContainer";
import Paginacion from "../Components/Paginacion";
import { UsersThree, Eye, FunnelSimple, Plus, UserMinus, Warning, X, UserCheck } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { usuariosApi } from "../api/usuarios";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../context/useAuth";

const POR_PAGINA = 20;

const ROLE_LABEL = { SUPER_ADMIN: "Super Admin", ADMIN: "Administrador", CITIZEN: "Ciudadano", VOLUNTEER: "Voluntario" };
const ROLE_BADGE = {
    SUPER_ADMIN: "bg-purple-700 text-white",
    ADMIN:       "bg-purple-100 text-purple-700",
    CITIZEN:     "bg-gray-100 text-gray-600",
    VOLUNTEER:   "bg-blue-100 text-blue-700",
};

const getRoleKey = (u) => (u.role === "CITIZEN" && u.isVolunteer) ? "VOLUNTEER" : u.role;
const STATUS_LABEL  = { ACTIVE: "Activo", INACTIVE: "Inactivo" };
const STATUS_BADGE  = { ACTIVE: "bg-green-500 text-white", INACTIVE: "bg-red-400 text-white" };

const FILTRO_OPCIONES = [
    { valor: "Todos",       label: "Todos" },
    { valor: "ADMIN",       label: "Administrador" },
    { valor: "SUPER_ADMIN", label: "Super Admin" },
    { valor: "CITIZEN",     label: "Ciudadano" },
    { valor: "VOLUNTEER",   label: "Voluntario" },
    { valor: "ACTIVE",      label: "Activo" },
    { valor: "INACTIVE",    label: "Inactivo" },
];

function ModalConfirmar({ usuario, onConfirm, onCancel, cargando }) {
    const nombre = [usuario.firstName, usuario.lastName].filter(Boolean).join(" ") || usuario.username || `Usuario #${usuario.id}`;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
                <button onClick={onCancel} className="absolute text-gray-400 top-4 right-4 hover:text-gray-600">
                    <X size={20} weight="bold" />
                </button>
                <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
                    <UserMinus size={32} weight="fill" className="text-red-500" />
                </div>
                <div className="flex flex-col items-center gap-2 text-center">
                    <h2 className="text-xl font-bold text-gray-900">¿Desactivar usuario?</h2>
                    <p className="text-sm text-gray-500">
                        <span className="font-semibold text-gray-700">{nombre}</span> no podrá iniciar sesión una vez desactivado.
                    </p>
                </div>
                <div className="flex w-full gap-3">
                    <button
                        onClick={onCancel}
                        disabled={cargando}
                        className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50 disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={cargando}
                        className="flex-1 py-3 text-sm font-semibold text-white bg-red-500 shadow-md rounded-2xl hover:bg-red-600 disabled:opacity-50"
                    >
                        {cargando ? "Desactivando..." : "Desactivar"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function ModalActivar({ usuario, onConfirm, onCancel, cargando }) {
    const nombre = [usuario.firstName, usuario.lastName].filter(Boolean).join(" ") || usuario.username || `Usuario #${usuario.id}`;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
                <button onClick={onCancel} className="absolute text-gray-400 top-4 right-4 hover:text-gray-600">
                    <X size={20} weight="bold" />
                </button>
                <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
                    <UserCheck size={32} weight="fill" className="text-green-600" />
                </div>
                <div className="flex flex-col items-center gap-2 text-center">
                    <h2 className="text-xl font-bold text-gray-900">¿Activar usuario?</h2>
                    <p className="text-sm text-gray-500">
                        <span className="font-semibold text-gray-700">{nombre}</span> podrá volver a iniciar sesión.
                    </p>
                </div>
                <div className="flex w-full gap-3">
                    <button onClick={onCancel} disabled={cargando} className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50 disabled:opacity-50">
                        Cancelar
                    </button>
                    <button onClick={onConfirm} disabled={cargando} className="flex-1 py-3 text-sm font-semibold text-white bg-green-500 shadow-md rounded-2xl hover:bg-green-600 disabled:opacity-50">
                        {cargando ? "Activando..." : "Activar"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function Usuarios() {
    const navigate = useNavigate();
    const { user: authUser } = useAuth();
    const esSuperAdmin = authUser?.role === "SUPER_ADMIN";
    const { success, error: showError } = useToast();
    const [usuarios, setUsuarios]               = useState([]);
    const [loading, setLoading]                 = useState(true);
    const [filtro, setFiltro]                   = useState("Todos");
    const [mostrarFiltro, setMostrarFiltro]     = useState(false);
    const [buscar, setBuscar]                   = useState("");
    const [error, setError]                     = useState("");
    const [pagina, setPagina]                   = useState(1);
    const [totalPaginas, setTotalPaginas]       = useState(0);
    const [totalElementos, setTotalElementos]   = useState(0);
    const [modalUsuario, setModalUsuario]       = useState(null);
    const [desactivando, setDesactivando]       = useState(false);
    const [modalActivar, setModalActivar]       = useState(null);
    const [activando, setActivando]             = useState(false);

    useEffect(() => { setPagina(1); }, [filtro, buscar]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");

        const params = { page: Math.max(pagina - 1, 0), size: POR_PAGINA, sort: "status,desc" };
        if (filtro === "VOLUNTEER")   { params.role = "CITIZEN"; params.volunteer = true; }
        else if (filtro === "CITIZEN") { params.role = "CITIZEN"; params.volunteer = false; }
        else if (filtro === "ACTIVE" || filtro === "INACTIVE") { params.status = filtro; }
        else if (filtro !== "Todos")  { params.role = filtro; }
        if (buscar.trim()) params.search = buscar.trim();

        usuariosApi.getAll(params)
            .then((res) => {
                if (cancelled) return;
                const d = res?.data ?? res;
                const content = Array.isArray(d) ? d : (Array.isArray(d?.content) ? d.content : []);
                setUsuarios(content);
                setTotalElementos(d?.totalElements ?? content.length);
                setTotalPaginas(d?.totalPages ?? Math.ceil(content.length / POR_PAGINA));
            })
            .catch((e) => {
                if (cancelled) return;
                setError(e.message);
                setUsuarios([]);
                setTotalPaginas(0);
                setTotalElementos(0);
            })
            .finally(() => { if (!cancelled) setLoading(false); });

        return () => { cancelled = true; };
    }, [pagina, filtro, buscar]);

    const usuariosPagina = usuarios;


    const handleConfirmarDesactivar = async () => {
        setDesactivando(true);
        setError("");
        try {
            await usuariosApi.disable(modalUsuario.id);
            setUsuarios((prev) =>
                prev.map((x) => x.id === modalUsuario.id ? { ...x, status: "INACTIVE" } : x)
            );
            success("Usuario desactivado correctamente");
            setModalUsuario(null);
        } catch (e) {
            const msg = e.message;
            setError(msg);
            showError(msg);
            setModalUsuario(null);
        } finally {
            setDesactivando(false);
        }
    };

    const handleConfirmarActivar = async () => {
        setActivando(true);
        setError("");
        try {
            await usuariosApi.enable(modalActivar.id);
            setUsuarios((prev) =>
                prev.map((x) => x.id === modalActivar.id ? { ...x, status: "ACTIVE" } : x)
            );
            success("Usuario activado correctamente");
            setModalActivar(null);
        } catch (e) {
            const msg = e.message;
            setError(msg);
            showError(msg);
            setModalActivar(null);
        } finally {
            setActivando(false);
        }
    };

    return (
        <>
            <MainContainer
                searchValue={buscar}
                onSearch={setBuscar}
                sidebarActions={esSuperAdmin ? (
                    <button
                        onClick={() => navigate("/usuarios/nuevo")}
                        className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
                    >
                        <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
                            <Plus size={14} weight="bold" className="text-white" />
                        </div>
                        Nuevo administrador
                    </button>
                ) : null}
            >
                <div className="flex flex-col h-full min-h-0 gap-6 overflow-hidden">

                    {/* Título + filtro */}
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
                                    <div className="absolute right-0 z-20 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg w-44 rounded-xl">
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
                            {error}
                        </div>
                    )}

                    {/* Tarjeta de tabla */}
                    <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-white shadow-sm rounded-2xl">

                        {/* Un solo contenedor con scroll — encabezado sticky */}
                        <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
                            <table className="w-full min-w-[920px] text-sm">

                                <thead className="sticky top-0 z-10 bg-white border-b-2 border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-base font-bold text-left text-gray-800">#</th>
                                    <th className="px-6 py-4 text-base font-bold text-left text-gray-800">Nombre</th>
                                    <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Rol</th>
                                    <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Estado</th>
                                    <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Acciones</th>
                                </tr>
                                </thead>

                                <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-16 text-sm text-center text-gray-400">
                                            Cargando usuarios...
                                        </td>
                                    </tr>
                                ) : usuariosPagina.length > 0 ? (
                                    usuariosPagina.map((u, i) => (
                                        <tr
                                            key={u.id}
                                            onClick={() => navigate(`/usuarios/${u.id}`)}
                                            className="transition-colors border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                                        >
                                            <td className="w-20 px-6 py-3 text-gray-500">{(pagina - 1) * POR_PAGINA + i + 1}</td>
                                            <td className="px-6 py-3">
                                                <p className="font-medium text-gray-800">
                                                    {[u.firstName, u.lastName].filter(Boolean).join(" ") || u.username}
                                                </p>
                                                <p className="text-xs text-gray-400">{u.username}</p>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${ROLE_BADGE[getRoleKey(u)] ?? "bg-gray-100 text-gray-600"}`}>
                            {ROLE_LABEL[getRoleKey(u)] ?? u.role}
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
                                                        onClick={(e) => { e.stopPropagation(); navigate(`/usuarios/${u.id}`); }}
                                                        className="text-gray-700 transition-colors hover:text-purple-600"
                                                        title="Ver detalle"
                                                    >
                                                        <Eye size={22} weight="fill" />
                                                    </button>
                                                    {u.status === "ACTIVE" && (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setModalUsuario(u); }}
                                                            className="text-gray-700 transition-colors hover:text-red-500"
                                                            title="Desactivar"
                                                        >
                                                            <UserMinus size={22} weight="fill" />
                                                        </button>
                                                    )}
                                                    {u.status === "INACTIVE" && (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setModalActivar(u); }}
                                                            className="text-gray-700 transition-colors hover:text-green-600"
                                                            title="Activar usuario"
                                                        >
                                                            <UserCheck size={22} weight="fill" />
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
                        </div>

                        {/* Footer paginación */}
                        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 shrink-0">
              <span className="text-xs text-gray-400">
                {totalElementos} usuario{totalElementos !== 1 ? "s" : ""} encontrado{totalElementos !== 1 ? "s" : ""}
              </span>
                            <Paginacion pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />
                        </div>

                    </div>
                </div>
            </MainContainer>

            {modalUsuario && (
                <ModalConfirmar
                    usuario={modalUsuario}
                    onConfirm={handleConfirmarDesactivar}
                    onCancel={() => setModalUsuario(null)}
                    cargando={desactivando}
                />
            )}

            {modalActivar && (
                <ModalActivar
                    usuario={modalActivar}
                    onConfirm={handleConfirmarActivar}
                    onCancel={() => setModalActivar(null)}
                    cargando={activando}
                />
            )}
        </>
    );
}

export default Usuarios;