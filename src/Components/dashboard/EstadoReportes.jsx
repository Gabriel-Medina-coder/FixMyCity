import { useState } from "react";
import { FilePdf } from "@phosphor-icons/react";
import { jsPDF } from "jspdf";
import logoFMC from "../../assets/fixMycityPositivo.png";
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

async function urlToBase64(url) {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function generarEstadisticasPDF(data, total) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W   = doc.internal.pageSize.getWidth();
  const PH  = doc.internal.pageSize.getHeight();
  const PURPLE   = [161,  77, 160];
  const GRAY_900 = [ 17,  24,  39];
  const GRAY_700 = [ 55,  65,  81];
  const GRAY_400 = [156, 163, 175];
  const GRAY_100 = [243, 244, 246];

  // ── Header ──────────────────────────────────────────────
  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, W, 72, "F");

  try {
    const logoB64 = await urlToBase64(logoFMC);
    doc.addImage(logoB64, "PNG", 24, 11, 110, 50);
  } catch { /* sin logo */ }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text("Estadísticas de Reportes", W - 24, 45, { align: "right" });

  // ── Fecha ────────────────────────────────────────────────
  const fechaGen = new Date().toLocaleDateString("es-MX", {
    day: "2-digit", month: "long", year: "numeric",
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY_400);
  doc.text(`Generado el ${fechaGen}`, W - 24, 90, { align: "right" });

  let y = 110;

  // ── Total ────────────────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...GRAY_900);
  doc.text("Resumen general", 30, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...GRAY_700);
  doc.text(`Total de reportes registrados: `, 30, y);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GRAY_900);
  doc.text(String(total), 220, y);
  y += 28;

  // ── Divisor ──────────────────────────────────────────────
  doc.setDrawColor(...GRAY_100);
  doc.setLineWidth(1.5);
  doc.line(30, y, W - 30, y);
  y += 20;

  // ── Tabla de estados ─────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...GRAY_900);
  doc.text("Desglose por estado", 30, y);
  y += 20;

  // Cabecera de tabla
  doc.setFillColor(...GRAY_100);
  doc.rect(30, y - 14, W - 60, 22, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY_700);
  doc.text("ESTADO",      38, y);
  doc.text("CANTIDAD",   300, y, { align: "center" });
  doc.text("% DEL TOTAL", W - 38, y, { align: "right" });
  y += 16;

  const BAR_MAX_W = 180;

  for (const item of data) {
    const pct = total > 0 ? ((item.cantidad / total) * 100).toFixed(1) : "0.0";

    // Fila de texto
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...GRAY_900);
    doc.text(item.estado, 38, y);
    doc.text(String(item.cantidad), 300, y, { align: "center" });
    doc.text(`${pct}%`, W - 38, y, { align: "right" });
    y += 10;

    // Barra de progreso
    const barW = total > 0 ? (item.cantidad / total) * BAR_MAX_W : 0;
    const hex = item.color.replace("#", "");
    const r = parseInt(hex.substring(0,2), 16);
    const g = parseInt(hex.substring(2,4), 16);
    const b = parseInt(hex.substring(4,6), 16);

    doc.setFillColor(...GRAY_100);
    doc.roundedRect(38, y, BAR_MAX_W, 10, 4, 4, "F");
    if (barW > 0) {
      doc.setFillColor(r, g, b);
      doc.roundedRect(38, y, barW, 10, 4, 4, "F");
    }

    doc.setDrawColor(...GRAY_100);
    doc.line(30, y + 20, W - 30, y + 20);
    y += 32;
  }

  // ── Footer ───────────────────────────────────────────────
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY_400);
  doc.text(`Generado el ${fechaGen}`, 30, PH - 20);
  doc.text("FixMyCity", W - 30, PH - 20, { align: "right" });

  doc.save(`estadisticas-reportes.pdf`);
}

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
  const [generando, setGenerando] = useState(false);

  const handleDescargar = async () => {
    setGenerando(true);
    try { await generarEstadisticasPDF(data, reports.length); }
    finally { setGenerando(false); }
  };

  return (
    <div className="flex flex-col h-full p-6 bg-white shadow-sm rounded-2xl">
      <div className="flex items-center justify-between flex-shrink-0 mb-4">
        <h2 className="text-xl font-bold text-gray-900">Estado de reportes</h2>
        <button
          onClick={handleDescargar}
          disabled={generando || loading || data.length === 0}
          title="Descargar reporte PDF"
          className="text-gray-400 transition-colors hover:text-[#A14DA0] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FilePdf size={22} weight="fill" />
        </button>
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
