import { MagnifyingGlass, Bell } from "@phosphor-icons/react";
import userPhoto from "../assets/hero.png";

function Navbar() {
  return (
    <>
      <header className="flex items-center flex-shrink-0 gap-4 px-6 py-3 bg-white shadow-xl rounded-2xl">
        <input
          type="text"
          placeholder=""
          className="flex-1 px-5 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-full focus:outline-none focus:border-gray-400"
        />

        <button className="flex items-center justify-center flex-shrink-0 transition-colors border border-gray-300 rounded-full w-9 h-9 hover:bg-gray-100">
          <MagnifyingGlass size={18} weight="bold" className="text-gray-700" />
        </button>

        <div className="flex-shrink-0 w-px h-8 bg-gray-300" />

        <button className="flex items-center justify-center flex-shrink-0 transition-colors border border-gray-300 rounded-full w-9 h-9 hover:bg-gray-100">
          <Bell size={18} weight="fill" className="text-gray-800" />
        </button>

        <div className="flex items-center gap-2">
          <img
            src={userPhoto}
            alt="avatar"
            className="object-cover border border-gray-300 rounded-full w-9 h-9"
          />
          <span className="text-sm font-medium text-gray-800">Username</span>
        </div>
      </header>
    </>
  );
}

export default Navbar;
