const STATUS_LABEL = {
  REGISTERED:   "Registrado",
  PENDING_VOTE: "En votación",
  ACCEPTED:     "Aceptado",
  ON_THE_WAY:   "En camino",
  IN_PROGRESS:  "En proceso",
  CLOSED:       "Cerrado",
  REJECTED:     "Rechazado",
};

const STATUS_BADGE = {
  REGISTERED:   "bg-blue-400 text-white",
  PENDING_VOTE: "bg-purple-400 text-white",
  ACCEPTED:     "bg-yellow-400 text-white",
  ON_THE_WAY:   "bg-sky-400 text-white",
  IN_PROGRESS:  "bg-orange-400 text-white",
  CLOSED:       "bg-green-500 text-white",
  REJECTED:     "bg-red-500 text-white",
};

import { useNavigate } from "react-router-dom";

function TablaReportes({ reports = [], loading }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col h-full p-6 bg-white shadow-sm rounded-2xl">
      <h2 className="flex-shrink-0 mb-4 text-xl font-bold text-gray-900">
        Reportes
      </h2>

      <div className="flex flex-col flex-1 overflow-hidden border border-gray-200 rounded-xl">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold text-left text-gray-700">ID</th>
              <th className="px-4 py-3 font-semibold text-left text-gray-700">Reporte</th>
              <th className="px-4 py-3 font-semibold text-right text-gray-700">Estado</th>
            </tr>
          </thead>
        </table>

        <div className="overflow-y-auto max-h-[700px]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <span className="text-sm text-gray-400">Cargando reportes...</span>
            </div>
          ) : reports.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <span className="text-sm text-gray-400">Sin reportes</span>
            </div>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {reports.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => navigate(`/reportes/${r.id}`)}
                    className="transition-colors border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-4 py-2 text-gray-500">{r.id}</td>
                    <td className="px-4 py-2 text-gray-800">{r.title}</td>
                    <td className="px-4 py-2 text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          STATUS_BADGE[r.status] ?? "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {STATUS_LABEL[r.status] ?? r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default TablaReportes;
