import { useState } from "react";
import {
  SquaresFour,
  Warning,
  UsersThree,
  EnvelopeSimpleOpen,
  SignOut,
} from "@phosphor-icons/react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../hooks/useToast";
import LogoutModal from "./LogoutModal";
import logoStarSoft from "../assets/StarSoft.png";
import nombreStarSoft from "../assets/StarSoftName.png";

const ALL_NAV_ITEMS = [
  { icon: SquaresFour, label: "Dashboard",       path: "/dashboard" },
  { icon: Warning,     label: "Reportes",         path: "/reportes" },
  { icon: UsersThree,  label: "Cuadrillas",       path: "/cuadrillas" },
  { icon: EnvelopeSimpleOpen, label: "Notificaciones", path: "/notificaciones" },
  { icon: UsersThree,  label: "Usuarios",         path: "/usuarios" },
];

function Sidebar({ extraActions }) {
  const { logout, user } = useAuth();
  const { success } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const handleConfirmLogout = async () => {
    try {
      await logout();
      success("Sesión cerrada correctamente");
    } catch (err) {
      console.error("Error during logout:", err);
    }
  };

  // SUPER_ADMIN or users without a modules list see everything.
  // Dashboard siempre visible para todos los roles.
  const navItems = !user?.modules
    ? ALL_NAV_ITEMS
    : ALL_NAV_ITEMS.filter(({ label }) =>
        label === "Dashboard" || label === "Notificaciones" || user.modules.includes(label)
      );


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
            {navItems.map(({ icon: Icon, label, path }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center gap-4 px-3 py-3 rounded-xl font-medium text-sm transition-colors
                  ${
                    isActive
                      ? "bg-purple-100 text-purple-600"
                      : "text-gray-900 hover:bg-gray-100"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={22}
                      weight="fill"
                      className={`flex-shrink-0 ${isActive ? "text-purple-600" : "text-gray-900"}`}
                    />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-2">
          {extraActions && (
            <div className="flex flex-col gap-1 pb-2 border-b border-gray-100">
              {extraActions}
            </div>
          )}

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-red-500 transition-colors rounded-xl hover:bg-red-50"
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
