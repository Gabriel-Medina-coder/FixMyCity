import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft, UsersThree, Plus, X, SquaresFour, Warning,
  UsersThree as UsersIcon, EnvelopeSimpleOpen,
} from "@phosphor-icons/react";
import { usuariosApi } from "../api/usuarios";
import { modulosApi } from "../api/modulos";
import { useToast } from "../hooks/useToast";

const ROLE_LABEL  = { SUPER_ADMIN: "Super Admin", ADMIN: "Administrador", CITIZEN: "Ciudadano" };
const ROLE_BADGE  = {
  SUPER_ADMIN: "bg-purple-700 text-white",
  ADMIN:       "bg-purple-100 text-purple-700",
  CITIZEN:     "bg-gray-100 text-gray-600",
};
const STATUS_LABEL = { ACTIVE: "Activo", INACTIVE: "Inactivo" };
const STATUS_BADGE = { ACTIVE: "bg-green-500 text-white", INACTIVE: "bg-red-400 text-white" };

const ICON_MAP = {
  asignaciones:   SquaresFour,
  reportes:       Warning,
  cuadrillas:     UsersIcon,
  notificaciones: EnvelopeSimpleOpen,
  usuarios:       UsersThree,
};

function iconoPorNombre(name = "") {
  const key = name.toLowerCase();
  return Object.entries(ICON_MAP).find(([k]) => key.includes(k))?.[1] ?? SquaresFour;
}

