import { useState, useEffect } from "react";
import MainContainer from "../Components/MainContainer";
import {
  UserCircle, SquaresFour, Warning, PencilSimple,
  UsersThree, EnvelopeSimpleOpen,
  User, Envelope, MapPin, Shield, Lock, IdentificationCard, Eye, EyeSlash,
} from "@phosphor-icons/react";
import { usuariosApi } from "../api/usuarios";
import { modulosApi } from "../api/modulos";
import { useAuth } from "../context/useAuth";
import { useToast } from "../hooks/useToast";
import { MUNICIPIOS_MORELOS } from "../constants/municipios";

const ROLE_LABEL = {
  SUPER_ADMIN: "Super Admin",
  ADMIN:       "Administrador",
  CITIZEN:     "Ciudadano",
  VOLUNTEER:   "Voluntario",
};
const ROLE_BADGE = {
  SUPER_ADMIN: "bg-purple-700 text-white",
  ADMIN:       "bg-purple-100 text-purple-700",
  CITIZEN:     "bg-gray-100 text-gray-600",
  VOLUNTEER:   "bg-blue-100 text-blue-700",
};
const STATUS_LABEL = { ACTIVE: "Activo", INACTIVE: "Inactivo" };
const STATUS_BADGE = { ACTIVE: "bg-green-500 text-white", INACTIVE: "bg-red-400 text-white" };

const ICON_MAP = {
  asignaciones:   SquaresFour,
  reportes:       Warning,
  cuadrillas:     UsersThree,
  notificaciones: EnvelopeSimpleOpen,
  usuarios:       UsersThree,
};

function iconoPorNombre(name = "") {
  const key = name.toLowerCase();
  return Object.entries(ICON_MAP).find(([k]) => key.includes(k))?.[1] ?? SquaresFour;
}

