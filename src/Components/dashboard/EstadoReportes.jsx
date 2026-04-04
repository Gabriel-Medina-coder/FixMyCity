import { FileText } from "@phosphor-icons/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const STATUS_CONFIG = {
  REGISTERED:   { label: "Registrado",   color: "#60a5fa" },
  PENDING_VOTE: { label: "En votación",  color: "#a78bfa" },
  ACCEPTED:     { label: "Aceptado",     color: "#facc15" },
  ON_THE_WAY:   { label: "En camino",    color: "#38bdf8" },
  IN_PROGRESS:  { label: "En proceso",   color: "#f97316" },
  CLOSED:       { label: "Cerrado",      color: "#22c55e" },
  REJECTED:     { label: "Rechazado",    color: "#ef4444" },
};

function buildChartData(reports) {
  const counts = {};
  for (const r of reports) {
    counts[r.status] = (counts[r.status] ?? 0) + 1;
  }
  return Object.entries(counts).map(([status, cantidad]) => ({
    estado: STATUS_CONFIG[status]?.label ?? status,
    cantidad,
    color: STATUS_CONFIG[status]?.color ?? "#9ca3af",
  }));
}

function EstadoReportes({ reports = [], loading }) {
  const data = buildChartData(reports);

  return (
    <div className="flex flex-col h-full p-6 bg-white shadow-sm rounded-2xl">
      <div className="flex items-center flex-shrink-0 gap-2 mb-4">
        <h2 className="text-xl font-bold text-gray-900">Estado de reportes</h2>
        <FileText size={22} weight="fill" className="text-gray-700" />
      </div>

      <div className="flex-1 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-sm text-gray-400">Cargando...</span>
          </div>
        ) : data.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-sm text-gray-400">Sin datos</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f0f0f0"
              />
              <XAxis
                dataKey="estado"
                tick={{ fontSize: 12, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#f3f4f6" }}
                contentStyle={{
                  borderRadius: "12px",
                  border: "none",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                }}
              />
              <Bar dataKey="cantidad" radius={[8, 8, 8, 8]} maxBarSize={50}>
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default EstadoReportes;
