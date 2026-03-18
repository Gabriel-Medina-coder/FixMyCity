import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft,
  Crown,
  Trash,
  MagnifyingGlass,
  Plus,
  UsersThree,
  Warning,
  X,
  UserMinus,
  UserPlus,
} from "@phosphor-icons/react";
import logoStarSoft from "../assets/StarSoft.png";

const usuariosDisponibles = [
  { id: "u01", nombre: "Ramírez Torres Luis Fernando" },
  { id: "u02", nombre: "Flores Mendoza Karla Patricia" },
  { id: "u03", nombre: "Hernández Pérez Miguel Ángel" },
  { id: "u04", nombre: "López Sánchez Ana Gabriela" },
  { id: "u05", nombre: "Morales Ruiz Roberto Carlos" },
  { id: "u06", nombre: "Vega Castillo Diana Laura" },
  { id: "u07", nombre: "Ortega Jiménez Sergio" },
  { id: "u08", nombre: "Cruz Peña Valentina" },
];

const cuadrillasData = {
  "001": {
    nombre: "Cuadrilla 001",
    estado: "Activo",
    miembros: [
      { id: "m01", nombre: "Delgado Gomez Diego", rol: "Líder" },
      { id: "m02", nombre: "Gutierrez Reynoso Jonathan", rol: "Voluntario" },
      { id: "m03", nombre: "Medina Nava César Gabriel", rol: "Voluntario" },
      { id: "m04", nombre: "Basurto Ocampo Andrea", rol: "Voluntario" },
      { id: "m05", nombre: "Mejia Barrera José Eduardo", rol: "Voluntario" },
    ],
  },
};

const MAX_MIEMBROS = 5;

const rolColors = {
  Líder: "bg-red-500   text-white",
  Voluntario: "bg-green-500 text-white",
};

const estadoColors = {
  Activo: "bg-green-500  text-white",
  Pendiente: "bg-yellow-400 text-white",
  Inactivo: "bg-gray-400   text-white",
};

