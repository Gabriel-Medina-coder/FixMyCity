import { UsersThree } from "@phosphor-icons/react";

function TopCuadrillas({ squads = [], loading }) {
  const top5 = [...(Array.isArray(squads) ? squads : [])]
    .filter((s) => s.status === "ACTIVE")
    .sort((a, b) => (b.members?.length ?? 0) - (a.members?.length ?? 0))
    .slice(0, 5);

  return (
    <div className="p-6 bg-white shadow-sm rounded-2xl">
      <h2 className="mb-4 text-xl font-bold text-gray-900">Top cuadrillas</h2>

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : top5.length === 0 ? (
        <p className="text-sm text-gray-400">Sin cuadrillas registradas</p>
      ) : (
        <div className="flex flex-col gap-2">
          {top5.map((squad) => (
            <div
              key={squad.id}
              className="flex items-center gap-4 px-4 py-3 bg-gray-100 rounded-xl"
            >
              <UsersThree
                size={28}
                weight="fill"
                className="flex-shrink-0 text-gray-800"
              />
              <div className="flex flex-col">
                <span className="text-base font-medium text-gray-900">
                  {squad.name}
                </span>
                <span className="text-xs text-gray-500">
                  {squad.members?.length ?? 0} miembro
                  {(squad.members?.length ?? 0) !== 1 ? "s" : ""}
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
