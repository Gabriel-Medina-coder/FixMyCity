import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import { ArrowLeft, Pencil, UsersThree, Plus } from "@phosphor-icons/react";
import logoStarSoft from "../assets/StarSoft.png";
import { cuadrillasApi } from "../api/cuadrillas";

const STATUS_LABEL = { ACTIVE: "Activo", INACTIVE: "Inactivo", PAUSED: "Pausado" };
const STATUS_BADGE = {
  ACTIVE:   "bg-green-500 text-white",
  INACTIVE: "bg-gray-400 text-white",
  PAUSED:   "bg-yellow-400 text-white",
};
const ROL_LABEL = { LEADER: "Líder", MEMBER: "Voluntario" };
const ROL_BADGE = { LEADER: "bg-red-500 text-white", MEMBER: "bg-green-500 text-white" };

function CuadrillaDetalle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [cuadrilla, setCuadrilla] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    cuadrillasApi
      .getAll()
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : (res?.data?.content ?? []);
        const found = list.find((c) => String(c.id) === String(id));
        if (!found) setError("Cuadrilla no encontrada");
        else setCuadrilla(found);
      })
      .catch(() => setError("No se pudo cargar la cuadrilla"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center h-full">
          <span className="text-sm text-gray-400">Cargando cuadrilla...</span>
        </div>
      </MainContainer>
    );
  }

  if (error || !cuadrilla) {
    return (
      <MainContainer>
        <div className="flex flex-col items-center justify-center gap-4 h-full">
          <p className="text-sm text-red-500">{error || "Cuadrilla no encontrada"}</p>
          <button onClick={() => navigate("/cuadrillas")} className="text-sm text-purple-600 hover:underline">
            Volver a cuadrillas
          </button>
        </div>
      </MainContainer>
    );
  }

  const miembros = cuadrilla.members ?? [];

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
            <button onClick={() => navigate("/cuadrillas")} className="text-gray-700 transition-colors hover:text-gray-900">
              <ArrowLeft size={26} weight="bold" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">{cuadrilla.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-5 py-2 rounded-full text-sm font-bold ${STATUS_BADGE[cuadrilla.status] ?? "bg-gray-200 text-gray-700"}`}>
              {STATUS_LABEL[cuadrilla.status] ?? cuadrilla.status}
            </span>
            <button
              onClick={() => navigate(`/cuadrillas/${id}/editar`)}
              className="text-gray-600 transition-colors hover:text-blue-500"
              title="Editar"
            >
              <Pencil size={22} weight="fill" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-center py-10 bg-gray-100 rounded-2xl">
              <img src={logoStarSoft} alt="Icono cuadrilla" className="object-contain w-40 h-40 opacity-80" />
            </div>

            <div className="flex flex-col gap-4 p-5 bg-white shadow-sm rounded-2xl">
              <div className="flex items-center gap-2">
                <UsersThree size={22} weight="fill" className="text-gray-800" />
                <h2 className="text-lg font-bold text-gray-900">Miembros</h2>
                <span className="ml-auto text-xs text-gray-400">{miembros.length} integrante{miembros.length !== 1 ? "s" : ""}</span>
              </div>

              {miembros.length === 0 ? (
                <p className="text-sm text-center text-gray-400 py-4">Sin miembros asignados</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {miembros.map((m) => (
                    <div key={m.userId} className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl">
                      <span className="text-sm font-medium text-gray-800">{m.username}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROL_BADGE[m.role] ?? "bg-gray-200 text-gray-700"}`}>
                        {ROL_LABEL[m.role] ?? m.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4 p-5 bg-white shadow-sm rounded-2xl">
            <h2 className="text-lg font-bold text-gray-900">Información</h2>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Municipio</p>
                <p className="text-sm text-gray-800 mt-1">{cuadrilla.municipality ?? "-"}</p>
              </div>
              {cuadrilla.description && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Descripción</p>
                  <p className="text-sm text-gray-800 mt-1">{cuadrilla.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainContainer>
  );
}

export default CuadrillaDetalle;
