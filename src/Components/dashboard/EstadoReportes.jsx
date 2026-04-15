import { lazy, Suspense, useState, useEffect } from "react";
import { DownloadSimple, FilePdf, FileXls, FileCsv, DotsThreeVertical, X, FunnelSimple } from "@phosphor-icons/react";
import logoFMC from "../../assets/fixMycityPositivo.png";
import { exportablesApi } from "../../api/exportables";
import { MUNICIPIOS_MORELOS } from "../../constants/municipios";

const EstadoReportesChart = lazy(() => import("./EstadoReportesChart"));

const STATUS_CONFIG = {
  REGISTERED:   { label: "Registrado",   color: "#60a5fa" },
  PENDING_VOTE: { label: "En votación",  color: "#a78bfa" },
  ACCEPTED:     { label: "Aceptado",     color: "#facc15" },
  ON_THE_WAY:   { label: "En camino",    color: "#38bdf8" },
  IN_PROGRESS:  { label: "En proceso",   color: "#f97316" },
  CLOSED:       { label: "Cerrado",      color: "#22c55e" },
  REJECTED:     { label: "Rechazado",    color: "#ef4444" },
};

const _hoy = new Date();
const HOY  = `${_hoy.getFullYear()}-${String(_hoy.getMonth() + 1).padStart(2, "0")}-${String(_hoy.getDate()).padStart(2, "0")}`;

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

async function generarEstadisticasPDF(data, total, filtros = {}) {
  const { jsPDF } = await import("jspdf");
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
  if (filtros.municipio) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(filtros.municipio, W - 24, 62, { align: "right" });
  }

  // ── Fecha / Período ──────────────────────────────────────
  const fmtDate = (d) =>
    new Date(d + "T00:00:00").toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });
  const fechaGen = new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY_400);
  let yMeta = 90;
  if (filtros.fechaInicio && filtros.fechaFin) {
    doc.text(`Período: ${fmtDate(filtros.fechaInicio)}  –  ${fmtDate(filtros.fechaFin)}`, 30, yMeta);
  }
  if (filtros.estado) {
    doc.text(`Estado: ${STATUS_CONFIG[filtros.estado]?.label ?? filtros.estado}`, 30, yMeta + 12);
  }
  doc.text(`Generado el ${fechaGen}`, W - 24, yMeta, { align: "right" });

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
  doc.text("Total de reportes registrados: ", 30, y);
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

  doc.setFillColor(...GRAY_100);
  doc.rect(30, y - 14, W - 60, 22, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...GRAY_700);
  doc.text("ESTADO",       38, y);
  doc.text("CANTIDAD",    300, y, { align: "center" });
  doc.text("% DEL TOTAL", W - 38, y, { align: "right" });
  y += 16;

  const BAR_MAX_W = 180;

  for (const item of data) {
    const pct = total > 0 ? ((item.cantidad / total) * 100).toFixed(1) : "0.0";

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...GRAY_900);
    doc.text(item.estado, 38, y);
    doc.text(String(item.cantidad), 300, y, { align: "center" });
    doc.text(`${pct}%`, W - 38, y, { align: "right" });
    y += 10;

    const barW = total > 0 ? (item.cantidad / total) * BAR_MAX_W : 0;
    const hex  = item.color.replace("#", "");
    const r    = parseInt(hex.substring(0, 2), 16);
    const g    = parseInt(hex.substring(2, 4), 16);
    const b    = parseInt(hex.substring(4, 6), 16);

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

  const sufijo = filtros.municipio ? `-${filtros.municipio.replace(/\s+/g, "-")}` : "";
  doc.save(`estadisticas-reportes${sufijo}.pdf`);
}

