import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft, UsersThree, Plus, SquaresFour, Warning,
  UsersThree as UsersIcon, EnvelopeSimpleOpen,
  User, Envelope, MapPin, Shield, Lock, IdentificationCard,
} from "@phosphor-icons/react";
import { usuariosApi } from "../api/usuarios";
import { modulosApi } from "../api/modulos";
import { useToast } from "../hooks/useToast";
import { useAuth } from "../context/useAuth";

const ROLE_LABEL  = { SUPER_ADMIN: "Super Admin", ADMIN: "Administrador", CITIZEN: "Ciudadano", VOLUNTEER: "Voluntario" };
const ROLE_BADGE  = {
  SUPER_ADMIN: "bg-purple-700 text-white",
  ADMIN:       "bg-purple-100 text-purple-700",
  CITIZEN:     "bg-gray-100 text-gray-600",
  VOLUNTEER:   "bg-blue-100 text-blue-700",
};

const getRoleKey = (u) => (u?.role === "CITIZEN" && u?.isVolunteer) ? "VOLUNTEER" : u?.role;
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

function Campo({ Icon, label, valor, mono = false }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-purple-50 flex-shrink-0">
        <Icon size={17} weight="fill" className="text-purple-500" />
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide leading-none mb-0.5">
          {label}
        </span>
        <span className={`text-sm font-medium text-gray-800 truncate ${mono ? "font-mono tracking-widest" : ""}`}>
          {valor}
        </span>
      </div>
    </div>
  );
}

function UsuarioDetalle() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { id }    = useParams();
  const promoting = location.state?.promoting ?? false;

  const [usuario, setUsuario]                       = useState(null);
  const [loading, setLoading]                       = useState(true);
  const [error, setError]                           = useState("");
  const [modulosDisponibles, setModulosDisponibles] = useState([]);
  const [modulosIds, setModulosIds]                 = useState([]);
  const [modulosOrig, setModulosOrig]               = useState([]);
  const [guardando, setGuardando]                   = useState(false);
  const [msgOk, setMsgOk]                           = useState("");

  const { user: authUser } = useAuth();
  const esSuperAdmin = authUser?.role === "SUPER_ADMIN";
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

  const roleKey    = getRoleKey(usuario);
  const fullName   = [usuario.firstName, usuario.lastName].filter(Boolean).join(" ") || usuario.username;
  const initials   = usuario.username?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <MainContainer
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
      <div className="flex flex-col h-full gap-6">

        {/* Encabezado */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/usuarios")} className="text-gray-700 transition-colors hover:text-gray-900">
            <ArrowLeft size={26} weight="bold" />
          </button>
          <UsersThree size={26} weight="fill" className="text-gray-900" />
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
        </div>

        <div className="flex flex-col flex-1 gap-4 min-h-0">

          {/* Tarjeta hero */}
          <div className="overflow-hidden bg-white shadow-sm rounded-2xl">
            <div className="h-36 w-full" style={{ background: "linear-gradient(135deg, #c4b5fd 0%, #a78bfa 50%, #7c3aed 100%)" }} />
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 px-8 pb-6 -mt-12">
              <div className="flex-shrink-0 w-24 h-24 rounded-full border-4 border-white shadow-lg bg-white overflow-hidden">
                <div className="flex items-center justify-center w-full h-full bg-purple-100">
                  <span className="text-2xl font-bold text-purple-600">{initials}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:mb-2">
                <h2 className="text-2xl font-bold text-gray-900 leading-tight bg-white px-3 py-1 rounded-xl shadow-sm self-start">
                  {fullName}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROLE_BADGE[roleKey] ?? "bg-gray-100 text-gray-600"}`}>
                    {ROLE_LABEL[roleKey] ?? usuario.role}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_BADGE[usuario.status] ?? "bg-gray-200 text-gray-700"}`}>
                    {STATUS_LABEL[usuario.status] ?? usuario.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Grid inferior */}
          <div className={`grid grid-cols-1 gap-4 flex-1 ${esAdmin ? "lg:grid-cols-2" : ""}`}>

            {/* Información de la cuenta */}
            <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col gap-5">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                Información de la cuenta
              </h3>

              {/* Nombre completo — ancho completo */}
              <Campo Icon={IdentificationCard} label="Nombre completo" valor={fullName} />

              {/* Grid 2 columnas para los demás campos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Campo Icon={User}     label="Usuario"   valor={usuario.username} />
                <Campo Icon={Envelope} label="Correo"    valor={usuario.email} />
                <Campo Icon={MapPin}   label="Municipio" valor={usuario.municipality ?? "—"} />
                <Campo Icon={Shield}   label="Rol"       valor={ROLE_LABEL[roleKey] ?? usuario.role} />
                <Campo Icon={Lock}     label="Contraseña" valor="••••••••••••" mono />
              </div>
            </div>

            {/* Módulos (solo admin) */}
            {esAdmin && (
              <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col gap-5">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">
                  Módulos con acceso
                </h3>

                {esSuperAdmin ? (
                  <>
                    <div className="flex flex-col gap-2 flex-1">
                      {modulosDisponibles.map(({ id: mid, label, icono: Icono }) => {
                        const activo = modulosIds.includes(mid);
                        return (
                          <button
                            key={mid}
                            onClick={() => toggleModulo(mid)}
                            className={`flex items-center gap-4 px-4 py-3.5 rounded-xl border transition-colors text-left
                              ${activo
                                ? "border-purple-200 bg-purple-50"
                                : "border-gray-100 bg-gray-50 hover:border-purple-100 hover:bg-purple-50/40"
                              }`}
                          >
                            <div className={`flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0
                              ${activo ? "bg-purple-600" : "bg-gray-200"}`}>
                              <Icono size={16} weight="fill" className={activo ? "text-white" : "text-gray-400"} />
                            </div>
                            <span className={`text-sm font-semibold flex-1 ${activo ? "text-gray-800" : "text-gray-400"}`}>
                              {label}
                            </span>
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
                      <div className="flex gap-3 mt-auto pt-2">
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
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    {modulosIds.length === 0 ? (
                      <p className="text-sm text-gray-400">Sin módulos asignados.</p>
                    ) : (
                      modulosDisponibles
                        .filter(({ id: mid }) => modulosIds.includes(mid))
                        .map(({ id: mid, label, icono: Icono }) => (
                          <div
                            key={mid}
                            className="flex items-center gap-4 px-4 py-3.5 rounded-xl border border-purple-200 bg-purple-50"
                          >
                            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-purple-600 flex-shrink-0">
                              <Icono size={16} weight="fill" className="text-white" />
                            </div>
                            <span className="text-sm font-semibold text-gray-800 flex-1">{label}</span>
                            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                              Activo
                            </span>
                          </div>
                        ))
                    )}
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
