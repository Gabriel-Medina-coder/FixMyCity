import { useEffect, useState } from "react";
import { Bell, MagnifyingGlass } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { notificacionesApi } from "../api/notificaciones";

function Navbar({ searchValue, onSearch }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    notificacionesApi.getAll()
      .then((res) => {
        const lista = res?.data ?? [];
        setUnread(lista.filter((n) => !n.read).length);
      })
      .catch(() => {});
  }, []);

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "??";

  return (
    <header className="flex items-vcenter flex-shrink-0 gap-4 px-6 py-3 bg-white shadow-xl rounded-2xl min-h-[4.5rem]">
      {onSearch && (
        <div className="flex items-center flex-1 gap-3 px-4 py-2 border border-gray-300 rounded-full focus-within:border-purple-400 transition-colors bg-white">
          <label htmlFor="global-search" className="sr-only">
            Buscar en la página
          </label>
          <MagnifyingGlass size={16} weight="bold" className="flex-shrink-0 text-gray-400" />
          <input
            id="global-search"
            type="text"
            value={searchValue}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Buscar por nombre o correo"
            className="flex-1 text-base text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
          />
        </div>
      )}

      <div className={onSearch ? "" : "ml-auto"} aria-hidden="true" />

      <button
        onClick={() => navigate("/notificaciones")}
        type="button"
        aria-label="Ir a notificaciones"
        title="Notificaciones"
        className="relative flex items-center justify-center flex-shrink-0 transition-colors border border-gray-300 rounded-full w-9 h-9 hover:bg-gray-100"
      >
        <Bell size={18} weight="fill" className="text-gray-800" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 text-[10px] font-bold text-white bg-purple-600 rounded-full">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <div className="flex-shrink-0 w-px h-8 bg-gray-300" />

      <button
        type="button"
        onClick={() => navigate("/perfil")}
        aria-label="Ir a mi perfil"
        title="Mi perfil"
        className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center justify-center flex-shrink-0 w-9 h-9 bg-purple-600 rounded-full">
          <span className="text-xs font-bold text-white">{initials}</span>
        </div>
        <span className="text-base font-medium text-gray-800 truncate max-w-40">
          {user?.username ?? ""}
        </span>
      </button>
    </header>
  );
}

export default Navbar;