function Campo({ Icon, label, valor, mono = false }) {
  return (
    <div className="flex items-center gap-3 p-4 border border-gray-100 rounded-xl bg-gray-50">
      <div className="flex items-center justify-center flex-shrink-0 rounded-lg w-9 h-9 bg-purple-50">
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

function CampoEditable({ Icon, label, name, value, onChange, type = "text", children }) {
  return (
    <div className="flex items-center gap-3 p-4 border border-purple-200 rounded-xl bg-gray-50">
      <div className="flex items-center justify-center flex-shrink-0 rounded-lg w-9 h-9 bg-purple-50">
        <Icon size={17} weight="fill" className="text-purple-500" />
      </div>
      <div className="flex flex-col flex-1 min-w-0">
        <span className="mb-1 text-xs font-semibold leading-none tracking-wide text-gray-400 uppercase">
          {label}
        </span>
        {children ?? (
          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            className="w-full text-sm font-medium text-gray-800 bg-transparent border-none outline-none"
          />
        )}
      </div>
    </div>
  );
}

function Perfil() {
  const { user: authUser } = useAuth();
  const { success, error: showError } = useToast();

  const [usuario, setUsuario]                       = useState(null);
  const [modulosDisponibles, setModulosDisponibles] = useState([]);
  const [modulosIds, setModulosIds]                 = useState([]);
  const [loading, setLoading]                       = useState(true);
  const [error, setError]                           = useState("");
  const [editando, setEditando]                     = useState(false);
  const [guardando, setGuardando]                   = useState(false);
  const [verPassword, setVerPassword]               = useState(false);
  const [verConfirm, setVerConfirm]                 = useState(false);
  const [form, setForm]                             = useState({});
  const [confirmPassword, setConfirmPassword]       = useState("");
  const [formError, setFormError]                   = useState("");
  const [cambiarPassword, setCambiarPassword]       = useState(false);

  useEffect(() => {
    if (!authUser?.userId) return;

    Promise.all([usuariosApi.getById(authUser.userId), modulosApi.getAll()])
      .then(([usuarioRes, todosRes]) => {
        const u = usuarioRes?.data ?? usuarioRes;
        setUsuario(u);

        const todosData = todosRes?.data ?? todosRes ?? [];
        const disponibles = (Array.isArray(todosData) ? todosData : (todosData?.content ?? [])).map((m) => ({
          id: String(m.id),
          label: m.name,
          icono: iconoPorNombre(m.name),
        }));
        setModulosDisponibles(disponibles);

        return authUser.role === "ADMIN"
          ? modulosApi.getByUser(authUser.username)
          : Promise.resolve(null);
      })
      .then((modulosRes) => {
        if (modulosRes === null) return;
        const raw = modulosRes?.data ?? modulosRes ?? [];
        const list = Array.isArray(raw) ? raw : (raw?.content ?? []);
        setModulosIds(list.map((m) => String(typeof m === "object" ? m.id : m)).filter(Boolean));
      })
      .catch(() => setError("No se pudo cargar el perfil."))
      .finally(() => setLoading(false));
  }, [authUser]);

  const iniciarEdicion = () => {
    setForm({
      username:     usuario.username     ?? "",
      firstName:    usuario.firstName    ?? "",
      lastName:     usuario.lastName     ?? "",
      email:        usuario.email        ?? "",
      municipality: usuario.municipality ?? "",
      password:     "",
    });
    setConfirmPassword("");
    setFormError("");
    setVerPassword(false);
    setVerConfirm(false);
    setCambiarPassword(false);
    setEditando(true);
  };

  const cancelarEdicion = () => {
    setEditando(false);
    setFormError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuardar = async () => {
    setFormError("");

    if (!form.username.trim() || !form.email.trim() || !form.municipality.trim()) {
      setFormError("Usuario, correo y municipio son obligatorios.");
      return;
    }
    if (cambiarPassword) {
      if (!form.password) {
        setFormError("Escribe la nueva contraseña.");
        return;
      }
      if (form.password !== confirmPassword) {
        setFormError("Las contraseñas no coinciden.");
        return;
      }
    }

    setGuardando(true);
    try {
      let payload = {
        username:     form.username.trim(),
        firstName:    form.firstName.trim() || null,
        lastName:     form.lastName.trim()  || null,
        email:        form.email.trim(),
        municipality: form.municipality
      };

      if(cambiarPassword){
        payload = {
          username:     form.username.trim(),
          firstName:    form.firstName.trim() || null,
          lastName:     form.lastName.trim()  || null,
          email:        form.email.trim(),
          municipality: form.municipality,
          password: form.password
        }
      }

      console.log(form.password);
      console.log(payload);

      const res = await usuariosApi.updateProfile(authUser.userId, payload);

      setUsuario((prev) => ({ ...prev, ...(res?.data ?? res) }));
      setEditando(false);
      success("Perfil actualizado correctamente");
    } catch (e) {
      const msg = e?.response?.data?.message ?? e.message ?? "No se pudo actualizar el perfil.";
      setFormError(msg);
      showError(msg);
    } finally {
      setGuardando(false);
    }
  };

  if (loading) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center h-full">
          <span className="text-sm text-gray-400">Cargando perfil...</span>
        </div>
      </MainContainer>
    );
  }

  if (error || !usuario) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center h-full">
          <span className="text-sm text-red-500">{error || "No se encontró el perfil."}</span>
        </div>
      </MainContainer>
    );
  }

  const esAdmin  = usuario.role === "ADMIN" || usuario.role === "SUPER_ADMIN";
  const fullName = [usuario.firstName, usuario.lastName].filter(Boolean).join(" ") || usuario.username;
  const initials = usuario.username?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <MainContainer>
      <div className="flex flex-col h-full gap-6">

        {/* Encabezado */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserCircle size={28} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">Mi perfil</h1>
          </div>
          {!editando && (
            <button
              onClick={iniciarEdicion}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-colors bg-purple-600 rounded-xl hover:bg-purple-700"
            >
              <PencilSimple size={16} weight="bold" />
              Editar perfil
            </button>
          )}
        </div>

        <div className="flex flex-col flex-1 min-h-0 gap-4">

          {/* Tarjeta hero */}
          <div className="overflow-hidden bg-white shadow-sm rounded-2xl">
            <div className="w-full h-36" style={{ background: "linear-gradient(135deg, #c4b5fd 0%, #a78bfa 50%, #7c3aed 100%)" }} />
            <div className="flex flex-col gap-4 px-8 pb-6 -mt-12 sm:flex-row sm:items-end">
              <div className="flex-shrink-0 w-24 h-24 overflow-hidden bg-white border-4 border-white rounded-full shadow-lg">
                <div className="flex items-center justify-center w-full h-full bg-purple-100">
                  <span className="text-2xl font-bold text-purple-600">{initials}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:mb-2">
                <h2 className="self-start px-3 py-1 text-2xl font-bold leading-tight text-gray-900 bg-white shadow-sm rounded-xl">
                  {fullName}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROLE_BADGE[usuario.role] ?? "bg-gray-100 text-gray-600"}`}>
                    {ROLE_LABEL[usuario.role] ?? usuario.role}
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
            <div className="flex flex-col gap-5 p-6 bg-white shadow-sm rounded-2xl">
              <h3 className="text-sm font-bold tracking-wider text-gray-500 uppercase">
                Información de la cuenta
              </h3>

              {!editando ? (
                <>
                  <Campo Icon={IdentificationCard} label="Nombre completo" valor={fullName} />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Campo Icon={User}     label="Usuario"    valor={usuario.username} />
                    <Campo Icon={Envelope} label="Correo"     valor={usuario.email} />
                    <Campo Icon={MapPin}   label="Municipio"  valor={usuario.municipality ?? "—"} />
                    <Campo Icon={Shield}   label="Rol"        valor={ROLE_LABEL[usuario.role] ?? usuario.role} />
                    <Campo Icon={Lock}     label="Contraseña" valor="••••••••••••" mono />
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  {/* Nombre completo en 2 columnas */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <CampoEditable Icon={IdentificationCard} label="Nombre" name="firstName" value={form.firstName} onChange={handleChange} />
                    <CampoEditable Icon={IdentificationCard} label="Apellido" name="lastName" value={form.lastName} onChange={handleChange} />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <CampoEditable Icon={User}    label="Usuario" name="username" value={form.username} onChange={handleChange} />
                    <CampoEditable Icon={Envelope} label="Correo" name="email"   value={form.email}    onChange={handleChange} type="email" />
                  </div>

                  {/* Municipio */}
                  <CampoEditable Icon={MapPin} label="Municipio" name="municipality" value={form.municipality} onChange={handleChange}>
                    <select
                      name="municipality"
                      value={form.municipality}
                      onChange={handleChange}
                      className="w-full text-sm font-medium text-gray-800 bg-transparent border-none outline-none"
                    >
                      <option value="">Selecciona un municipio</option>
                      {MUNICIPIOS_MORELOS.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </CampoEditable>

                  {/* Toggle cambiar contraseña */}
                  <button
                    type="button"
                    onClick={() => {
                      setCambiarPassword((v) => !v);
                      setForm((prev) => ({ ...prev, password: "" }));
                      setConfirmPassword("");
                      setVerPassword(false);
                      setVerConfirm(false);
                    }}
                    className={`flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl border transition-colors ${
                      cambiarPassword
                        ? "border-purple-300 bg-purple-50 text-purple-700"
                        : "border-gray-200 bg-gray-50 text-gray-500 hover:border-purple-200 hover:text-purple-600"
                    }`}
                  >
                    <Lock size={15} weight="bold" />
                    {cambiarPassword ? "Cancelar cambio de contraseña" : "Cambiar contraseña"}
                  </button>

                  {/* Campos de contraseña — solo si el toggle está activo */}
                  {cambiarPassword && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <CampoEditable Icon={Lock} label="Nueva contraseña" name="password" value={form.password} onChange={handleChange}>
                        <div className="flex items-center gap-2">
                          <input
                            type={verPassword ? "text" : "password"}
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Nueva contraseña"
                            className="flex-1 min-w-0 text-sm font-medium text-gray-800 bg-transparent border-none outline-none"
                          />
                          <button type="button" onClick={() => setVerPassword((v) => !v)} className="flex-shrink-0 text-gray-400 hover:text-gray-600">
                            {verPassword ? <EyeSlash size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                      </CampoEditable>

                      <CampoEditable Icon={Lock} label="Confirmar contraseña" name="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}>
                        <div className="flex items-center gap-2">
                          <input
                            type={verConfirm ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repite la nueva contraseña"
                            className="flex-1 min-w-0 text-sm font-medium text-gray-800 bg-transparent border-none outline-none"
                          />
                          <button type="button" onClick={() => setVerConfirm((v) => !v)} className="flex-shrink-0 text-gray-400 hover:text-gray-600">
                            {verConfirm ? <EyeSlash size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                      </CampoEditable>
                    </div>
                  )}

                  {formError && (
                    <p className="text-sm text-red-500">{formError}</p>
                  )}

                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={cancelarEdicion}
                      className="flex-1 py-3 text-sm font-semibold text-gray-700 transition-colors bg-gray-100 rounded-2xl hover:bg-gray-200"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleGuardar}
                      disabled={guardando}
                      className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-purple-600 rounded-2xl hover:bg-purple-700 disabled:opacity-60"
                    >
                      {guardando ? "Guardando..." : "Guardar cambios"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Módulos */}
            {esAdmin && (
              <div className="flex flex-col gap-5 p-6 bg-white shadow-sm rounded-2xl">
                <h3 className="text-sm font-bold tracking-wider text-gray-500 uppercase">
                  Módulos con acceso
                </h3>

                {usuario.role === "SUPER_ADMIN" && (
                  <div className="flex flex-col items-center justify-center flex-1 gap-3 py-6">
                    <div className="flex items-center justify-center bg-purple-100 w-14 h-14 rounded-2xl">
                      <Shield size={28} weight="fill" className="text-purple-600" />
                    </div>
                    <p className="text-sm font-medium text-center text-gray-700">Acceso total al sistema</p>
                    <p className="text-xs text-center text-gray-400">
                      Como Super Administrador tienes acceso a todos los módulos.
                    </p>
                  </div>
                )}

                {usuario.role === "ADMIN" && (
                  <div className="flex flex-col gap-2">
                    {modulosDisponibles.length === 0 ? (
                      <p className="text-sm text-gray-400">Sin módulos asignados.</p>
                    ) : (
                      modulosDisponibles.map(({ id: mid, label, icono: Icono }) => {
                        const activo = modulosIds.includes(mid);
                        return (
                          <div
                            key={mid}
                            className={`flex items-center gap-4 px-4 py-3.5 rounded-xl border ${
                              activo ? "border-purple-200 bg-purple-50" : "border-gray-100 bg-gray-50"
                            }`}
                          >
                            <div className={`flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0 ${activo ? "bg-purple-600" : "bg-gray-200"}`}>
                              <Icono size={16} weight="fill" className={activo ? "text-white" : "text-gray-400"} />
                            </div>
                            <span className={`text-sm font-semibold flex-1 ${activo ? "text-gray-800" : "text-gray-400"}`}>
                              {label}
                            </span>
                            {activo && (
                              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                Activo
                              </span>
                            )}
                          </div>
                        );
                      })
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

export default Perfil;