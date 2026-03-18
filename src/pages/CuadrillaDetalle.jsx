import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft,
  Trash,
  Pencil,
  UsersThree,
  Warning,
  Plus,
} from "@phosphor-icons/react";
import logoStarSoft from "../assets/StarSoft.png";

const cuadrillasData = {
  "001": {
    nombre: "Cuadrilla 001",
    estado: "Activo",
    miembros: [
      { nombre: "Delgado Gomez Diego", rol: "Líder" },
      { nombre: "Gutierrez Reynoso Jonathan", rol: "Voluntario" },
      { nombre: "Medina Nava César Gabriel", rol: "Voluntario" },
      { nombre: "Basurto Ocampo Andrea", rol: "Voluntario" },
      { nombre: "Mejia Barrera José Eduardo", rol: "Voluntario" },
    ],
    reportes: [
      { id: "012", reporte: "Bache", estado: "Resuelta" },
      { id: "015", reporte: "Limpieza", estado: "Resuelta" },
      { id: "021", reporte: "Denuncia", estado: "Resuelta" },
      { id: "001", reporte: "Limpieza", estado: "Resuelta" },
      { id: "003", reporte: "Control de trafico", estado: "Resuelta" },
      { id: "005", reporte: "Limpieza", estado: "Resuelta" },
      { id: "030", reporte: "Arbol caido", estado: "Resuelta" },
    ],
  },
  "002": {
    nombre: "Cuadrilla 002",
    estado: "Pendiente",
    miembros: [
      { nombre: "Castro Zarrabal Anthonhy", rol: "Líder" },
      { nombre: "Flores Mendoza Karla", rol: "Voluntario" },
    ],
    reportes: [],
  },
};

const rolColors = {
  Líder: "bg-red-500   text-white",
  Voluntario: "bg-green-500 text-white",
};

const estadoCuadrilla = {
  Activo: "bg-green-500 text-white",
  Pendiente: "bg-yellow-400 text-white",
  Inactivo: "bg-gray-400  text-white",
};

function CuadrillaDetalle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const datos = cuadrillasData[id] || cuadrillasData["001"];

  const [editando, setEditando] = useState(false);

  const handleEliminar = () => {
    if (window.confirm(`¿Eliminar la ${datos.nombre}?`))
      navigate("/cuadrillas");
  };

  return (
    <MainContainer
      sidebarActions={
        <button
          onClick={() => navigate("/cuadrillas/nueva")}
          className="flex items-center w-full gap-3 px-3 py-3 text-sm font-semibold text-purple-600 transition-colors rounded-xl hover:bg-purple-50"
        >
          <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-purple-600 rounded-full">
            <Plus size={14} weight="bold" className="text-white" />
          </div>
          Nueva cuadrilla
        </button>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/cuadrillas")}
              className="text-gray-700 transition-colors hover:text-gray-900"
            >
              <ArrowLeft size={26} weight="bold" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">{datos.nombre}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-5 py-2 rounded-full text-sm font-bold ${estadoCuadrilla[datos.estado]}`}
            >
              {datos.estado}
            </span>
            <button
              onClick={() => navigate(`/cuadrillas/${id}/editar`)}
              className="text-gray-600 transition-colors hover:text-blue-500"
              title="Editar"
            >
              <Pencil size={22} weight="fill" />
            </button>
            <button
              onClick={handleEliminar}
              className="text-gray-600 transition-colors hover:text-red-500"
              title="Eliminar"
            >
              <Trash size={22} weight="fill" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-center py-10 bg-gray-100 rounded-2xl">
              <img
                src={logoStarSoft}
                alt="Icono cuadrilla"
                className="object-contain w-40 h-40 opacity-80"
              />
            </div>

            <div className="flex flex-col gap-4 p-5 bg-white shadow-sm rounded-2xl">
              <div className="flex items-center gap-2">
                <UsersThree size={22} weight="fill" className="text-gray-800" />
                <h2 className="text-lg font-bold text-gray-900">Miembros</h2>
              </div>

              <div className="flex flex-col gap-2">
                {datos.miembros.map(({ nombre, rol }) => (
                  <div
                    key={nombre}
                    className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl"
                  >
                    <span className="text-sm font-medium text-gray-800">
                      {nombre}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${rolColors[rol]}`}
                    >
                      {rol}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-5 bg-white shadow-sm rounded-2xl">
            <div className="flex items-center gap-2">
              <Warning size={22} weight="fill" className="text-gray-800" />
              <h2 className="text-lg font-bold text-gray-900">
                Reportes atendidos
              </h2>
            </div>

            {datos.reportes.length > 0 ? (
              <div className="overflow-y-auto max-h-[480px] rounded-xl border border-gray-100">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-left text-gray-700">
                        ID
                      </th>
                      <th className="px-4 py-3 font-semibold text-left text-gray-700">
                        Reporte
                      </th>
                      <th className="px-4 py-3 font-semibold text-right text-gray-700">
                        Estado
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {datos.reportes.map(({ id: rid, reporte, estado }) => (
                      <tr
                        key={rid}
                        className="transition-colors border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="px-4 py-2 text-gray-500">{rid}</td>
                        <td className="px-4 py-2 text-gray-800">[{reporte}]</td>
                        <td className="px-4 py-2 text-right">
                          <span className="inline-block px-3 py-1 text-xs font-semibold text-white bg-green-500 rounded-full">
                            {estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-400">
                <Warning size={36} weight="thin" />
                <p className="text-sm">Sin reportes atendidos aún</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainContainer>
  );
}

export default CuadrillaDetalle;
