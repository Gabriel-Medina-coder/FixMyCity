import { useState, useEffect } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import MainContainer from "../Components/MainContainer";
import TopCuadrillas from "../Components/dashboard/TopCuadrillas";
import EstadoReportes from "../Components/dashboard/EstadoReportes";
import TablaReportes from "../Components/dashboard/TablaReportes";

function Dashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [squads, setSquads]   = useState([]);
  const [loading, setLoading] = useState(true);

  // null = sin restricción (SUPER_ADMIN), array = módulos permitidos
  const modulos = user?.modules;
  const verTodo       = !modulos;
  const verReportes   = verTodo || modulos.includes("Reportes");
  const verCuadrillas = verTodo || modulos.includes("Cuadrillas");

  useEffect(() => {
    const peticiones = [];
    if (verReportes)   peticiones.push(api.get("/reports"));
    else               peticiones.push(Promise.resolve({ data: [] }));
    if (verCuadrillas) peticiones.push(api.get("/squads"));
    else               peticiones.push(Promise.resolve({ data: [] }));

    Promise.all(peticiones)
      .then(([reportsRes, squadsRes]) => {
        const toArray = (data) =>
          Array.isArray(data) ? data : (data?.content ?? data?.data ?? []);
        setReports(toArray(reportsRes?.data));
        setSquads(toArray(squadsRes?.data));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [verReportes, verCuadrillas]);

  // ── Layouts adaptativos ──────────────────────────────────
  // Solo reportes → EstadoReportes | TablaReportes (50/50)
  // Cuadrillas + Reportes → TopCuadrillas+EstadoReportes | TablaReportes
  // Solo cuadrillas → TopCuadrillas centrado
  // Todo → layout completo original

  if (verCuadrillas && verReportes) {
    return (
      <MainContainer>
        <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col h-full gap-6">
            <TopCuadrillas squads={squads} loading={loading} />
            <div className="flex-1">
              <EstadoReportes reports={reports} loading={loading} />
            </div>
          </div>
          <div className="h-full">
            <TablaReportes reports={reports} loading={loading} />
          </div>
        </div>
      </MainContainer>
    );
  }

  if (verReportes) {
    return (
      <MainContainer>
        <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-full">
            <EstadoReportes reports={reports} loading={loading} />
          </div>
          <div className="h-full">
            <TablaReportes reports={reports} loading={loading} />
          </div>
        </div>
      </MainContainer>
    );
  }

  if (verCuadrillas) {
    return (
      <MainContainer>
        <div className="flex items-start justify-center h-full">
          <div className="w-full max-w-md">
            <TopCuadrillas squads={squads} loading={loading} />
          </div>
        </div>
      </MainContainer>
    );
  }

  // Sin módulos relevantes
  return (
    <MainContainer>
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-gray-400">No tienes módulos asignados en el dashboard.</p>
      </div>
    </MainContainer>
  );
}

export default Dashboard;
