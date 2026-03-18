import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft,
  UsersThree,
  Plus,
  X,
  MagnifyingGlass,
  Warning,
  SquaresFour,
  UsersThree as UsersIcon,
  EnvelopeSimpleOpen,
} from "@phosphor-icons/react";

const todosLosModulos = [
  { id: "dashboard", label: "Dashboard", icono: SquaresFour },
  { id: "reportes", label: "Reportes", icono: Warning },
  { id: "cuadrillas", label: "Cuadrillas", icono: UsersIcon },
  { id: "notificaciones", label: "Notificaciones", icono: EnvelopeSimpleOpen },
  { id: "usuarios", label: "Usuarios", icono: UsersThree },
];

const usuariosData = {
  "001": {
    nombre: "Medina Nava César Gabriel",
    correo: "Example@email.com",
    municipio: "Cuernavaca",
    cuadrilla: null,
    avatar: null,
    esAdmin: false,
    modulos: [],
  },
  "002": {
    nombre: "Megia Barrera Jose Eduardo",
    correo: "megia@email.com",
    municipio: "Jiutepec",
    cuadrilla: "Cuadrilla 001",
    avatar: null,
    esAdmin: true,
    modulos: [
      "dashboard",
      "reportes",
      "cuadrillas",
      "notificaciones",
      "usuarios",
    ],
  },
};

const cuadrillasDisponibles = [
  "Cuadrilla 001",
  "Cuadrilla 002",
  "Cuadrilla 003",
  "Cuadrilla 004",
  "Cuadrilla 005",
];