function UsuarioDetalle() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { id }    = useParams();
  const promoting = location.state?.promoting ?? false;

  const [usuario, setUsuario]               = useState(null);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState("");
  const [modulosDisponibles, setModulosDisponibles] = useState([]);
  const [modulosIds, setModulosIds]         = useState([]);
  const [modulosOrig, setModulosOrig]       = useState([]);
  const [guardando, setGuardando]           = useState(false);
  const [msgOk, setMsgOk]                   = useState("");

  const { success, error: showError } = useToast();

  useEffect(() => {
    let usuarioCargado = null;
    Promise.all([usuariosApi.getById(id), modulosApi.getAll()])
      .then(([usuarioRes, todosRes]) => {
        const u = usuarioRes?.data ?? usuarioRes;
        usuarioCargado = u;
        setUsuario(u);

        const todosData = todosRes?.data ?? todosRes ?? [];
        const disponibles = (Array.isArray(todosData) ? todosData : (todosData?.content ?? [])).map((m) => ({
          id: String(m.id),
          label: m.name,
          icono: iconoPorNombre(m.name),
        }));
        setModulosDisponibles(disponibles);

        return modulosApi.getByUser(u.username);
      })
      .then((userModulosRes) => {
        const raw = userModulosRes?.data ?? userModulosRes ?? [];
        const list = Array.isArray(raw) ? raw : (raw?.content ?? []);
        const ids = list.map((m) => String(typeof m === "object" ? m.id : m)).filter(Boolean);
        setModulosIds(ids);
        setModulosOrig(ids);
      })
      .catch((e) => {
        if (usuarioCargado) {
          // El usuario cargó bien pero falló la carga de módulos — no bloquear la página
          setModulosIds([]);
          setModulosOrig([]);
          setError(e.message ?? "No se pudieron cargar los módulos");
        } else {
          setError("No se pudo cargar el usuario");
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const esAdmin = promoting || usuario?.role === "ADMIN" || usuario?.role === "SUPER_ADMIN";
  const hayCambios =
    JSON.stringify([...modulosIds].sort()) !== JSON.stringify([...modulosOrig].sort());

  const toggleModulo = (mid) => {
    setModulosIds((prev) =>
      prev.includes(mid) ? prev.filter((m) => m !== mid) : [...prev, mid]
    );
  };

  const handleGuardar = async () => {
    setGuardando(true);
    setError("");
    try {
      await usuariosApi.updatePermissions(usuario.id, modulosIds.map(Number).filter((n) => !isNaN(n)));
      setModulosOrig([...modulosIds]);
      success(promoting ? "Usuario promovido a administrador" : "Permisos actualizados correctamente");
      setMsgOk(promoting ? "Usuario promovido a administrador" : "Permisos actualizados");
      setTimeout(() => setMsgOk(""), 3000);
    } catch (e) {
      const msg = e.message;
      setError(msg);
      showError(msg);
    } finally {
      setGuardando(false);
    }
  };

  const handleCancelar = () => {
    setModulosIds([...modulosOrig]);
    setError("");
  };

  if (loading) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center h-full">
          <span className="text-sm text-gray-400">Cargando usuario...</span>
        </div>
      </MainContainer>
    );
  }

  if (error && !usuario) {
    return (
      <MainContainer>
        <div className="flex flex-col items-center justify-center gap-4 h-full">
          <p className="text-sm text-red-500">{error}</p>
          <button onClick={() => navigate("/usuarios")} className="text-sm text-purple-600 hover:underline">
            Volver a usuarios
          </button>
        </div>
      </MainContainer>
    );
  }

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
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/usuarios")} className="text-gray-700 transition-colors hover:text-gray-900">
            <ArrowLeft size={26} weight="bold" />
          </button>
          <UsersThree size={26} weight="fill" className="text-gray-900" />
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
        </div>

        <div className="overflow-hidden bg-white shadow-sm rounded-2xl">
          {/* Banner */}
          <div className="w-full h-36" style={{ backgroundColor: "#d8c8e8" }} />

          {/* Avatar + nombre */}
          <div className="flex items-end gap-4 px-8 pb-6 -mt-12">
            <div className="flex-shrink-0 w-24 h-24 overflow-hidden bg-gray-200 border-4 border-white rounded-full shadow-md">
              <div className="flex items-center justify-center w-full h-full bg-purple-100">
                <UsersThree size={36} weight="fill" className="text-purple-400" />
              </div>
            </div>
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h2 className="text-xl font-bold text-gray-900">
                {usuario.firstName} {usuario.lastName}
              </h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROLE_BADGE[usuario.role] ?? "bg-gray-100 text-gray-600"}`}>
                {ROLE_LABEL[usuario.role] ?? usuario.role}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_BADGE[usuario.status] ?? "bg-gray-200 text-gray-700"}`}>
                {STATUS_LABEL[usuario.status] ?? usuario.status}
              </span>
            </div>
          </div>

          {/* Datos */}
          <div className={`grid grid-cols-1 gap-8 px-8 pb-8 ${esAdmin ? "md:grid-cols-2" : ""}`}>
            {/* Info básica */}
            <div className="flex flex-col gap-4">
              {[
                { label: "Usuario",    valor: usuario.username },
                { label: "Correo",     valor: usuario.email },
                { label: "Municipio",  valor: usuario.municipality ?? "-" },
              ].map(({ label, valor }) => (
                <div key={label} className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-gray-700">{label}</label>
                  <div className="px-5 py-3 text-sm text-gray-600 bg-white border-2 border-purple-300 rounded-full">
                    {valor}
                  </div>
                </div>
              ))}
            </div>

            {/* Módulos (solo admin) */}
            {esAdmin && (
              <div className="flex flex-col gap-3">
                <label className="text-sm font-semibold text-gray-700">Módulos con acceso</label>

                <div className="flex flex-col gap-2">
                  {modulosDisponibles.map(({ id: mid, label, icono: Icono }) => {
                    const activo = modulosIds.includes(mid);
                    const IconComponent = Icono;
                    return (
                      <button
                        key={mid}
                        onClick={() => toggleModulo(mid)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors
                          ${activo ? "border-purple-400 bg-purple-50 text-purple-700" : "border-gray-200 bg-white text-gray-500 hover:border-purple-200"}`}
                      >
                        <div className="flex items-center gap-3">
                          <IconComponent size={16} weight="fill" className={activo ? "text-purple-600" : "text-gray-400"} />
                          {label}
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
                          ${activo ? "bg-purple-600 border-purple-600" : "border-gray-300"}`}>
                          {activo && (
                            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {error && <p className="text-sm text-red-500">{error}</p>}
                {msgOk && <p className="text-sm text-green-600">{msgOk}</p>}

                {hayCambios && (
                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={handleCancelar}
                      className="flex-1 py-3 text-sm font-semibold text-white bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleGuardar}
                      disabled={guardando}
                      className="flex-1 py-3 text-sm font-semibold text-white bg-green-500 shadow-md rounded-2xl hover:bg-green-600 disabled:opacity-60"
                    >
                      {guardando ? "Guardando..." : "Guardar"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainContainer>
  );
}

export default UsuarioDetalle;
