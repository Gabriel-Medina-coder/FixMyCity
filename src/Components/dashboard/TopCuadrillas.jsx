import { UsersThree } from "@phosphor-icons/react";

const cuadrillas = [
  "Cuadrilla 001",
  "Cuadrilla 002",
  "Cuadrilla 003",
  "Cuadrilla 004",
  "Cuadrilla 005",
];

function TopCuadrillas() {
  return (
    <div className="p-6 bg-white shadow-sm rounded-2xl">
      <h2 className="mb-4 text-xl font-bold text-gray-900">Top cuadrillas</h2>

      <div className="flex flex-col gap-2">
        {cuadrillas.map((nombre) => (
          <div
            key={nombre}
            className="flex items-center gap-4 px-4 py-3 bg-gray-100 rounded-xl"
          >
            <UsersThree
              size={28}
              weight="fill"
              className="flex-shrink-0 text-gray-800"
            />
            <span className="text-base font-medium text-gray-900">
              {nombre}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TopCuadrillas;
