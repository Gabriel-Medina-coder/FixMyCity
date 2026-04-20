import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import Paginacion from "../Components/Paginacion";
import { UsersThree, Eye, Pencil, FunnelSimple, Plus, Pause, CheckCircle, X } from "@phosphor-icons/react";
import { cuadrillasApi } from "../api/cuadrillas";
import { useToast } from "../hooks/useToast";

const POR_PAGINA_API = 20;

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

function ConfirmModal({ onClose, onConfirm, loading, icono: Icono, iconoBg, iconoColor, titulo, descripcion, nombre, textoBoton, botonBg, botonHover }) {
    const IconComponent = Icono;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
                <button onClick={onClose} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
                    <X size={20} weight="bold" />
                </button>
                <div className={`flex items-center justify-center w-16 h-16 ${iconoBg} rounded-full`}>
                    <IconComponent size={32} weight="fill" className={iconoColor} />
                </div>
                <div className="flex flex-col items-center gap-2 text-center">
                    <h2 className="text-lg font-bold text-gray-900">{titulo}</h2>
                    <p className="text-sm text-gray-600">{descripcion}</p>
                    <p className="text-base font-bold text-purple-600">[{nombre}]</p>
                </div>
                <div className="flex w-full gap-3">
                    <button onClick={onClose} disabled={loading} className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50 disabled:opacity-50">
                        Cancelar
                    </button>
                    <button onClick={onConfirm} disabled={loading} className={`flex-1 py-3 text-sm font-semibold text-white shadow-md rounded-2xl disabled:opacity-50 ${botonBg} ${botonHover}`}>
                        {loading ? "..." : textoBoton}
                    </button>
                </div>
            </div>
        </div>
    );
}

