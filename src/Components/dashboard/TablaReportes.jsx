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
import Paginacion from "../Paginacion";

function TablaReportes({ reports = [], loading, page = 1, totalPaginas = 1, pageSize = 20, onPageChange }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col min-h-0 h-full p-6 bg-white shadow-sm rounded-2xl">
      <h2 className="flex-shrink-0 mb-4 text-xl font-bold text-gray-900">
        Reportes
      </h2>

      <div className="flex-1 min-h-0 overflow-y-auto border border-gray-200 rounded-xl">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <span className="text-sm text-gray-400">Cargando reportes...</span>
          </div>
        ) : reports.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <span className="text-sm text-gray-400">Sin reportes</span>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
              <tr>
                <th className="px-3 py-2 font-semibold text-left text-gray-700">#</th>
                <th className="px-3 py-2 font-semibold text-left text-gray-700">Reporte</th>
                <th className="px-3 py-2 font-semibold text-right text-gray-700">Estado</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r, i) => (
                <tr
                  key={r.id}
                  onClick={() => navigate(`/reportes/${r.id}`)}
                  className="transition-colors border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                >
                  <td className="px-3 py-2 align-top text-gray-500">{(page - 1) * pageSize + i + 1}</td>
                  <td className="px-3 py-2 leading-tight text-gray-800 break-words">{r.title}</td>
                  <td className="px-3 py-2 text-right align-top">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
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

      {!loading && (
        <div className="flex-shrink-0 mt-4">
          <Paginacion pagina={page} totalPaginas={totalPaginas} onChange={onPageChange} />
        </div>
      )}
    </div>
  );
}

export default TablaReportes;
