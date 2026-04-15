import { UsersThree, CheckCircle } from "@phosphor-icons/react";

function TopCuadrillas({ squads = [], loading }) {
  const top5 = [...(Array.isArray(squads) ? squads : [])]
    .filter((s) => s.status === "ACTIVE")
    .sort((a, b) => (b.resolvedReports ?? 0) - (a.resolvedReports ?? 0))
    .slice(0, 5);

  return (
    <div className="px-5 py-4 bg-white shadow-sm rounded-2xl">
      <h2 className="mb-3 text-base font-bold text-gray-900">Top cuadrillas</h2>

      {loading ? (
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-9 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : top5.length === 0 ? (
        <p className="text-sm text-gray-400">Sin cuadrillas registradas</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {top5.map((squad) => (
            <div key={squad.id} className="flex items-center gap-3 px-3 py-2 bg-gray-100 rounded-lg">
              <UsersThree size={18} weight="fill" className="flex-shrink-0 text-gray-600" />
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-sm font-medium text-gray-900 truncate leading-tight">
                  {squad.name}
                </span>
                <span className="text-xs text-gray-400">
                  {squad.members?.length ?? 0} miembro{(squad.members?.length ?? 0) !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <CheckCircle size={14} weight="fill" className="text-green-500" />
                <span className="text-sm font-bold text-gray-700">
                  {squad.resolvedReports ?? 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TopCuadrillas;