async function generarEstadisticasXLSX(data, total, filtros = {}) {
  const { default: ExcelJS } = await import("exceljs");

  const toArgb  = (hex) => "FF" + hex.replace("#", "").toUpperCase();
  const fmtDate = (d) =>
    new Date(d + "T00:00:00").toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });

  const wb    = new ExcelJS.Workbook();
  wb.creator  = "FixMyCity";
  wb.created  = new Date();

  const ws = wb.addWorksheet("Estadísticas", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  ws.columns = [
    { width: 5  },   // A  #
    { width: 24 },   // B  Estado
    { width: 13 },   // C  Cantidad
    { width: 15 },   // D  % del Total
    { width: 28 },   // E  Barra
  ];

  // ── Fila 1: título ───────────────────────────────────────────
  ws.mergeCells("A1:E1");
  const titleCell = ws.getCell("A1");
  titleCell.value     = "FixMyCity — Estadísticas de Reportes";
  titleCell.font      = { bold: true, size: 14, color: { argb: "FFFFFFFF" } };
  titleCell.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: "FFA14DA0" } };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(1).height = 38;

  // ── Filas 2-N: metadata ──────────────────────────────────────
  const META_LABEL_FILL  = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F4F6" } };
  const META_VALUE_FILL  = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFFFF" } };

  const addMeta = (label, value, rowIdx) => {
    ws.mergeCells(`A${rowIdx}:B${rowIdx}`);
    ws.mergeCells(`C${rowIdx}:E${rowIdx}`);

    const lc = ws.getCell(`A${rowIdx}`);
    lc.value     = label;
    lc.font      = { bold: true, size: 9, color: { argb: "FF6B7280" } };
    lc.fill      = META_LABEL_FILL;
    lc.alignment = { horizontal: "left", vertical: "middle", indent: 1 };

    const vc = ws.getCell(`C${rowIdx}`);
    vc.value     = value;
    vc.font      = { size: 9, color: { argb: "FF111827" } };
    vc.fill      = META_VALUE_FILL;
    vc.alignment = { horizontal: "left", vertical: "middle" };

    ws.getRow(rowIdx).height = 18;
  };

  let r = 2;
  if (filtros.municipio)
    addMeta("Municipio", filtros.municipio, r++);
  if (filtros.fechaInicio && filtros.fechaFin)
    addMeta("Período", `${fmtDate(filtros.fechaInicio)} – ${fmtDate(filtros.fechaFin)}`, r++);
  if (filtros.estado)
    addMeta("Estado", STATUS_CONFIG[filtros.estado]?.label ?? filtros.estado, r++);
  addMeta(
    "Generado el",
    new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" }),
    r++,
  );

  // Fila separadora
  ws.mergeCells(`A${r}:E${r}`);
  ws.getRow(r).height = 6;
  ws.getCell(`A${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F4F6" } };
  r++;

  // ── Fila totales ─────────────────────────────────────────────
  ws.mergeCells(`A${r}:B${r}`);
  ws.mergeCells(`C${r}:E${r}`);
  const tlLabel = ws.getCell(`A${r}`);
  tlLabel.value     = "Total de reportes";
  tlLabel.font      = { bold: true, size: 10, color: { argb: "FF374151" } };
  tlLabel.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF2FF" } };
  tlLabel.alignment = { horizontal: "left", vertical: "middle", indent: 1 };

  const tlValue = ws.getCell(`C${r}`);
  tlValue.value     = total;
  tlValue.font      = { bold: true, size: 12, color: { argb: "FFA14DA0" } };
  tlValue.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF2FF" } };
  tlValue.alignment = { horizontal: "left", vertical: "middle" };
  ws.getRow(r).height = 22;
  r++;

  // Fila vacía
  ws.getRow(r).height = 8;
  r++;

  // ── Encabezados de tabla ─────────────────────────────────────
  const COLS   = ["#", "Estado", "Cantidad", "% del Total", "Distribución"];
  const hdrRow = ws.getRow(r);
  COLS.forEach((h, i) => {
    const c      = hdrRow.getCell(i + 1);
    c.value      = h;
    c.font       = { bold: true, size: 10, color: { argb: "FFFFFFFF" } };
    c.fill       = { type: "pattern", pattern: "solid", fgColor: { argb: "FF374151" } };
    c.alignment  = { horizontal: "center", vertical: "middle" };
    c.border     = { bottom: { style: "medium", color: { argb: "FFA14DA0" } } };
  });
  hdrRow.height = 26;
  r++;

  // ── Filas de datos ───────────────────────────────────────────
  data.forEach((item, idx) => {
    const pct    = total > 0 ? (item.cantidad / total) * 100 : 0;
    const filled = Math.round(pct / 5);          // 0-20 bloques
    const bar    = "█".repeat(filled) + "░".repeat(20 - filled);
    const even   = idx % 2 === 0;
    const rowBg  = even ? "FFFFFFFF" : "FFF9FAFB";
    const itemArgb = toArgb(item.color);

    const dataRow = ws.getRow(r + idx);

    // # número
    const nC      = dataRow.getCell(1);
    nC.value      = idx + 1;
    nC.font       = { size: 9, color: { argb: "FF9CA3AF" } };
    nC.fill       = { type: "pattern", pattern: "solid", fgColor: { argb: rowBg } };
    nC.alignment  = { horizontal: "center", vertical: "middle" };
    nC.border     = { bottom: { style: "hair", color: { argb: "FFE5E7EB" } } };

    // Estado (coloreado según status)
    const eC      = dataRow.getCell(2);
    eC.value      = item.estado;
    eC.font       = { bold: true, size: 10, color: { argb: itemArgb } };
    eC.fill       = { type: "pattern", pattern: "solid", fgColor: { argb: rowBg } };
    eC.alignment  = { horizontal: "left", vertical: "middle", indent: 1 };
    eC.border     = { bottom: { style: "hair", color: { argb: "FFE5E7EB" } } };

    // Cantidad
    const cC      = dataRow.getCell(3);
    cC.value      = item.cantidad;
    cC.font       = { bold: true, size: 11, color: { argb: "FF111827" } };
    cC.fill       = { type: "pattern", pattern: "solid", fgColor: { argb: rowBg } };
    cC.alignment  = { horizontal: "center", vertical: "middle" };
    cC.border     = { bottom: { style: "hair", color: { argb: "FFE5E7EB" } } };

    // Porcentaje (formato nativo Excel)
    const pC      = dataRow.getCell(4);
    pC.value      = pct / 100;
    pC.numFmt     = "0.0%";
    pC.font       = { size: 10, color: { argb: "FF374151" } };
    pC.fill       = { type: "pattern", pattern: "solid", fgColor: { argb: rowBg } };
    pC.alignment  = { horizontal: "center", vertical: "middle" };
    pC.border     = { bottom: { style: "hair", color: { argb: "FFE5E7EB" } } };

    // Barra de texto coloreada según el estado
    const bC      = dataRow.getCell(5);
    bC.value      = bar;
    bC.font       = { size: 9, color: { argb: itemArgb } };
    bC.fill       = { type: "pattern", pattern: "solid", fgColor: { argb: rowBg } };
    bC.alignment  = { horizontal: "left", vertical: "middle" };
    bC.border     = { bottom: { style: "hair", color: { argb: "FFE5E7EB" } } };

    dataRow.height = 22;
  });

  // ── Footer ───────────────────────────────────────────────────
  const footerIdx = r + data.length + 1;
  ws.mergeCells(`A${footerIdx}:E${footerIdx}`);
  const fC      = ws.getCell(`A${footerIdx}`);
  fC.value      = "Generado por FixMyCity";
  fC.font       = { italic: true, size: 8, color: { argb: "FF9CA3AF" } };
  fC.fill       = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F4F6" } };
  fC.alignment  = { horizontal: "center", vertical: "middle" };
  ws.getRow(footerIdx).height = 16;

  // ── Descargar ────────────────────────────────────────────────
  const buffer = await wb.xlsx.writeBuffer();
  const blob   = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url    = URL.createObjectURL(blob);
  const a      = document.createElement("a");
  const sufijo = filtros.municipio ? `-${filtros.municipio.replace(/\s+/g, "-")}` : "";
  a.href       = url;
  a.download   = `estadisticas-reportes${sufijo}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

function generarEstadisticasCSV(data, total, filtros = {}) {
  const fmtDate = (d) =>
    new Date(d + "T00:00:00").toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });

  const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;

  const lineas = [];
  lineas.push(escape("Estadísticas de Reportes — FixMyCity"));
  if (filtros.municipio)
    lineas.push(escape(`Municipio: ${filtros.municipio}`));
  if (filtros.fechaInicio && filtros.fechaFin)
    lineas.push(escape(`Período: ${fmtDate(filtros.fechaInicio)} – ${fmtDate(filtros.fechaFin)}`));
  if (filtros.estado)
    lineas.push(escape(`Estado: ${STATUS_CONFIG[filtros.estado]?.label ?? filtros.estado}`));
  lineas.push(escape(`Generado el: ${new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" })}`));
  lineas.push(escape(`Total de reportes: ${total}`));
  lineas.push("");
  lineas.push(["Estado", "Cantidad", "% del Total"].map(escape).join(","));

  for (const item of data) {
    const pct = total > 0 ? ((item.cantidad / total) * 100).toFixed(1) : "0.0";
    lineas.push([item.estado, item.cantidad, `${pct}%`].map(escape).join(","));
  }

  const csv  = "\uFEFF" + lineas.join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  const sufijo = filtros.municipio ? `-${filtros.municipio.replace(/\s+/g, "-")}` : "";
  a.href     = url;
  a.download = `estadisticas-reportes${sufijo}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function buildChartData(reports) {
  const counts = {};
  for (const r of reports) {
    counts[r.status] = (counts[r.status] ?? 0) + 1;
  }
  return Object.entries(counts).map(([status, cantidad]) => ({
    estado: STATUS_CONFIG[status]?.label ?? status,
    cantidad,
    color:  STATUS_CONFIG[status]?.color ?? "#9ca3af",
  }));
}

// ── Modal de selección de formato ──────────────────────────────────────────
function ModalFormato({ onSeleccionar, onClose }) {
  const FORMATOS = [
    {
      id: "PDF",
      label: "PDF",
      desc: "Documento visual con gráfico de barras",
      icon: FilePdf,
      color: "text-red-500",
      bg: "bg-red-50 hover:bg-red-100 border-red-200",
    },
    {
      id: "XLSX",
      label: "Excel (XLSX)",
      desc: "Hoja de cálculo editable",
      icon: FileXls,
      color: "text-green-600",
      bg: "bg-green-50 hover:bg-green-100 border-green-200",
    },
    {
      id: "CSV",
      label: "CSV",
      desc: "Texto plano separado por comas",
      icon: FileCsv,
      color: "text-blue-500",
      bg: "bg-blue-50 hover:bg-blue-100 border-blue-200",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex flex-col w-full max-w-sm gap-5 px-8 py-7 mx-4 bg-white shadow-2xl rounded-3xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} weight="bold" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 bg-purple-100 rounded-full">
            <DownloadSimple size={18} weight="bold" className="text-purple-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Descargar estadísticas</h2>
            <p className="text-xs text-gray-500">Elige el formato del archivo</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {FORMATOS.map(({ id, label, desc, icon: Icon, color, bg }) => (
            <button
              key={id}
              onClick={() => onSeleccionar(id)}
              className={`flex items-center gap-3 px-4 py-3 border-2 rounded-2xl transition-colors text-left ${bg}`}
            >
              <Icon size={28} weight="fill" className={`flex-shrink-0 ${color}`} />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-800">{label}</span>
                <span className="text-xs text-gray-500">{desc}</span>
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="py-2.5 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

// ── Modal de filtros ────────────────────────────────────────────────────────
function ModalFiltros({ onAplicar, onClose, inicial }) {
  const [municipio,   setMunicipio]   = useState(inicial.municipio   ?? "");
  const [fechaInicio, setFechaInicio] = useState(inicial.fechaInicio ?? "");
  const [fechaFin,    setFechaFin]    = useState(inicial.fechaFin    ?? "");
  const [estado,      setEstado]      = useState(inicial.estado      ?? "");
  const [error,       setError]       = useState("");

  const handleAplicar = () => {
    const tieneFechas = fechaInicio || fechaFin;
    if (!municipio && !tieneFechas && !estado) {
      setError("Selecciona al menos un filtro");
      return;
    }
    if (tieneFechas && !municipio) { setError("Selecciona un municipio para el rango de fechas"); return; }
    if (municipio && !fechaInicio) { setError("Selecciona una fecha de inicio"); return; }
    if (municipio && !fechaFin)    { setError("Selecciona una fecha de fin");    return; }
    if (fechaInicio && fechaFin && fechaInicio > fechaFin) { setError("La fecha de inicio no puede ser mayor a la fecha de fin"); return; }
    if (fechaFin && fechaFin > HOY) { setError("La fecha de fin no puede ser mayor a hoy"); return; }
    onAplicar({ municipio, fechaInicio, fechaFin, estado });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex flex-col w-full max-w-sm gap-5 px-8 py-7 mx-4 bg-white shadow-2xl rounded-3xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
          <X size={20} weight="bold" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 bg-purple-100 rounded-full">
            <FunnelSimple size={18} weight="bold" className="text-purple-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Filtrar estadísticas</h2>
            <p className="text-xs text-gray-500">Puedes filtrar solo por estado o combinarlo con municipio y fechas</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Municipio <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <select
              value={municipio}
              onChange={(e) => setMunicipio(e.target.value)}
              className="px-4 py-2.5 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 bg-white cursor-pointer"
            >
              <option value="">Selecciona un municipio</option>
              {MUNICIPIOS_MORELOS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">
                Fecha inicio <span className="text-gray-400 font-normal">(opc.)</span>
              </label>
              <input
                type="date"
                value={fechaInicio}
                max={HOY}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="px-3 py-2.5 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">
                Fecha fin <span className="text-gray-400 font-normal">(opc.)</span>
              </label>
              <input
                type="date"
                value={fechaFin}
                max={HOY}
                onChange={(e) => setFechaFin(e.target.value)}
                className="px-3 py-2.5 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-gray-700">
              Estado <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="px-4 py-2.5 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 bg-white cursor-pointer"
            >
              <option value="">Todos los estados</option>
              {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleAplicar}
            className="flex-1 py-2.5 text-sm font-semibold text-white bg-purple-600 rounded-2xl hover:bg-purple-700 transition-colors"
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Componente principal ────────────────────────────────────────────────────
function EstadoReportes({ reports = [], loading }) {
  const [generando,      setGenerando]      = useState(false);
  const [modalAbierto,   setModalAbierto]   = useState(false);
  const [modalFormato,   setModalFormato]   = useState(false);
  const [filtros,        setFiltros]        = useState(null); // null = sin filtro
  const [filtrados,      setFiltrados]      = useState([]);
  const [loadingFiltro,  setLoadingFiltro]  = useState(false);

  // Solo llama a la API cuando hay municipio + ambas fechas
  const usaApi = !!(filtros?.municipio && filtros?.fechaInicio && filtros?.fechaFin);

  useEffect(() => {
    if (!usaApi) return;
    let cancelado = false;
    setLoadingFiltro(true);
    exportablesApi
      .getReports(filtros.municipio, filtros.fechaInicio, filtros.fechaFin)
      .then((res) => {
        if (cancelado) return;
        const data = Array.isArray(res?.data) ? res.data : (res?.data?.content ?? []);
        setFiltrados(data);
      })
      .catch(() => { if (!cancelado) setFiltrados([]); })
      .finally(() => { if (!cancelado) setLoadingFiltro(false); });
    return () => { cancelado = true; };
  }, [filtros?.municipio, filtros?.fechaInicio, filtros?.fechaFin]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si hay municipio+fechas usa los datos de la API; si no, usa el prop (todos los municipios, todas las fechas)
  const fuenteBase = usaApi ? filtrados : reports;
  const fuente     = filtros?.estado ? fuenteBase.filter((r) => r.status === filtros.estado) : fuenteBase;
  const cargando   = usaApi ? loadingFiltro : loading;
  const data       = buildChartData(fuente);

  const handleAplicar = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    setModalAbierto(false);
  };

  const handleLimpiar = () => {
    setFiltros(null);
    setFiltrados([]);
  };

  const handleSeleccionarFormato = async (formato) => {
    setModalFormato(false);
    setGenerando(true);
    try {
      const f = filtros ?? {};
      if (formato === "PDF")  await generarEstadisticasPDF(data, fuente.length, f);
      if (formato === "XLSX") await generarEstadisticasXLSX(data, fuente.length, f);
      if (formato === "CSV")  generarEstadisticasCSV(data, fuente.length, f);
    } finally {
      setGenerando(false);
    }
  };

  return (
    <>
      <div className="flex flex-col h-full p-6 bg-white shadow-sm rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between flex-shrink-0 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-bold text-gray-900">Estado de reportes</h2>
            {filtros && (
              <>
                {filtros.municipio && (
                  <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-purple-700 bg-purple-100 rounded-full">
                    <FunnelSimple size={11} weight="bold" />
                    {filtros.municipio}
                  </span>
                )}
                {filtros.estado && (
                  <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-indigo-700 bg-indigo-100 rounded-full">
                    {STATUS_CONFIG[filtros.estado]?.label ?? filtros.estado}
                  </span>
                )}
                <button
                  onClick={handleLimpiar}
                  className="flex items-center gap-0.5 px-1.5 py-0.5 text-xs font-semibold text-gray-500 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                  title="Quitar filtros"
                >
                  <X size={11} weight="bold" />
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setModalFormato(true)}
              disabled={generando || cargando || data.length === 0}
              title="Descargar estadísticas"
              className="text-gray-400 transition-colors hover:text-[#A14DA0] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <DownloadSimple size={22} weight="bold" />
            </button>
            <button
              onClick={() => setModalAbierto(true)}
              title="Filtrar estadísticas"
              className="text-gray-400 transition-colors hover:text-gray-700"
            >
              <DotsThreeVertical size={22} weight="bold" />
            </button>
          </div>
        </div>

        {/* Gráfica */}
        <div className="flex-1 min-h-0">
          {cargando ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-sm text-gray-400">Cargando...</span>
            </div>
          ) : data.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-sm text-gray-400">Sin datos para el período seleccionado</span>
            </div>
          ) : (
            <Suspense fallback={<div className="flex items-center justify-center h-full text-sm text-gray-400">Cargando gráfica...</div>}>
              <EstadoReportesChart data={data} />
            </Suspense>
          )}
        </div>
      </div>

      {modalFormato && (
        <ModalFormato
          onSeleccionar={handleSeleccionarFormato}
          onClose={() => setModalFormato(false)}
        />
      )}

      {modalAbierto && (
        <ModalFiltros
          inicial={filtros ?? {}}
          onAplicar={handleAplicar}
          onClose={() => setModalAbierto(false)}
        />
      )}
    </>
  );
}

export default EstadoReportes;