function ConfirmModal({ onClose, titulo, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex flex-col w-full max-w-sm gap-4 px-8 py-6 mx-4 bg-white shadow-2xl rounded-3xl">
        <button
          onClick={onClose}
          className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600"
        >
          <X size={20} weight="bold" />
        </button>
        {titulo && (
          <h2 className="text-lg font-bold text-gray-900">{titulo}</h2>
        )}
        {children}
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
            Los cambios realizados se perderán si sales ahora.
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

function UsuarioDetalle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const datos = usuariosData[id] || usuariosData["001"];

  const [cuadrilla, setCuadrilla] = useState(datos.cuadrilla);
  const [modulos, setModulos] = useState([...datos.modulos]);
  const [modalCuadrilla, setModalCuadrilla] = useState(false);
  const [modalSalir, setModalSalir] = useState(false);
  const [pendingNav, setPendingNav] = useState(null);
  const [buscar, setBuscar] = useState("");

  const modulosCambiaron =
    JSON.stringify([...modulos].sort()) !==
    JSON.stringify([...datos.modulos].sort());
  const cuadrillaCambio = cuadrilla !== datos.cuadrilla;
  const hayCambios = modulosCambiaron || cuadrillaCambio;

  const navegarSeguro = (ruta) => {
    if (hayCambios) {
      setPendingNav(ruta);
      setModalSalir(true);
    } else {
      navigate(ruta);
    }
  };

  const toggleModulo = (mid) => {
    setModulos((prev) =>
      prev.includes(mid) ? prev.filter((m) => m !== mid) : [...prev, mid],
    );
  };

  const handleGuardar = () => {
    navigate("/usuarios");
  };

  const handleCancelar = () => {
    setModulos([...datos.modulos]);
    setCuadrilla(datos.cuadrilla);
  };

  const cuadrillasFiltradas = cuadrillasDisponibles.filter((c) =>
    c.toLowerCase().includes(buscar.toLowerCase()),
  );

  return (
    <>
      <MainContainer
        sidebarActions={
          <button
            onClick={() => navegarSeguro("/usuarios/nuevo")}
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
            <button
              onClick={() => navegarSeguro("/usuarios")}
              className="text-gray-700 transition-colors hover:text-gray-900"
            >
              <ArrowLeft size={26} weight="bold" />
            </button>
            <UsersThree size={26} weight="fill" className="text-gray-900" />
            <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
          </div>

          <div className="overflow-hidden bg-white shadow-sm rounded-2xl">
            <div
              className="w-full h-36"
              style={{ backgroundColor: "#d8c8e8" }}
            />

            <div className="flex items-end gap-4 px-8 pb-6 -mt-12">
              <div className="flex-shrink-0 w-24 h-24 overflow-hidden bg-gray-200 border-4 border-white rounded-full shadow-md">
                {datos.avatar ? (
                  <img
                    src={datos.avatar}
                    alt="avatar"
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full bg-purple-100">
                    <UsersThree
                      size={36}
                      weight="fill"
                      className="text-purple-400"
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-xl font-bold text-gray-900">
                  {datos.nombre}
                </h2>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${datos.esAdmin ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}
                >
                  {datos.esAdmin ? "Administrador" : "Voluntario"}
                </span>
              </div>
            </div>

            <div
              className={`grid grid-cols-1 gap-8 px-8 pb-8 ${datos.esAdmin ? "md:grid-cols-2" : ""}`}
            >
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Correo
                  </label>
                  <div className="px-5 py-3 text-sm text-gray-600 bg-white border-2 border-purple-300 rounded-full">
                    {datos.correo}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Municipio
                  </label>
                  <div className="px-5 py-3 text-sm text-gray-600 bg-white border-2 border-purple-300 rounded-full">
                    {datos.municipio}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Cuadrilla
                  </label>
                  {cuadrilla ? (
                    <div className="flex items-center justify-between px-5 py-3 bg-white border-2 border-purple-300 rounded-full">
                      <span className="text-sm font-medium text-gray-700">
                        {cuadrilla}
                      </span>
                      <button
                        onClick={() => setCuadrilla(null)}
                        className="text-gray-400 transition-colors hover:text-red-500"
                      >
                        <X size={16} weight="bold" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setModalCuadrilla(true)}
                      className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-left text-purple-500 transition-colors border-2 border-purple-300 rounded-full hover:bg-purple-50"
                    >
                      <Plus size={16} weight="bold" />
                      Asignar cuadrilla
                    </button>
                  )}
                </div>

                {!datos.esAdmin && hayCambios && (
                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={handleCancelar}
                      className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleGuardar}
                      className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600"
                    >
                      Guardar
                    </button>
                  </div>
                )}
              </div>

              {datos.esAdmin && (
                <div className="flex flex-col gap-3">
                  <label className="text-sm font-semibold text-gray-700">
                    Módulos
                  </label>

                  <div className="flex flex-col gap-2">
                    {todosLosModulos.map(({ id: mid, label, icono: Icono }) => {
                      const activo = modulos.includes(mid);
                      return (
                        <button
                          key={mid}
                          onClick={() => toggleModulo(mid)}
                          className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors
                            ${
                              activo
                                ? "border-purple-400 bg-purple-50 text-purple-700"
                                : "border-gray-200 bg-white text-gray-500 hover:border-purple-200"
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icono
                              size={16}
                              weight="fill"
                              className={
                                activo ? "text-purple-600" : "text-gray-400"
                              }
                            />
                            {label}
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0
                            ${activo ? "bg-purple-600 border-purple-600" : "border-gray-300"}`}
                          >
                            {activo && (
                              <svg
                                width="10"
                                height="8"
                                viewBox="0 0 10 8"
                                fill="none"
                              >
                                <path
                                  d="M1 4L3.5 6.5L9 1"
                                  stroke="white"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {hayCambios && (
                    <div className="flex gap-3 mt-2">
                      <button
                        onClick={handleCancelar}
                        className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-red-500 shadow-md rounded-2xl hover:bg-red-600"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleGuardar}
                        className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600"
                      >
                        Guardar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {modalCuadrilla && (
          <ConfirmModal
            onClose={() => {
              setModalCuadrilla(false);
              setBuscar("");
            }}
            titulo="Asignar cuadrilla"
          >
            <div className="flex items-center gap-3 px-4 py-2 border border-gray-200 bg-gray-50 rounded-xl">
              <input
                type="text"
                placeholder="Buscar cuadrilla"
                value={buscar}
                onChange={(e) => setBuscar(e.target.value)}
                className="flex-1 text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none"
              />
              <MagnifyingGlass
                size={16}
                className="flex-shrink-0 text-gray-400"
              />
            </div>
            <div className="flex flex-col gap-2 overflow-y-auto max-h-52">
              {cuadrillasFiltradas.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCuadrilla(c);
                    setModalCuadrilla(false);
                    setBuscar("");
                  }}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-left text-gray-800 transition-colors rounded-xl hover:bg-purple-50"
                >
                  <UsersThree
                    size={18}
                    weight="fill"
                    className="flex-shrink-0 text-purple-500"
                  />
                  {c}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setModalCuadrilla(false);
                setBuscar("");
              }}
              className="w-full py-2 text-sm text-gray-500 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancelar
            </button>
          </ConfirmModal>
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

export default UsuarioDetalle;
