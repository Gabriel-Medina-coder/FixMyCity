import { useState, useEffect, useCallback } from "react";
import MainContainer from "../Components/MainContainer";
import Paginacion from "../Components/Paginacion";
import AsyncState from "../Components/AsyncState";
import { Warning, Eye, FunnelSimple, FilePdf, X, Trash } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useToast } from "../hooks/useToast";
import { reportesApi } from "../api/reportes";
import { exportablesApi } from "../api/exportables";
import { formatApiError } from "../utils/errorHelpers";
import { MUNICIPIOS_MORELOS } from "../constants/municipios";
import logoFMC from "../assets/fixMycityPositivo.png";

const POR_PAGINA = 20;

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

const FILTRO_OPCIONES = [
    { valor: "Todos",        label: "Todos" },
    { valor: "REGISTERED",   label: "Registrado" },
    { valor: "PENDING_VOTE", label: "En votación" },
    { valor: "ACCEPTED",     label: "Aceptado" },
    { valor: "ON_THE_WAY",   label: "En camino" },
    { valor: "IN_PROGRESS",  label: "En proceso" },
    { valor: "CLOSED",       label: "Cerrado" },
    { valor: "REJECTED",     label: "Rechazado" },
];

function parseCreatedAt(value) {
    if (!value) return 0;

    const normalized = String(value).replace(/(\.\d{3})\d+$/, "$1");
    const timestamp = new Date(normalized).getTime();
    return Number.isNaN(timestamp) ? 0 : timestamp;
}

function ordenarPorCreacionDesc(items = []) {
    return [...items].sort((a, b) => parseCreatedAt(b?.createdAt) - parseCreatedAt(a?.createdAt));
}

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

