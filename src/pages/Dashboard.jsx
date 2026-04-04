import { useState, useEffect } from "react";
import { api } from "../api/client";
import MainContainer from "../Components/MainContainer";
import TopCuadrillas from "../Components/dashboard/TopCuadrillas";
import EstadoReportes from "../Components/dashboard/EstadoReportes";
import TablaReportes from "../Components/dashboard/TablaReportes";

function Dashboard() {
  const [reports, setReports] = useState([]);
  const [squads, setSquads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/reports"), api.get("/squads")])
      .then(([reportsRes, squadsRes]) => {
        setReports(reportsRes.data ?? []);
        setSquads(squadsRes.data ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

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

export default Dashboard;