function ConfirmModal({
  onClose,
  onConfirm,
  icono: Icono,
  iconoBg,
  iconoColor,
  linea1,
  nombre,
  linea2,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button
          onClick={onClose}
          className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600"
        >
          <X size={20} weight="bold" />
        </button>
        <div
          className={`flex items-center justify-center w-16 h-16 ${iconoBg} rounded-full`}
        >
          <Icono size={32} weight="fill" className={iconoColor} />
        </div>
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-lg font-bold text-gray-900">{linea1}</p>
          <p className="text-base font-bold text-purple-600">[{nombre}]</p>
          <p className="text-lg font-bold text-gray-900">{linea2}</p>
        </div>
        <div className="flex w-full gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}

function SalirModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
        <button
          onClick={onCancel}
          className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600"
        >
          <X size={20} weight="bold" />
        </button>
        <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
          <Warning size={32} weight="fill" className="text-yellow-500" />
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-xl font-bold text-gray-900">
            ¿Salir sin guardar?
          </h2>
          <p className="text-sm text-gray-500">
            Los cambios en la cuadrilla se perderán si sales ahora.
          </p>
        </div>
        <div className="flex w-full gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 text-sm font-semibold text-gray-600 transition-colors border-2 border-gray-200 rounded-2xl hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
          >
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}

function EditarCuadrilla() {
  const navigate = useNavigate();
  const { id } = useParams();
  const inicial = cuadrillasData[id] || cuadrillasData["001"];

  const [miembros, setMiembros] = useState(inicial.miembros);
  const [buscar, setBuscar] = useState("");
  const [modalLider, setModalLider] = useState(null);
  const [modalEliminar, setModalEliminar] = useState(null);
  const [modalAgregar, setModalAgregar] = useState(null);
  const [modalSalir, setModalSalir] = useState(false);
  const [pendingNav, setPendingNav] = useState(null);

  const hayCambios =
    JSON.stringify(miembros) !== JSON.stringify(inicial.miembros);

  const navegarSeguro = (ruta) => {
    if (hayCambios) {
      setPendingNav(ruta);
      setModalSalir(true);
    } else {
      navigate(ruta);
    }
  };

  const usuariosFiltrados = usuariosDisponibles.filter(
    (u) =>
      !miembros.find((m) => m.id === u.id) &&
      u.nombre.toLowerCase().includes(buscar.toLowerCase()),
  );

  const handleConfirmarAgregar = () => {
    if (!modalAgregar || miembros.length >= MAX_MIEMBROS) return;
    setMiembros((prev) => [...prev, { ...modalAgregar, rol: "Voluntario" }]);
    setModalAgregar(null);
  };

  const handleConfirmarEliminar = () => {
    const miembro = miembros.find((m) => m.id === modalEliminar);
    if (miembro?.rol === "Líder" && miembros.length > 1) {
      alert("Primero asigna otro líder antes de eliminar al actual.");
      setModalEliminar(null);
      return;
    }
    setMiembros((prev) => prev.filter((m) => m.id !== modalEliminar));
    setModalEliminar(null);
  };

  const handleConfirmarLider = () => {
    setMiembros((prev) =>
      prev.map((m) => ({
        ...m,
        rol:
          m.id === modalLider
            ? "Líder"
            : m.rol === "Líder"
              ? "Voluntario"
              : m.rol,
      })),
    );
    setModalLider(null);
  };

  const handleActualizar = () => navigate(`/cuadrillas/${id}`);

  const handleCancelar = () => navegarSeguro(`/cuadrillas/${id}`);

  const espaciosLibres = MAX_MIEMBROS - miembros.length;
  const candidatoNombre =
    miembros.find((m) => m.id === modalLider)?.nombre || "";
  const eliminarNombre =
    miembros.find((m) => m.id === modalEliminar)?.nombre || "";

  return (
    <>
      <MainContainer
        sidebarActions={
          <button
            onClick={() => navegarSeguro("/cuadrillas/nueva")}
            className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
          >
            <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
              <Plus size={14} weight="bold" className="text-white" />
            </div>
            Nueva cuadrilla
          </button>
        }
      >
        <div className="flex flex-col h-full gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handleCancelar}
                className="text-gray-700 transition-colors hover:text-gray-900"
              >
                <ArrowLeft size={26} weight="bold" />
              </button>
              <h1 className="text-xl font-bold text-gray-900">
                Editar cuadrilla
              </h1>
            </div>
            <span
              className={`px-5 py-2 rounded-full text-sm font-bold ${estadoColors[inicial.estado]}`}
            >
              {inicial.estado}
            </span>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-center py-8 bg-gray-100 rounded-2xl">
                <img
                  src={logoStarSoft}
                  alt="Icono cuadrilla"
                  className="object-contain w-36 h-36 opacity-80"
                />
              </div>

              <div className="flex flex-col flex-1 gap-3 p-5 bg-white shadow-sm rounded-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UsersThree
                      size={20}
                      weight="fill"
                      className="text-gray-800"
                    />
                    <h2 className="text-base font-bold text-gray-900">
                      Miembros
                    </h2>
                  </div>
                  <span className="text-xs text-gray-400">
                    {miembros.length}/{MAX_MIEMBROS} integrantes
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {miembros.map(({ id: mid, nombre, rol }) => (
                    <div
                      key={mid}
                      className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2.5 gap-2"
                    >
                      <span className="flex-1 text-sm font-medium text-gray-800 truncate">
                        {nombre}
                      </span>
                      <div className="flex items-center flex-shrink-0 gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${rolColors[rol]}`}
                        >
                          {rol}
                        </span>
                        {rol !== "Líder" && (
                          <button
                            onClick={() => setModalLider(mid)}
                            className="text-gray-400 transition-colors hover:text-yellow-500"
                            title="Hacer líder"
                          >
                            <Crown size={18} weight="fill" />
                          </button>
                        )}
                        <button
                          onClick={() => setModalEliminar(mid)}
                          className="text-gray-400 transition-colors hover:text-red-500"
                          title="Eliminar"
                        >
                          <Trash size={18} weight="fill" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {espaciosLibres > 0 &&
                    Array.from({ length: Math.min(espaciosLibres, 3) }).map(
                      (_, i) => (
                        <div
                          key={`empty-${i}`}
                          className="h-10 bg-gray-100 border border-gray-300 border-dashed rounded-xl"
                        />
                      ),
                    )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col flex-1 gap-4 p-5 bg-white shadow-sm rounded-2xl">
                <div className="flex items-center gap-2">
                  <Warning size={20} weight="fill" className="text-gray-800" />
                  <h2 className="text-base font-bold text-gray-900">
                    Voluntarios
                  </h2>
                  {espaciosLibres > 0 && (
                    <span className="ml-auto text-xs text-gray-400">
                      {espaciosLibres} espacio{espaciosLibres !== 1 ? "s" : ""}{" "}
                      disponible{espaciosLibres !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 px-4 py-2 border border-gray-200 bg-gray-50 rounded-xl">
                  <input
                    type="text"
                    placeholder="Buscar"
                    value={buscar}
                    onChange={(e) => setBuscar(e.target.value)}
                    className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
                  />
                  <MagnifyingGlass
                    size={18}
                    className="flex-shrink-0 text-gray-400"
                  />
                </div>

                <div className="flex flex-col gap-2 overflow-y-auto max-h-[320px]">
                  {usuariosFiltrados.length > 0 ? (
                    usuariosFiltrados.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => setModalAgregar(u)}
                        disabled={espaciosLibres === 0}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm text-left transition-colors
                          ${espaciosLibres === 0 ? "bg-gray-50 text-gray-300 cursor-not-allowed" : "bg-gray-50 hover:bg-purple-50 hover:text-purple-700 text-gray-700 cursor-pointer"}`}
                      >
                        <span className="font-medium">{u.nombre}</span>
                        {espaciosLibres > 0 && (
                          <Plus
                            size={16}
                            weight="bold"
                            className="flex-shrink-0 text-purple-500"
                          />
                        )}
                      </button>
                    ))
                  ) : (
                    <p className="py-6 text-sm text-center text-gray-400">
                      {buscar
                        ? "Sin resultados"
                        : "No hay voluntarios disponibles"}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCancelar}
                  className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleActualizar}
                  className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600"
                >
                  Actualizar
                </button>
              </div>
            </div>
          </div>
        </div>

        {modalLider && (
          <ConfirmModal
            onClose={() => setModalLider(null)}
            onConfirm={handleConfirmarLider}
            icono={Crown}
            iconoBg="bg-yellow-100"
            iconoColor="text-yellow-500"
            linea1="¿Quieres cambiar a"
            nombre={candidatoNombre}
            linea2="como líder?"
          />
        )}
        {modalEliminar && (
          <ConfirmModal
            onClose={() => setModalEliminar(null)}
            onConfirm={handleConfirmarEliminar}
            icono={UserMinus}
            iconoBg="bg-red-100"
            iconoColor="text-red-500"
            linea1="¿Eliminar a"
            nombre={eliminarNombre}
            linea2="de la cuadrilla?"
          />
        )}
        {modalAgregar && (
          <ConfirmModal
            onClose={() => setModalAgregar(null)}
            onConfirm={handleConfirmarAgregar}
            icono={UserPlus}
            iconoBg="bg-purple-100"
            iconoColor="text-purple-500"
            linea1="¿Agregar a"
            nombre={modalAgregar?.nombre}
            linea2="a la cuadrilla?"
          />
        )}
      </MainContainer>

      {modalSalir && (
        <SalirModal
          onConfirm={() => {
            setModalSalir(false);
            navigate(pendingNav);
          }}
          onCancel={() => setModalSalir(false)}
        />
      )}
    </>
  );
}

export default EditarCuadrilla;
