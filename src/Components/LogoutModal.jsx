import { SignOut, X } from "@phosphor-icons/react";

function LogoutModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="presentation">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div
        className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-modal-title"
        aria-describedby="logout-modal-description"
      >
        <button
          onClick={onCancel}
          type="button"
          aria-label="Cerrar modal de confirmación"
          className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600"
        >
          <X size={20} weight="bold" />
        </button>

        <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
          <SignOut size={32} weight="fill" className="text-red-500" />
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <h2 id="logout-modal-title" className="text-xl font-bold text-gray-900">¿Cerrar sesión?</h2>
          <p id="logout-modal-description" className="text-sm text-gray-500">
            Tu sesión actual se cerrará. Tendrás que volver a iniciar sesión
            para continuar.
          </p>
        </div>

        <div className="flex w-full gap-3">
          <button
            onClick={onCancel}
            type="button"
            className="flex-1 py-3 text-sm font-semibold text-gray-600 transition-colors border-2 border-gray-200 rounded-2xl hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            type="button"
            className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600 active:bg-red-700 shadow-red-200"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutModal;
