import MainContainer from "../Components/MainContainer";
import TopCuadrillas from "../Components/dashboard/TopCuadrillas";
import EstadoReportes from "../Components/dashboard/EstadoReportes";
import TablaReportes from "../Components/dashboard/TablaReportes";

function Dashboard() {
  return (
    <MainContainer>
      <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col h-full gap-6">
          <TopCuadrillas />
          <div className="flex-1">
            <EstadoReportes />
          </div>
        </div>

        <div className="h-full">
          <TablaReportes />
        </div>
      </div>
    </MainContainer>
  );
}

export default Dashboard;