// ── CSV export ──────────────────────────────────────────────────────────────
function exportarCSV({ summary, squads, reports, municipio, fechaInicio, fechaFin }) {
    const fmtDate = (d) =>
        new Date(d + "T00:00:00").toLocaleDateString("es-MX", {
            day: "2-digit", month: "long", year: "numeric",
        });

    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const row  = (cols) => cols.map(cell).join(",");

    const totalReports  = summary?.totalReports  ?? summary?.total_reports  ?? 0;
    const totalResolved = summary?.totalResolved  ?? summary?.total_resolved ?? 0;
    const inProgress    = summary?.inProgress     ?? summary?.in_progress    ?? 0;
    const rejected      = summary?.rejected       ?? 0;

    const lines = [
        row(["Municipio", municipio]),
        row(["Período", `${fmtDate(fechaInicio)}  –  ${fmtDate(fechaFin)}`]),
        row(["Generado el", new Date().toLocaleDateString("es-MX")]),
        "",
        row(["ESTADÍSTICAS"]),
        row(["Total reportes", "Resueltos", "En proceso", "Rechazados"]),
        row([totalReports, totalResolved, inProgress, rejected]),
        "",
        row(["CUADRILLAS"]),
        row(["Cuadrilla", "Casos resueltos"]),
        ...(squads.length > 0
            ? squads.map((s) => row([s.squad ?? s.name ?? "-", s.resolvedCases ?? s.resolved_cases ?? 0]))
            : [row(["No hay registros", ""])]),
        "",
        row(["REPORTES"]),
        row(["#", "Título", "Estado", "Dirección", "Cuadrilla"]),
        ...(reports.length > 0
            ? reports.map((r, i) => row([i + 1, r.title ?? "-", STATUS_LABEL[r.status] ?? r.status ?? "-", r.address ?? "-", r.assignedSquad ?? r.assigned_squad ?? "Sin asignar"]))
            : [row(["", "No hay registros", "", "", ""])]),
    ];

    const csv  = lines.join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `reporte-${municipio.replace(/\s+/g, "-")}-${fechaInicio}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

// ── XLSX export ─────────────────────────────────────────────────────────────
async function exportarXLSX({ summary, squads, reports, municipio, fechaInicio, fechaFin }) {
    const { default: ExcelJS } = await import("exceljs");

    const fmtDate = (d) =>
        new Date(d + "T00:00:00").toLocaleDateString("es-MX", {
            day: "2-digit", month: "long", year: "numeric",
        });

    const totalReports  = summary?.totalReports  ?? summary?.total_reports  ?? 0;
    const totalResolved = summary?.totalResolved  ?? summary?.total_resolved ?? 0;
    const inProgress    = summary?.inProgress     ?? summary?.in_progress    ?? 0;
    const rejected      = summary?.rejected       ?? 0;

    const wb = new ExcelJS.Workbook();
    wb.creator = "FixMyCity";
    wb.created = new Date();

    const PURPLE_ARGB = "FFA14DA0";
    const DARK_ARGB   = "FF374151";
    const WHITE_ARGB  = "FFFFFFFF";
    const GRAY_BG     = "FFF9FAFB";
    const GRAY_LINE   = "FFE5E7EB";
    const GRAY_META   = "FFF3F4F6";

    const fechaGen = new Date().toLocaleDateString("es-MX", {
        day: "2-digit", month: "long", year: "numeric",
    });

    // ── helpers ───────────────────────────────────────────────────────────────
    const hdrBanner = (ws, text, cols) => {
        ws.mergeCells(`A1:${cols}1`);
        const c = ws.getCell("A1");
        c.value     = text;
        c.font      = { bold: true, size: 14, color: { argb: WHITE_ARGB } };
        c.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: PURPLE_ARGB } };
        c.alignment = { horizontal: "center", vertical: "middle" };
        ws.getRow(1).height = 36;
    };

    const addMeta = (ws, label, value, row, lastCol) => {
        ws.mergeCells(`A${row}:B${row}`);
        ws.mergeCells(`C${row}:${lastCol}${row}`);
        const lc = ws.getCell(`A${row}`);
        lc.value     = label;
        lc.font      = { bold: true, size: 9, color: { argb: "FF6B7280" } };
        lc.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: GRAY_META } };
        lc.alignment = { horizontal: "left", vertical: "middle", indent: 1 };
        const vc = ws.getCell(`C${row}`);
        vc.value     = value;
        vc.font      = { size: 9, color: { argb: "FF111827" } };
        vc.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: WHITE_ARGB } };
        vc.alignment = { horizontal: "left", vertical: "middle" };
        ws.getRow(row).height = 18;
    };

    const tableHeader = (ws, row, cols, heights = 24) => {
        cols.forEach(({ cell, label }) => {
            const c = ws.getCell(`${cell}${row}`);
            c.value     = label;
            c.font      = { bold: true, size: 10, color: { argb: WHITE_ARGB } };
            c.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: DARK_ARGB } };
            c.alignment = { horizontal: "center", vertical: "middle" };
            c.border    = { bottom: { style: "medium", color: { argb: PURPLE_ARGB } } };
        });
        ws.getRow(row).height = heights;
    };

    const dataCell = (ws, row, col, value, opts = {}) => {
        const c = ws.getCell(`${col}${row}`);
        c.value     = value;
        c.font      = { size: opts.size ?? 10, bold: opts.bold ?? false, color: { argb: opts.color ?? "FF111827" }, italic: opts.italic ?? false };
        c.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: opts.bg ?? WHITE_ARGB } };
        c.alignment = { horizontal: opts.align ?? "left", vertical: "middle", indent: opts.indent ?? 0, wrapText: opts.wrap ?? false };
        c.border    = { bottom: { style: "hair", color: { argb: GRAY_LINE } } };
        if (opts.numFmt) c.numFmt = opts.numFmt;
    };

    const footer = (ws, row, lastCol, text) => {
        ws.mergeCells(`A${row}:${lastCol}${row}`);
        const c = ws.getCell(`A${row}`);
        c.value     = text;
        c.font      = { italic: true, size: 8, color: { argb: "FF9CA3AF" } };
        c.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: GRAY_META } };
        c.alignment = { horizontal: "center", vertical: "middle" };
        ws.getRow(row).height = 16;
    };

    // ══════════════════════════════════════════════════════════════════════════
    // Hoja 1 — Estadísticas
    // ══════════════════════════════════════════════════════════════════════════
    const ws1 = wb.addWorksheet("Estadísticas", { views: [{ state: "frozen", ySplit: 1 }] });
    ws1.columns = [{ width: 5 }, { width: 22 }, { width: 18 }, { width: 15 }, { width: 15 }];

    hdrBanner(ws1, "FixMyCity — Reporte General", "E");

    addMeta(ws1, "Municipio",    municipio,                                    2, "E");
    addMeta(ws1, "Período",      `${fmtDate(fechaInicio)} – ${fmtDate(fechaFin)}`, 3, "E");
    addMeta(ws1, "Generado el",  fechaGen,                                     4, "E");

    // separador
    ws1.mergeCells("A5:E5"); ws1.getRow(5).height = 8;
    ws1.getCell("A5").fill = { type: "pattern", pattern: "solid", fgColor: { argb: GRAY_META } };

    // KPIs
    const kpis = [
        { label: "Total reportes",  value: totalReports,  argb: "FFA14DA0" },
        { label: "Resueltos",       value: totalResolved,  argb: "FF22C55E" },
        { label: "En proceso",      value: inProgress,     argb: "FFF97316" },
        { label: "Rechazados",      value: rejected,       argb: "FFEF4444" },
    ];
    // fila de valor (grande)
    kpis.forEach(({ value, argb }, i) => {
        const cols = ["B", "C", "D", "E"];
        const c = ws1.getCell(`${cols[i]}6`);
        c.value     = value;
        c.font      = { bold: true, size: 18, color: { argb: WHITE_ARGB } };
        c.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: argb } };
        c.alignment = { horizontal: "center", vertical: "middle" };
    });
    ws1.getRow(6).height = 34;
    // fila de etiqueta
    kpis.forEach(({ label, argb }, i) => {
        const cols = ["B", "C", "D", "E"];
        const c = ws1.getCell(`${cols[i]}7`);
        c.value     = label;
        c.font      = { bold: true, size: 8, color: { argb: WHITE_ARGB } };
        c.fill      = { type: "pattern", pattern: "solid", fgColor: { argb: argb } };
        c.alignment = { horizontal: "center", vertical: "middle" };
    });
    ws1.getRow(7).height = 18;

    footer(ws1, 9, "E", "Generado por FixMyCity");

    // ══════════════════════════════════════════════════════════════════════════
    // Hoja 2 — Cuadrillas
    // ══════════════════════════════════════════════════════════════════════════
    const ws2 = wb.addWorksheet("Cuadrillas", { views: [{ state: "frozen", ySplit: 1 }] });
    ws2.columns = [{ width: 5 }, { width: 36 }, { width: 18 }];

    hdrBanner(ws2, "Desempeño de Cuadrillas", "C");
    addMeta(ws2, "Municipio",   municipio,                                        2, "C");
    addMeta(ws2, "Período",     `${fmtDate(fechaInicio)} – ${fmtDate(fechaFin)}`, 3, "C");
    addMeta(ws2, "Generado el", fechaGen,                                         4, "C");

    ws2.mergeCells("A5:C5"); ws2.getRow(5).height = 8;
    ws2.getCell("A5").fill = { type: "pattern", pattern: "solid", fgColor: { argb: GRAY_META } };

    tableHeader(ws2, 6, [
        { cell: "A", label: "#"              },
        { cell: "B", label: "Cuadrilla"      },
        { cell: "C", label: "Casos resueltos" },
    ]);

    const squadsOrdered = [...squads].sort(
        (a, b) => (b.resolvedCases ?? b.resolved_cases ?? 0) - (a.resolvedCases ?? a.resolved_cases ?? 0),
    );

    if (squadsOrdered.length === 0) {
        ws2.mergeCells("A7:C7");
        const c = ws2.getCell("A7");
        c.value     = "No hay registros";
        c.font      = { italic: true, size: 10, color: { argb: "FF9CA3AF" } };
        c.alignment = { horizontal: "center", vertical: "middle" };
        ws2.getRow(7).height = 22;
    } else {
        squadsOrdered.forEach((s, idx) => {
            const r   = 7 + idx;
            const bg  = idx % 2 === 0 ? WHITE_ARGB : GRAY_BG;
            const res = s.resolvedCases ?? s.resolved_cases ?? 0;
            dataCell(ws2, r, "A", idx + 1,                   { align: "center", color: "FF9CA3AF", bg });
            dataCell(ws2, r, "B", s.squad ?? s.name ?? "-",  { indent: 1, bold: true, bg });
            dataCell(ws2, r, "C", res,                       { align: "center", bold: true,
                color: res > 0 ? "FF22C55E" : "FF9CA3AF", size: 11, bg });
            ws2.getRow(r).height = 22;
        });
        footer(ws2, 7 + squadsOrdered.length + 1, "C", "Generado por FixMyCity");
    }

    // ══════════════════════════════════════════════════════════════════════════
    // Hoja 3 — Reportes
    // ══════════════════════════════════════════════════════════════════════════
    const STATUS_COLOR = {
        REGISTERED:   "FF60A5FA",
        PENDING_VOTE: "FFA78BFA",
        ACCEPTED:     "FFEAB308",
        ON_THE_WAY:   "FF38BDF8",
        IN_PROGRESS:  "FFF97316",
        CLOSED:       "FF22C55E",
        REJECTED:     "FFEF4444",
    };

    const ws3 = wb.addWorksheet("Reportes", { views: [{ state: "frozen", ySplit: 1 }] });
    ws3.columns = [
        { width: 5  },   // A  #
        { width: 34 },   // B  Título
        { width: 16 },   // C  Estado
        { width: 30 },   // D  Dirección
        { width: 22 },   // E  Cuadrilla
    ];

    hdrBanner(ws3, "Listado de Reportes", "E");
    addMeta(ws3, "Municipio",   municipio,                                        2, "E");
    addMeta(ws3, "Período",     `${fmtDate(fechaInicio)} – ${fmtDate(fechaFin)}`, 3, "E");
    addMeta(ws3, "Generado el", fechaGen,                                         4, "E");

    ws3.mergeCells("A5:E5"); ws3.getRow(5).height = 8;
    ws3.getCell("A5").fill = { type: "pattern", pattern: "solid", fgColor: { argb: GRAY_META } };

    tableHeader(ws3, 6, [
        { cell: "A", label: "#"         },
        { cell: "B", label: "Título"    },
        { cell: "C", label: "Estado"    },
        { cell: "D", label: "Dirección" },
        { cell: "E", label: "Cuadrilla" },
    ]);

    if (reports.length === 0) {
        ws3.mergeCells("A7:E7");
        const c = ws3.getCell("A7");
        c.value     = "No hay registros para el período y filtros seleccionados";
        c.font      = { italic: true, size: 10, color: { argb: "FF9CA3AF" } };
        c.alignment = { horizontal: "center", vertical: "middle" };
        ws3.getRow(7).height = 22;
    } else {
        reports.forEach((rep, idx) => {
            const r      = 7 + idx;
            const bg     = idx % 2 === 0 ? WHITE_ARGB : GRAY_BG;
            const sColor = STATUS_COLOR[rep.status] ?? "FF6B7280";
            dataCell(ws3, r, "A", idx + 1,                                          { align: "center", color: "FF9CA3AF", bg });
            dataCell(ws3, r, "B", rep.title ?? "-",                                  { indent: 1, wrap: true, bg });
            dataCell(ws3, r, "C", STATUS_LABEL[rep.status] ?? rep.status ?? "-",    { align: "center", bold: true, color: sColor, bg });
            dataCell(ws3, r, "D", rep.address ?? "-",                                { indent: 1, color: "FF374151", bg, size: 9 });
            dataCell(ws3, r, "E", rep.assignedSquad ?? rep.assigned_squad ?? "Sin asignar", { indent: 1, color: "FF6B7280", bg, size: 9 });
            ws3.getRow(r).height = 22;
        });
        footer(ws3, 7 + reports.length + 1, "E", "Generado por FixMyCity");
    }

    // ── Descargar ──────────────────────────────────────────────────────────────
    const buffer = await wb.xlsx.writeBuffer();
    const blob   = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a   = document.createElement("a");
    a.href    = url;
    a.download = `reporte-${municipio.replace(/\s+/g, "-")}-${fechaInicio}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
}

