import { useState } from "react";
import {
  SquaresFour,
  Warning,
  UsersThree,
  EnvelopeSimpleOpen,
  SignOut,
  UserCircle,
} from "@phosphor-icons/react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useToast } from "../hooks/useToast";
import { hasModuleAccess, MODULES } from "../constants/routePermissions";
import LogoutModal from "./LogoutModal";
import logoStarSoft from "../assets/StarSoft.png";
import nombreStarSoft from "../assets/StarSoftName.png";

/**
 * Definición de items de navegación.
 * Cada item tiene su módulo asociado (o null si no requiere módulo específico).
 */
const NAV_ITEM_DEFINITIONS = [
  {
    icon: SquaresFour,
    label: "Dashboard",
    path: "/dashboard",
    module: null, // Disponible para todos los autenticados
  },
  {
    icon: Warning,
    label: "Reportes",
    path: "/reportes",
    module: MODULES.REPORTES,
  },
  {
    icon: UsersThree,
    label: "Cuadrillas",
    path: "/cuadrillas",
    module: MODULES.CUADRILLAS,
  },
  {
    icon: EnvelopeSimpleOpen,
    label: "Notificaciones",
    path: "/notificaciones",
    module: null, // Disponible para todos los autenticados
  },
  {
    icon: UsersThree,
    label: "Usuarios",
    path: "/usuarios",
    module: MODULES.USUARIOS,
  },
  {
    icon: UserCircle,
    label: "Mi perfil",
    path: "/perfil",
    module: null,
  },
];

function Sidebar({ sidebarActions, extraActions }) {
  const { logout, user } = useAuth();
  const { success } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const handleConfirmLogout = async () => {
    try {
      await logout();
      success("Sesión cerrada correctamente");
    } catch {
      // logout() maneja su propio cleanup internamente
    }
  };

  /**
   * Filtrar items basándose en permisos del usuario.
   * Reutiliza el mismo helper que las guardas de rutas.
   */
  const getVisibleNavItems = () => {
    if (!user) return [];

    return NAV_ITEM_DEFINITIONS.filter((item) => hasModuleAccess(user, item.module));
  };

  const navItems = getVisibleNavItems();

  return (
    <>
      <aside className="flex flex-col justify-between flex-shrink-0 w-56 px-5 py-6 bg-white shadow-xl rounded-2xl">
        <div>
          <div className="flex items-center gap-3 mb-10">
            <img src={logoStarSoft} className="w-9 h-9" alt="StarSoft logo" />
            <img
              src={nombreStarSoft}
              className="w-auto h-20"
              alt="StarSoft name"
            />
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map(({ icon, label, path }) => {
              const IconComponent = icon;
              return (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-3 py-3 rounded-xl font-medium text-base transition-colors
                    ${
                      isActive
                        ? "bg-purple-100 text-purple-600"
                        : "text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <IconComponent
                        size={22}
                        weight="fill"
                        className={`flex-shrink-0 ${isActive ? "text-purple-600" : "text-gray-900"}`}
                      />
                      {label}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2">
          {(sidebarActions ?? extraActions) && (
            <div className="flex flex-col gap-1 pb-2 border-b border-gray-100">
              {sidebarActions ?? extraActions}
            </div>
          )}

          <button
            onClick={() => setModalOpen(true)}
            type="button"
            aria-haspopup="dialog"
            aria-label="Abrir confirmación para cerrar sesión"
            className="flex items-center w-full gap-3 px-3 py-3 text-base font-semibold text-red-500 transition-colors rounded-xl hover:bg-red-50"
          >
            <SignOut size={22} weight="fill" className="flex-shrink-0" />
            Salir
          </button>
        </div>
      </aside>

      {modalOpen && (
        <LogoutModal
          onConfirm={handleConfirmLogout}
          onCancel={() => setModalOpen(false)}
        />
      )}
    </>
  );
}

export default Sidebar;