function Cuadrillas() {
    const navigate = useNavigate();
    const location = useLocation();
    const { success, error: showError } = useToast();
    const [cuadrillas, setCuadrillas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [buscar, setBuscar] = useState("");
    const [filtro, setFiltro] = useState("Todos");
    const [mostrarFiltro, setMostrarFiltro] = useState(false);
    const [pagina, setPagina] = useState(1);
    const [modalAccion, setModalAccion] = useState(null);
    const [accionando, setAccionando] = useState(false);
    const [totalPaginas, setTotalPaginas] = useState(0);
    const [totalElementos, setTotalElementos] = useState(0);

    const handleBuscarChange = (value) => {
        setBuscar(value);
        setPagina(1);
    };

    const handleFiltroChange = (value) => {
        setFiltro(value);
        setMostrarFiltro(false);
        setPagina(1);
    };

    const abrirAccion = (squad, accion) => {
        setModalAccion({ squad, accion });
    };

    const cerrarAccion = () => setModalAccion(null);

    const handleConfirmarAccion = async () => {
        if (!modalAccion) return;
        const { squad, accion } = modalAccion;
        setAccionando(true);
        try {
            if (accion === "disable") {
                await cuadrillasApi.disable(squad.id);
            } else {
                await cuadrillasApi.enable(squad.id);
            }

            const nuevoStatus = accion === "disable" ? "INACTIVE" : "ACTIVE";
            setCuadrillas((prev) => prev.map((c) => (c.id === squad.id ? { ...c, status: nuevoStatus } : c)));
            success(accion === "disable" ? "Cuadrilla deshabilitada correctamente" : "Cuadrilla reactivada correctamente");
            setModalAccion(null);
        } catch (e) {
            const msg = e.message;
            setModalAccion(null);
            showError(msg);
        } finally {
            setAccionando(false);
        }
    };

    const cargarCuadrillas = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page: Math.max(pagina - 1, 0),
                size: POR_PAGINA_API,
            };

            if (filtro !== "Todos") {
                params.status = filtro;
            }

            if (buscar && buscar.trim() !== "") {
                params.search = buscar.trim();
            }

            const res = await cuadrillasApi.getAll(params);
            const d = res?.data?.data;
            const content = Array.isArray(d?.content) ? d.content : [];

            setCuadrillas(content);
            setTotalElementos(d?.totalElements ?? content.length);
            setTotalPaginas(d?.totalPages ?? 1);
        } catch (error) {
            console.error("Error cargando cuadrillas:", error);
            showError("Error al cargar las cuadrillas");
        } finally {
            setLoading(false);
        }
    }, [pagina, filtro, buscar, showError]);

    useEffect(() => {
        cargarCuadrillas();
    }, [cargarCuadrillas, location.key]);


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
        <>
            <MainContainer sidebarActions={sidebarActions} searchValue={buscar} onSearch={handleBuscarChange}>
                <div className="flex flex-col h-full min-h-0 gap-6 overflow-hidden">

                    {/* Título + filtro */}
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
                                <div className="absolute right-0 z-20 w-40 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg rounded-xl">
                                    {FILTRO_OPCIONES.map(({ valor, label }) => (
                                        <button
                                            key={valor}
                                            onClick={() => handleFiltroChange(valor)}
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

                    {/* Tarjeta de tabla */}
                    <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-white shadow-sm rounded-2xl">

                        {/* Un solo contenedor con scroll — encabezado sticky */}
                        <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
                            <table className="w-full min-w-[760px] text-sm">

                                <thead className="sticky top-0 z-10 bg-white border-b-2 border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-base font-bold text-left text-gray-800">#</th>
                                    <th className="px-6 py-4 text-base font-bold text-left text-gray-800">Nombre cuadrilla</th>
                                    <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Estado</th>
                                    <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Acciones</th>
                                </tr>
                                </thead>

                                <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-16 text-sm text-center text-gray-400">
                                            Cargando cuadrillas...
                                        </td>
                                    </tr>
                                ) : cuadrillas.length > 0 ? (
                                        cuadrillas.map((c, i) => (
                                        <tr
                                            key={c.id}
                                            onClick={() => navigate(`/cuadrillas/${c.id}`)}
                                            className="transition-colors border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                                        >
                                            <td className="w-20 px-6 py-3 text-gray-500">{(pagina - 1) * POR_PAGINA_API + i + 1}</td>
                                            <td className="px-6 py-3 text-gray-800">{c.name}</td>
                                            <td className="px-6 py-3 text-center">
                          <span className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[c.status] ?? "bg-gray-200 text-gray-700"}`}>
                            {STATUS_LABEL[c.status] ?? c.status}
                          </span>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); navigate(`/cuadrillas/${c.id}`); }}
                                                        className="text-gray-700 transition-colors hover:text-purple-600"
                                                        title="Ver"
                                                    >
                                                        <Eye size={22} weight="fill" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); navigate(`/cuadrillas/${c.id}/editar`); }}
                                                        className="text-gray-700 transition-colors hover:text-blue-500"
                                                        title="Editar"
                                                    >
                                                        <Pencil size={22} weight="fill" />
                                                    </button>
                                                    {c.status === "INACTIVE" ? (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); abrirAccion(c, "enable"); }}
                                                            className="text-gray-700 transition-colors hover:text-green-600"
                                                            title="Reactivar"
                                                        >
                                                            <CheckCircle size={22} weight="fill" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); abrirAccion(c, "disable"); }}
                                                            className="text-gray-700 transition-colors hover:text-yellow-500"
                                                            title="Deshabilitar"
                                                        >
                                                            <Pause size={22} weight="fill" />
                                                        </button>
                                                    )}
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
                        </div>

                        {/* Footer paginación */}
                        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 shrink-0">
              <span className="text-xs text-gray-400">
                {totalElementos} cuadrilla{totalElementos !== 1 ? "s" : ""} encontrada{totalElementos !== 1 ? "s" : ""}
              </span>
                            <Paginacion pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />
                        </div>

                    </div>
                </div>
            </MainContainer>

            {modalAccion && (
                <ConfirmModal
                    onClose={cerrarAccion}
                    onConfirm={handleConfirmarAccion}
                    loading={accionando}
                    icono={modalAccion.accion === "disable" ? Pause : CheckCircle}
                    iconoBg={modalAccion.accion === "disable" ? "bg-yellow-100" : "bg-green-100"}
                    iconoColor={modalAccion.accion === "disable" ? "text-yellow-500" : "text-green-600"}
                    titulo={modalAccion.accion === "disable" ? "¿Deshabilitar cuadrilla?" : "¿Reactivar cuadrilla?"}
                    descripcion={modalAccion.accion === "disable"
                        ? "Pasará a estado inactivo y no podrá seleccionarse para nuevas asignaciones."
                        : "Volverá a estar activa y podrá seleccionarse nuevamente."}
                    nombre={modalAccion.squad.name ?? `Cuadrilla ${modalAccion.squad.id}`}
                    textoBoton={modalAccion.accion === "disable" ? "Deshabilitar" : "Reactivar"}
                    botonBg={modalAccion.accion === "disable" ? "bg-yellow-500" : "bg-green-500"}
                    botonHover={modalAccion.accion === "disable" ? "hover:bg-yellow-600" : "hover:bg-green-600"}
                />
            )}
        </>
    );
}

export default Cuadrillas;