// ── PDF export ───────────────────────────────────────────────────────────────
async function generarReporteGeneral({ summary, squadStats, reports, municipality, startDate, endDate }) {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
    ]);

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const PURPLE   = [161, 77, 160];
    const GRAY_900 = [ 17, 24,  39];
    const GRAY_600 = [ 75, 85,  99];
    const GRAY_200 = [229,231, 235];
    const WHITE    = [255,255, 255];

    const fmtDate = (d) =>
        new Date(d + "T00:00:00").toLocaleDateString("es-MX", {
            day: "2-digit", month: "long", year: "numeric",
        });

    // ── Header ─────────────────────────────────────────────────
    doc.setFillColor(...PURPLE);
    doc.rect(0, 0, W, 72, "F");

    try {
        const logoB64 = await urlToBase64(logoFMC);
        doc.addImage(logoB64, "PNG", 24, 11, 110, 50);
    } catch (err) {
        console.warn("No se pudo adjuntar el logo al PDF:", err);
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...WHITE);
    doc.text("Reporte General", W - 24, 38, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(municipality, W - 24, 56, { align: "right" });

    let y = 92;

    // ── Rango de fechas ─────────────────────────────────────────
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...GRAY_600);
    doc.text(`Período: ${fmtDate(startDate)}  –  ${fmtDate(endDate)}`, 30, y);

    const fechaGen = new Date().toLocaleDateString("es-MX", {
        day: "2-digit", month: "2-digit", year: "numeric",
    });
    doc.text(`Generado el ${fechaGen}`, W - 30, y, { align: "right" });

    y += 14;
    doc.setDrawColor(...GRAY_200);
    doc.setLineWidth(1);
    doc.line(30, y, W - 30, y);
    y += 20;

    // ── Estadísticas resumen ────────────────────────────────────
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...GRAY_900);
    doc.text("Estadísticas del período", 30, y);
    y += 16;

    const totalReports  = summary?.totalReports  ?? summary?.total_reports  ?? 0;
    const totalResolved = summary?.totalResolved  ?? summary?.total_resolved ?? 0;
    const inProgress    = summary?.inProgress     ?? summary?.in_progress    ?? 0;
    const rejected      = summary?.rejected       ?? 0;

    const stats = [
        { label: "Total",       value: totalReports,  color: [161, 77, 160] },
        { label: "Resueltos",   value: totalResolved, color: [ 34,197,  94] },
        { label: "En proceso",  value: inProgress,    color: [251,146,  60] },
        { label: "Rechazados",  value: rejected,      color: [239, 68,  68] },
    ];

    const boxW = (W - 60 - 12) / 4;
    stats.forEach(({ label, value, color }, i) => {
        const x = 30 + i * (boxW + 4);
        doc.setFillColor(...color);
        doc.roundedRect(x, y, boxW, 52, 6, 6, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(...WHITE);
        doc.text(String(value), x + boxW / 2, y + 28, { align: "center" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(label, x + boxW / 2, y + 44, { align: "center" });
    });

    y += 68;

    // ── Cuadrillas ──────────────────────────────────────────────
    const squads = Array.isArray(squadStats)
        ? squadStats
        : (squadStats?.content ?? []);

    if (squads.length > 0) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(...GRAY_900);
        doc.text("Desempeño de cuadrillas", 30, y);
        y += 8;

        autoTable(doc, {
            startY: y,
            margin: { left: 30, right: 30 },
            head: [["Cuadrilla", "Casos resueltos"]],
            body: squads.map((s) => [
                s.squad ?? s.name ?? "-",
                s.resolvedCases ?? s.resolved_cases ?? 0,
            ]),
            headStyles: {
                fillColor: PURPLE,
                textColor: WHITE,
                fontStyle: "bold",
                fontSize: 9,
            },
            bodyStyles: { fontSize: 9, textColor: GRAY_900 },
            alternateRowStyles: { fillColor: [249, 250, 251] },
            columnStyles: { 1: { halign: "center" } },
        });

        y = doc.lastAutoTable.finalY + 20;
    }

    // ── Lista de reportes ───────────────────────────────────────
    const reportList = Array.isArray(reports)
        ? reports
        : (reports?.content ?? []);

    const reportListOrdenado = ordenarPorCreacionDesc(reportList);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...GRAY_900);
    doc.text("Listado de reportes", 30, y);
    y += 8;

    if (reportListOrdenado.length === 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(...GRAY_600);
        doc.text("No hay registros para el período y filtros seleccionados.", 30, y + 12);
    } else {
        autoTable(doc, {
            startY: y,
            margin: { left: 30, right: 30 },
            head: [["#", "Título", "Estado", "Dirección", "Cuadrilla"]],
            body: reportListOrdenado.map((r, idx) => [
                idx + 1,
                r.title ?? "-",
                STATUS_LABEL[r.status] ?? r.status ?? "-",
                r.address ?? "-",
                r.assignedSquad ?? r.assigned_squad ?? "Sin asignar",
            ]),
            headStyles: {
                fillColor: PURPLE,
                textColor: WHITE,
                fontStyle: "bold",
                fontSize: 8,
            },
            bodyStyles: { fontSize: 8, textColor: GRAY_900 },
            alternateRowStyles: { fillColor: [249, 250, 251] },
            columnStyles: {
                0: { cellWidth: 24, halign: "center" },
                1: { cellWidth: "auto" },
                2: { cellWidth: 68, halign: "center" },
                3: { cellWidth: 120 },
                4: { cellWidth: 100 },
            },
        });
    }

    // ── Footer en todas las páginas ─────────────────────────────
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(156, 163, 175);
        doc.text(
            `Página ${p} de ${totalPages}`,
            W / 2,
            doc.internal.pageSize.getHeight() - 16,
            { align: "center" }
        );
    }

    doc.save(`reporte-general-${municipality.replace(/\s+/g, "-")}-${startDate}.pdf`);
}

