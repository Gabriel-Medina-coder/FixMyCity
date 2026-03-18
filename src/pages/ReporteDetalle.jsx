import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft,
  Trash,
  MapPin,
  Buildings,
  UsersThree,
  CalendarBlank,
  Clock,
  MonitorPlay,
  PlusCircle,
  CheckCircle,
} from "@phosphor-icons/react";

const reportesData = {
  "001": {
    tipo: "Bache",
    titulo: "Bache de gran tamaño",
    estado: "Resuelta",
    aceptada: true,
    cuadrilla: "Cuadrilla 001",
    direccion:
      "Calle Reforma #123, Colonia Centro, Municipio de San Pedro, C.P. 62000",
    municipio: "Cuernavaca",
    fecha: "03/10/2026",
    hora: "18:00 hrs",
    descripcion:
      "Se detecta un bache de gran tamaño en la vía pública, con daño visible en el pavimento, lo que dificulta la circulación y puede causar accidentes.",
    imagenes: [null, null, null],
  },
  "002": {
    tipo: "Bache",
    titulo: "Bache de gran tamaño",
    estado: "Pendiente",
    aceptada: false,
    cuadrilla: null,
    direccion:
      "Calle Reforma #123, Colonia Centro, Municipio de San Pedro, C.P. 62000",
    municipio: "Cuernavaca",
    fecha: "03/10/2026",
    hora: "18:00 hrs",
    descripcion:
      "Se detecta un bache de gran tamaño en la vía pública, con daño visible en el pavimento, lo que dificulta la circulación y puede causar accidentes.",
    imagenes: [null, null, null],
  },
};

const cuadrillasDisponibles = [
  "Cuadrilla 001",
  "Cuadrilla 002",
  "Cuadrilla 003",
  "Cuadrilla 004",
  "Cuadrilla 005",
];

const badgeColors = {
  Urgente: "bg-red-500    text-white",
  Resuelta: "bg-green-500  text-white",
  Pendiente: "bg-yellow-400 text-white",
  "En proceso": "bg-orange-400 text-white",
};

const CheckerPlaceholder = () => (
  <div
    className="w-full h-full rounded-xl"
    style={{
      backgroundImage:
        "repeating-conic-gradient(#d1d5db 0% 25%, #f3f4f6 0% 50%)",
      backgroundSize: "20px 20px",
    }}
  />
);

function ReporteDetalle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const datos = reportesData[id] || reportesData["002"];

  const [aceptada, setAceptada] = useState(datos.aceptada);
  const [estado, setEstado] = useState(datos.estado);
  const [cuadrilla, setCuadrilla] = useState(datos.cuadrilla);
  const [modalCuadrilla, setModalCuadrilla] = useState(false);
  const [modalAceptar, setModalAceptar] = useState(false);

  const handleAceptar = () => {
    setAceptada(true);
    setEstado("En proceso");
    setModalAceptar(false);
  };

  const handleAsignarCuadrilla = (c) => {
    setCuadrilla(c);
    setModalCuadrilla(false);
  };

  const handleEliminar = () => {
    if (window.confirm("¿Eliminar este reporte?")) navigate("/reportes");
  };

  return (
    <MainContainer>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/reportes")}
              className="text-gray-700 transition-colors hover:text-gray-900"
            >
              <ArrowLeft size={26} weight="bold" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">
              [{datos.tipo}] {datos.titulo}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {!aceptada ? (
              <button
                onClick={() => setModalAceptar(true)}
                className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white transition-colors bg-green-500 rounded-full shadow-md hover:bg-green-600"
              >
                <CheckCircle size={18} weight="fill" />
                Aceptar denuncia
              </button>
            ) : (
              <span
                className={`px-5 py-2 rounded-full text-sm font-bold ${badgeColors[estado]}`}
              >
                {estado}
              </span>
            )}
            <button
              onClick={handleEliminar}
              className="text-gray-600 transition-colors hover:text-red-500"
              title="Eliminar"
            >
              <Trash size={24} weight="fill" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {datos.imagenes.map((img, i) => (
            <div
              key={i}
              className="overflow-hidden bg-gray-100 border border-gray-200 aspect-square rounded-xl"
            >
              {img ? (
                <img
                  src={img}
                  alt={`Imagen ${i + 1}`}
                  className="object-cover w-full h-full"
                />
              ) : (
                <CheckerPlaceholder />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <MapPin size={16} weight="fill" /> Dirección
              </div>
              <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                {datos.direccion}
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Buildings size={16} weight="fill" /> Municipio
              </div>
              <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                {datos.municipio}
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <UsersThree size={16} weight="fill" /> Cuadrilla
              </div>

              {cuadrilla ? (
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {cuadrilla}
                </p>
              ) : (
                /* Botón asignar */
                <button
                  onClick={() => setModalCuadrilla(true)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 transition-colors bg-gray-100 hover:bg-gray-200 rounded-xl"
                >
                  <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-gray-800 rounded-full">
                    <PlusCircle
                      size={16}
                      weight="fill"
                      className="text-white"
                    />
                  </div>
                  Asignar cuadrilla
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <CalendarBlank size={16} weight="fill" /> Fecha
                </div>
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {datos.fecha}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Clock size={16} weight="fill" /> Hora
                </div>
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {datos.hora}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-gray-700">
                <MonitorPlay size={20} weight="fill" /> Descripción
              </div>
              <p className="text-sm leading-relaxed text-gray-700">
                {datos.descripcion}
              </p>

              {!aceptada && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm font-semibold text-gray-700">
                    Estado:
                  </span>
                  <span
                    className={`px-4 py-1 rounded-full text-xs font-bold ${badgeColors[estado]}`}
                  >
                    {estado.toLowerCase()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {modalAceptar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setModalAceptar(false)}
          />
          <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
              <CheckCircle size={32} weight="fill" className="text-green-500" />
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <h2 className="text-xl font-bold text-gray-900">
                ¿Aceptar denuncia?
              </h2>
              <p className="text-sm text-gray-500">
                La denuncia pasará a estado "En proceso" y podrás asignar una
                cuadrilla.
              </p>
            </div>
            <div className="flex w-full gap-3">
              <button
                onClick={() => setModalAceptar(false)}
                className="flex-1 py-3 text-sm font-semibold text-gray-600 transition-colors border-2 border-gray-200 rounded-2xl hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleAceptar}
                className="flex-1 py-3 text-sm font-semibold text-white transition-colors bg-green-500 shadow-md rounded-2xl hover:bg-green-600"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalCuadrilla && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setModalCuadrilla(false)}
          />
          <div className="relative flex flex-col w-full max-w-sm gap-4 px-8 py-6 mx-4 bg-white shadow-2xl rounded-3xl">
            <h2 className="text-lg font-bold text-gray-900">
              Asignar cuadrilla
            </h2>
            <div className="flex flex-col gap-2">
              {cuadrillasDisponibles.map((c) => (
                <button
                  key={c}
                  onClick={() => handleAsignarCuadrilla(c)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-left text-gray-800 transition-colors rounded-xl hover:bg-purple-50"
                >
                  <UsersThree
                    size={20}
                    weight="fill"
                    className="flex-shrink-0 text-purple-600"
                  />
                  {c}
                </button>
              ))}
            </div>
            <button
              onClick={() => setModalCuadrilla(false)}
              className="w-full py-2 text-sm text-gray-500 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </MainContainer>
  );
}

export default ReporteDetalle;