// ── Modal ───────────────────────────────────────────────────────────────────
function ModalGenerarReporte({ onClose, municipioInicial }) {
    const [municipio,      setMunicipio]      = useState(municipioInicial ?? "");
    const [fechaInicio,    setFechaInicio]    = useState("");
    const [fechaFin,       setFechaFin]       = useState("");
    const [estado,         setEstado]         = useState("");
    const [formato,        setFormato]        = useState("PDF");
    const [generando,      setGenerando]      = useState(false);
    const [error,          setError]          = useState("");
    const [preview,        setPreview]        = useState(null);
    const [loadingPreview, setLoadingPreview] = useState(false);

    const _hoy = new Date();
    const hoy  = `${_hoy.getFullYear()}-${String(_hoy.getMonth() + 1).padStart(2, "0")}-${String(_hoy.getDate()).padStart(2, "0")}`;

    // 7.3 — Carga automática de estadísticas al llenar los 3 campos obligatorios
    useEffect(() => {
        if (!municipio || !fechaInicio || !fechaFin) { setPreview(null); return; }
        if (fechaInicio > fechaFin || fechaFin > hoy) { setPreview(null); return; }

        let cancelado = false;
        setLoadingPreview(true);
        setPreview(null);

        Promise.all([
            exportablesApi.getSummaryStats(municipio, fechaInicio, fechaFin),
            exportablesApi.getSquadStats(municipio, fechaInicio, fechaFin),
        ]).then(([summaryRes, squadsRes]) => {
            if (cancelado) return;
            const squads = Array.isArray(squadsRes?.data)
                ? squadsRes.data
                : (squadsRes?.data?.content ?? (Array.isArray(squadsRes) ? squadsRes : []));
            setPreview({ summary: summaryRes?.data ?? summaryRes, squads });
        }).catch(() => {
            if (!cancelado) setPreview(null);
        }).finally(() => {
            if (!cancelado) setLoadingPreview(false);
        });

        return () => { cancelado = true; };
    }, [municipio, fechaInicio, fechaFin]);

    const handleGenerar = async () => {
        if (!municipio)   { setError("Selecciona un municipio");                              return; }
        if (!fechaInicio) { setError("Selecciona una fecha de inicio");                       return; }
        if (!fechaFin)    { setError("Selecciona una fecha de fin");                          return; }
        if (fechaInicio > fechaFin) { setError("La fecha de inicio no puede ser mayor a la fecha de fin"); return; }
        if (fechaFin > hoy)         { setError("La fecha de fin no puede ser mayor a hoy");   return; }

        setError("");
        setGenerando(true);
        try {
            const [summaryRes, squadsRes, reportsRes] = await Promise.all([
                exportablesApi.getSummaryStats(municipio, fechaInicio, fechaFin),
                exportablesApi.getSquadStats(municipio, fechaInicio, fechaFin),
                exportablesApi.getReports(municipio, fechaInicio, fechaFin),
            ]);

            const summary    = summaryRes?.data ?? summaryRes;
            const squads     = Array.isArray(squadsRes?.data)
                ? squadsRes.data
                : (squadsRes?.data?.content ?? (Array.isArray(squadsRes) ? squadsRes : []));
            const allReports = Array.isArray(reportsRes?.data)
                ? reportsRes.data
                : (reportsRes?.data?.content ?? (Array.isArray(reportsRes) ? reportsRes : []));
            const filtrados  = estado ? allReports.filter((r) => r.status === estado) : allReports;
            const reports    = ordenarPorCreacionDesc(filtrados);

            if (formato === "PDF") {
                await generarReporteGeneral({ summary, squadStats: squads, reports, municipality: municipio, startDate: fechaInicio, endDate: fechaFin });
            } else if (formato === "CSV") {
                exportarCSV({ summary, squads, reports, municipio, fechaInicio, fechaFin });
            } else {
                await exportarXLSX({ summary, squads, reports, municipio, fechaInicio, fechaFin });
            }

            onClose();
        } catch (e) {
            setError(formatApiError(e, { action: "generar el reporte" }));
        } finally {
            setGenerando(false);
        }
    };

    const previewTotalReports  = preview?.summary?.totalReports  ?? preview?.summary?.total_reports  ?? 0;
    const previewTotalResolved = preview?.summary?.totalResolved  ?? preview?.summary?.total_resolved ?? 0;
    const previewInProgress    = preview?.summary?.inProgress     ?? preview?.summary?.in_progress    ?? 0;
    const previewRejected      = preview?.summary?.rejected       ?? 0;

    const labelFormato = { PDF: "Descargar PDF", CSV: "Descargar CSV", XLSX: "Descargar XLSX" };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative flex flex-col w-full max-w-md gap-5 px-8 py-7 mx-4 bg-white shadow-2xl rounded-3xl max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
                    <X size={20} weight="bold" />
                </button>

                {/* Encabezado */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-full">
                        <FilePdf size={22} weight="fill" className="text-purple-600" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">Generar reporte</h2>
                        <p className="text-xs text-gray-500">Estadísticas · cuadrillas · listado de reportes</p>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    {/* Municipio */}
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-semibold text-gray-700">Municipio <span className="text-red-400">*</span></label>
                        <select
                            value={municipio}
                            onChange={(e) => setMunicipio(e.target.value)}
                            className="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 bg-white cursor-pointer"
                        >
                            <option value="">Selecciona un municipio</option>
                            {MUNICIPIOS_MORELOS.map((m) => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>

                    {/* Fechas */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-semibold text-gray-700">Fecha inicio <span className="text-red-400">*</span></label>
                            <input type="date" value={fechaInicio} max={hoy} onChange={(e) => setFechaInicio(e.target.value)}
                                className="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-semibold text-gray-700">Fecha fin <span className="text-red-400">*</span></label>
                            <input type="date" value={fechaFin} max={hoy} onChange={(e) => setFechaFin(e.target.value)}
                                className="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400" />
                        </div>
                    </div>

                    {/* 7.3 — Vista previa de estadísticas */}
                    {(loadingPreview || preview) && (
                        <div className="flex flex-col gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Estadísticas del período</p>
                            {loadingPreview ? (
                                <div className="grid grid-cols-4 gap-2 animate-pulse">
                                    {[...Array(4)].map((_, i) => (
                                        <div key={i} className="h-14 bg-gray-200 rounded-lg" />
                                    ))}
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-4 gap-2">
                                        {[
                                            { label: "Total",      value: previewTotalReports,  cls: "bg-purple-100 text-purple-700" },
                                            { label: "Resueltos",  value: previewTotalResolved, cls: "bg-green-100 text-green-700"   },
                                            { label: "En proceso", value: previewInProgress,    cls: "bg-orange-100 text-orange-700" },
                                            { label: "Rechazados", value: previewRejected,      cls: "bg-red-100 text-red-700"       },
                                        ].map(({ label, value, cls }) => (
                                            <div key={label} className={`${cls} rounded-lg p-2 text-center`}>
                                                <p className="text-xl font-bold leading-tight">{value}</p>
                                                <p className="text-xs mt-0.5">{label}</p>
                                            </div>
                                        ))}
                                    </div>
                                    {previewTotalReports === 0 && (
                                        <p className="text-xs text-center text-gray-400">No hay datos disponibles para el período seleccionado</p>
                                    )}
                                    {preview.squads.length > 0 && (
                                        <div className="flex flex-col gap-1">
                                            <p className="text-xs font-semibold text-gray-500">Cuadrillas por casos resueltos</p>
                                            <div className="flex flex-col gap-0.5 max-h-28 overflow-y-auto pr-1">
                                                {preview.squads.map((s, i) => (
                                                    <div key={i} className="flex justify-between text-xs text-gray-700 py-0.5 border-b border-gray-100 last:border-0">
                                                        <span>{i + 1}. {s.squad ?? s.name ?? "-"}</span>
                                                        <span className="font-semibold">{s.resolvedCases ?? s.resolved_cases ?? 0} resueltos</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {/* Estado (opcional) — 7.2 */}
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-semibold text-gray-700">
                            Estado de denuncia <span className="text-gray-400 font-normal">(opcional)</span>
                        </label>
                        <select
                            value={estado}
                            onChange={(e) => setEstado(e.target.value)}
                            className="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 bg-white cursor-pointer"
                        >
                            <option value="">Todos los estados</option>
                            {Object.entries(STATUS_LABEL).map(([key, label]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Formato — 7.1 */}
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-semibold text-gray-700">Formato <span className="text-red-400">*</span></label>
                        <div className="flex gap-2">
                            {["PDF", "XLSX", "CSV"].map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setFormato(f)}
                                    className={`flex-1 py-2.5 text-sm font-semibold rounded-xl border-2 transition-colors
                                        ${formato === f
                                            ? "border-purple-500 bg-purple-50 text-purple-700"
                                            : "border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700"}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && <p className="text-xs font-medium text-red-500">{error}</p>}
                </div>

                <div className="flex gap-3">
                    <button onClick={onClose} disabled={generando}
                        className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50 disabled:opacity-50">
                        Cancelar
                    </button>
                    <button onClick={handleGenerar} disabled={generando}
                        className="flex-1 py-3 text-sm font-semibold text-white bg-purple-600 rounded-2xl hover:bg-purple-700 disabled:opacity-60 transition-colors">
                        {generando ? "Generando..." : labelFormato[formato]}
                    </button>
                </div>
            </div>
        </div>
    );
}

function ReportRowSkeleton() {
    return (
        <tr className="border-b border-gray-100 animate-pulse">
            <td className="px-6 py-4"><div className="w-10 h-4 bg-gray-200 rounded" /></td>
            <td className="px-6 py-4"><div className="w-3/4 h-4 bg-gray-200 rounded" /></td>
            <td className="px-6 py-4 text-center"><div className="w-24 h-6 mx-auto bg-gray-200 rounded-full" /></td>
            <td className="px-6 py-4 text-center"><div className="w-8 h-8 mx-auto bg-gray-200 rounded-lg" /></td>
        </tr>
    );
}

// ── Página principal ────────────────────────────────────────────────────────
function Reportes() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { success, error: showError } = useToast();
    const [reportes, setReportes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [buscar, setBuscar] = useState("");
    const [filtro, setFiltro] = useState("Todos");
    const [mostrarFiltro, setMostrarFiltro] = useState(false);
    const [pagina, setPagina] = useState(1);
    const [modalReporte, setModalReporte] = useState(false);
    const [modalEliminar, setModalEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);
    const [totalPaginas, setTotalPaginas] = useState(0);
    const [totalElementos, setTotalElementos] = useState(0);

    const loadReportes = useCallback(async () => {
        setLoading(true);
        setLoadError("");
        try {
            const res = await reportesApi.getAll({
                page: Math.max(pagina - 1, 0),
                size: POR_PAGINA,
                sort: "createdAt,desc",
            });
            const d = res?.data;
            if (Array.isArray(d)) {
                setReportes(d);
                setTotalElementos(d.length);
                setTotalPaginas(Math.ceil(d.length / POR_PAGINA));
                return;
            }

            const content = Array.isArray(d?.content) ? d.content : [];
            setReportes(ordenarPorCreacionDesc(content));
            setTotalElementos(d?.totalElements ?? content.length);
            setTotalPaginas(d?.totalPages ?? Math.ceil(content.length / POR_PAGINA));
        } catch (err) {
            const message = formatApiError(err, { action: "cargar los reportes" });
            setLoadError(message);
            showError(message);
        } finally {
            setLoading(false);
        }
    }, [pagina, showError]);

    const handleEliminar = async () => {
        if (!modalEliminar) return;
        setEliminando(true);
        try {
            await reportesApi.deleteReport(modalEliminar.id);
            success("Reporte eliminado correctamente");
            setModalEliminar(null);
            await loadReportes();
        } catch (err) {
            const msg = formatApiError(err, { action: "eliminar el reporte" });
            setModalEliminar(null);
            showError(msg);
        } finally {
            setEliminando(false);
        }
    };

    const limpiarFiltros = () => {
        setBuscar("");
        setFiltro("Todos");
        setMostrarFiltro(false);
        setPagina(1);
    };

    const handleBuscarChange = (value) => {
        setBuscar(value);
        setPagina(1);
    };

    const handleFiltroChange = (value) => {
        setFiltro(value);
        setMostrarFiltro(false);
        setPagina(1);
    };

    useEffect(() => {
        loadReportes();
    }, [loadReportes]);

    useEffect(() => {
        if (totalPaginas > 0 && pagina > totalPaginas) {
            setPagina(totalPaginas);
        }
    }, [pagina, totalPaginas]);

    const reportesFiltrados = reportes.filter((r) => {
        const coincideBusqueda =
            r.title.toLowerCase().includes(buscar.toLowerCase()) ||
            String(r.id).includes(buscar);
        const coincideEstado = filtro === "Todos" || r.status === filtro;
        return coincideBusqueda && coincideEstado;
    });

    const reportesPagina = reportes;
    const hayFiltrosActivos = buscar.trim() !== "" || filtro !== "Todos";

    return (
        <>
            <MainContainer searchValue={buscar} onSearch={handleBuscarChange}>
                <div className="flex flex-col h-full min-h-0 gap-6 overflow-hidden">

                    {/* Título + acciones */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Warning size={28} weight="fill" className="text-gray-900" />
                            <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setModalReporte(true)}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-600 transition-colors bg-purple-50 border border-purple-200 rounded-xl hover:bg-purple-100"
                            >
                                <FilePdf size={16} weight="fill" />
                                Generar reporte
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setMostrarFiltro(!mostrarFiltro)}
                                    className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-gray-700 transition-colors bg-white border border-gray-300 shadow-sm rounded-xl hover:bg-gray-50"
                                >
                                    <FunnelSimple size={16} weight="bold" />
                                    {filtro === "Todos" ? "Filtrar" : STATUS_LABEL[filtro]}
                                </button>

                                {mostrarFiltro && (
                                    <div className="absolute right-0 z-20 mt-2 overflow-hidden bg-white border border-gray-200 shadow-lg w-44 rounded-xl">
                                        {FILTRO_OPCIONES.map(({ valor, label }) => (
                                            <button
                                                key={valor}
                                                onClick={() => handleFiltroChange(valor)}
                                                className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-gray-50
                          ${filtro === valor ? "font-semibold text-purple-600 bg-purple-50" : "text-gray-700"}`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tarjeta de tabla */}
                    <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-white shadow-sm rounded-2xl">

                        {/* Un solo contenedor con scroll — encabezado sticky */}
                        <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
                            <table className="w-full min-w-[720px] text-sm">

                                <thead className="sticky top-0 z-10 bg-white border-b-2 border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-base font-bold text-left text-gray-800">#</th>
                                    <th className="px-6 py-4 text-base font-bold text-left text-gray-800">Reporte</th>
                                    <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Estado</th>
                                    <th className="px-6 py-4 text-base font-bold text-center text-gray-800">Acciones</th>
                                </tr>
                                </thead>

                                <tbody>
                                {loading ? (
                                    <>
                                        <ReportRowSkeleton />
                                        <ReportRowSkeleton />
                                        <ReportRowSkeleton />
                                        <ReportRowSkeleton />
                                    </>
                                ) : loadError ? (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-6">
                                            <AsyncState
                                                icon={Warning}
                                                title="No pudimos cargar los reportes"
                                                description={loadError}
                                                onAction={loadReportes}
                                                actionLabel="Reintentar carga"
                                            />
                                        </td>
                                    </tr>
                                ) : reportesPagina.length > 0 ? (
                                    reportesPagina.map((r, i) => (
                                        <tr
                                            key={r.id}
                                            onClick={() => navigate(`/reportes/${r.id}`)}
                                            className="transition-colors border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                                        >
                                            <td className="w-20 px-6 py-3 text-gray-500">{(pagina - 1) * POR_PAGINA + i + 1}</td>
                                            <td className="px-6 py-3 text-gray-800">
                                                <div className="max-w-[36rem] truncate" title={r.title}>{r.title}</div>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                          <span className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[r.status] ?? "bg-gray-200 text-gray-700"}`}>
                            {STATUS_LABEL[r.status] ?? r.status}
                          </span>
                                            </td>
                                            <td className="px-6 py-3 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); navigate(`/reportes/${r.id}`); }}
                                                        className="text-gray-700 transition-colors hover:text-purple-600"
                                                        title="Ver detalle"
                                                    >
                                                        <Eye size={22} weight="fill" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setModalEliminar(r); }}
                                                        className={`text-gray-400 transition-colors hover:text-red-500 ${r.status !== "REGISTERED" ? "invisible" : ""}`}
                                                        title="Eliminar reporte"
                                                        tabIndex={r.status !== "REGISTERED" ? -1 : 0}
                                                    >
                                                        <Trash size={22} weight="fill" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-10">
                                            <AsyncState
                                                icon={Warning}
                                                title={hayFiltrosActivos ? "No hay coincidencias" : "Aún no hay reportes"}
                                                description={
                                                    hayFiltrosActivos
                                                        ? "No encontramos reportes que coincidan con la búsqueda o el filtro seleccionado."
                                                        : "Cuando se generen reportes, aparecerán en esta lista."
                                                }
                                                onAction={hayFiltrosActivos ? limpiarFiltros : undefined}
                                                actionLabel="Limpiar filtros"
                                            />
                                        </td>
                                    </tr>
                                )}
                                </tbody>

                            </table>
                        </div>

                        {/* Footer paginación */}
                        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 shrink-0">
              <span className="text-xs text-gray-400">
                {hayFiltrosActivos
                    ? `${reportesFiltrados.length} reporte${reportesFiltrados.length !== 1 ? "s" : ""} encontrado${reportesFiltrados.length !== 1 ? "s" : ""} en esta página`
                    : `${totalElementos} reporte${totalElementos !== 1 ? "s" : ""} en total`}
              </span>
                            <Paginacion pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} />
                        </div>

                    </div>
                </div>
            </MainContainer>

            {modalReporte && (
                <ModalGenerarReporte
                    onClose={() => setModalReporte(false)}
                    municipioInicial={user?.municipality ?? ""}
                />
            )}

            {modalEliminar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalEliminar(null)} />
                    <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
                        <button onClick={() => setModalEliminar(null)} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
                            <X size={20} weight="bold" />
                        </button>
                        <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
                            <Warning size={32} weight="fill" className="text-red-500" />
                        </div>
                        <div className="flex flex-col items-center gap-2 text-center">
                            <h2 className="text-lg font-bold text-gray-900">¿Eliminar reporte?</h2>
                            <p className="text-sm text-gray-600">Esta acción no se puede deshacer.</p>
                            <p className="text-base font-bold text-purple-600">[{modalEliminar.title}]</p>
                        </div>
                        <div className="flex w-full gap-3">
                            <button
                                onClick={() => setModalEliminar(null)}
                                disabled={eliminando}
                                className="flex-1 py-3 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-2xl hover:bg-gray-50 disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleEliminar}
                                disabled={eliminando}
                                className="flex-1 py-3 text-sm font-semibold text-white bg-red-500 shadow-md rounded-2xl hover:bg-red-600 disabled:opacity-50"
                            >
                                {eliminando ? "..." : "Eliminar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Reportes;