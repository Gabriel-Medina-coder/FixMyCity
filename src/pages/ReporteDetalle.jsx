import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainContainer from "../Components/MainContainer";
import {
  ArrowLeft,
  MapPin,
  Buildings,
  UsersThree,
  CalendarBlank,
  Clock,
  MonitorPlay,
  PlusCircle,
  FilePdf,
  Trash,
  X,
  Warning,
} from "@phosphor-icons/react";
import { reportesApi } from "../api/reportes";
import { api } from "../api/client";
import { useToast } from "../hooks/useToast";
import { formatApiError } from "../utils/errorHelpers";
import AsyncState from "../Components/AsyncState";
import logoFMC from "../assets/fixMycityPositivo.png";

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

const CheckerPlaceholder = () => (
  <div
    className="w-full h-full rounded-xl"
    style={{
      backgroundImage:
        "repeating-conic-gradient(#d1d5db 0% 25%, #f3f4f6 0% 50%)",
      backgroundSize: "20px 20px",
    }}
  />
);

function formatFecha(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatHora(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }) + " hrs";
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-200 rounded-lg" />
          <div className="w-64 h-6 bg-gray-200 rounded" />
        </div>
        <div className="w-36 h-10 bg-gray-200 rounded-xl" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-200 rounded-xl aspect-square" />
        <div className="bg-gray-200 rounded-xl aspect-square" />
        <div className="bg-gray-200 rounded-xl aspect-square" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="w-24 h-3 bg-gray-200 rounded" />
            <div className="w-full h-4 bg-gray-100 rounded" />
          </div>
          <div className="space-y-2">
            <div className="w-24 h-3 bg-gray-200 rounded" />
            <div className="w-full h-4 bg-gray-100 rounded" />
          </div>
          <div className="space-y-2">
            <div className="w-24 h-3 bg-gray-200 rounded" />
            <div className="w-full h-10 bg-gray-100 rounded-xl" />
          </div>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="w-16 h-3 bg-gray-200 rounded" />
              <div className="w-full h-4 bg-gray-100 rounded" />
            </div>
            <div className="space-y-2">
              <div className="w-16 h-3 bg-gray-200 rounded" />
              <div className="w-full h-4 bg-gray-100 rounded" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="w-24 h-3 bg-gray-200 rounded" />
            <div className="w-full h-16 bg-gray-100 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

const STATUS_COLOR_RGB = {
  REGISTERED:   [96,  165, 250],
  PENDING_VOTE: [192, 132, 252],
  ACCEPTED:     [250, 204,  21],
  ON_THE_WAY:   [ 56, 189, 248],
  IN_PROGRESS:  [251, 146,  60],
  CLOSED:       [ 34, 197,  94],
  REJECTED:     [239,  68,  68],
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

async function generarPDF(reporte) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const PH = doc.internal.pageSize.getHeight();
  const PURPLE    = [161,  77, 160];
  const GRAY_900  = [ 17,  24,  39];
  const GRAY_700  = [ 55,  65,  81];
  const GRAY_400  = [156, 163, 175];
  const GRAY_200  = [229, 231, 235];

  // ── Header ──────────────────────────────────────────────
  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, W, 72, "F");

  try {
    const logoB64 = await urlToBase64(logoFMC);
    doc.addImage(logoB64, "PNG", 24, 11, 110, 50);
  } catch (err) {
    console.warn("No se pudo adjuntar el logo al PDF:", err);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text("Reporte de Incidencia", W - 24, 45, { align: "right" });

  let y = 100;

  // ── Título + badge ───────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...GRAY_900);
  const titleLines = doc.splitTextToSize(reporte.title ?? "Sin título", W - 160);
  doc.text(titleLines, 30, y);

  const statusColor = STATUS_COLOR_RGB[reporte.status] ?? GRAY_400;
  const statusLabel = STATUS_LABEL[reporte.status] ?? reporte.status;
  const badgeW = 90;
  doc.setFillColor(...statusColor);
  doc.roundedRect(W - 30 - badgeW, y - 14, badgeW, 22, 8, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(statusLabel, W - 30 - badgeW / 2, y, { align: "center" });

  y += titleLines.length * 18 + 10;

  // ── Línea divisoria ──────────────────────────────────────
  doc.setDrawColor(...GRAY_200);
  doc.setLineWidth(1);
  doc.line(30, y, W - 30, y);
  y += 22;

  // ── Campos de datos ──────────────────────────────────────
  const campos = [
    { label: "ID",         value: String(reporte.id ?? "-") },
    { label: "Dirección",  value: reporte.address ?? "-" },
    { label: "Municipio",  value: reporte.municipality ?? "-" },
    { label: "Cuadrilla",  value: reporte.assignedSquad?.name ?? "Sin asignar" },
    { label: "Fecha",      value: formatFecha(reporte.createdAt) },
    { label: "Hora",       value: formatHora(reporte.createdAt) },
  ];

  for (const campo of campos) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...GRAY_700);
    doc.text(campo.label.toUpperCase(), 30, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...GRAY_900);
    const valLines = doc.splitTextToSize(campo.value, W - 175);
    doc.text(valLines, 150, y);

    doc.setDrawColor(...GRAY_200);
    doc.line(30, y + 8, W - 30, y + 8);
    y += Math.max(valLines.length * 14, 14) + 14;
  }

  y += 8;

  // ── Descripción ──────────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...GRAY_700);
  doc.text("Descripción", 30, y);
  y += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...GRAY_900);
  const descLines = doc.splitTextToSize(reporte.description ?? "Sin descripción", W - 60);
  doc.text(descLines, 30, y);
  y += descLines.length * 13 + 24;

  // ── Fotos ────────────────────────────────────────────────
  const fotos = (reporte.photos ?? []).filter((f) => f?.filePath);
  if (fotos.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...GRAY_700);
    doc.text("Fotos", 30, y);
    y += 16;

    const cantidad = Math.min(fotos.length, 3);
    const gap = 10;
    const imgW = (W - 60 - gap * (cantidad - 1)) / cantidad;
    const imgH = imgW * 0.75;

    if (y + imgH > PH - 40) {
      doc.addPage();
      y = 40;
    }

    const results = await Promise.allSettled(
      fotos.slice(0, 3).map((f) => urlToBase64(f.filePath))
    );

    let x = 30;
    for (const result of results) {
      if (result.status === "fulfilled") {
        doc.addImage(result.value, "JPEG", x, y, imgW, imgH);
      } else {
        doc.setFillColor(...GRAY_200);
        doc.roundedRect(x, y, imgW, imgH, 6, 6, "F");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...GRAY_400);
        doc.text("Sin imagen", x + imgW / 2, y + imgH / 2, { align: "center" });
      }
      x += imgW + gap;
    }
    y += imgH + 16;
  }

  // ── Footer ───────────────────────────────────────────────
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAY_400);
  const fechaGen = new Date().toLocaleDateString("es-MX", {
    day: "2-digit", month: "2-digit", year: "numeric",
  });
  doc.text(`Generado el ${fechaGen}`, 30, PH - 20);
  doc.text("FixMyCity", W - 30, PH - 20, { align: "right" });

  doc.save(`reporte-${reporte.id}.pdf`);
}

function ReporteDetalle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { success, error: showError } = useToast();

  const [reporte, setReporte] = useState(null);
  const [squads, setSquads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [asignando, setAsignando] = useState(false);
  const [generandoPDF, setGenerandoPDF] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [modalCuadrilla, setModalCuadrilla] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadDetalle = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    setActionError("");
    try {
      const reporteRes = await reportesApi.getById(id);
      setReporte(reporteRes?.data);

      try {
        const squadsRes = await api.get("/squads");
        const sd = squadsRes?.data;
        const all = Array.isArray(sd) ? sd : (sd?.content ?? []);
        setSquads(all.filter((s) => s.status === "ACTIVE"));
      } catch (err) {
        // Si falla esta carga secundaria, se permite seguir con el detalle del reporte.
        setSquads([]);
        console.warn("No se pudieron cargar las cuadrillas:", err);
      }
    } catch (err) {
      const msg = formatApiError(err, { action: "cargar el detalle del reporte" });
      setLoadError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  }, [id, showError]);

  useEffect(() => {
    loadDetalle();
  }, [loadDetalle]);

  const handleEliminar = async () => {
    setEliminando(true);
    try {
      await reportesApi.deleteReport(id);
      success("Reporte eliminado correctamente");
      navigate("/reportes");
    } catch (e) {
      const msg = formatApiError(e, { action: "eliminar el reporte" });
      setModalEliminar(false);
      setActionError(msg);
      showError(msg);
    } finally {
      setEliminando(false);
    }
  };

  const handleAsignarCuadrilla = async (squad) => {
    setAsignando(true);
    setModalCuadrilla(false);
    try {
      await reportesApi.assign(Number(id), squad.id);
      const res = await reportesApi.getById(id);
      setReporte(res?.data);
      success("Reporte asignado a la cuadrilla");
    } catch (e) {
      const msg = formatApiError(e, { action: "asignar la cuadrilla al reporte" });
      setActionError(msg);
      showError(msg);
    } finally {
      setAsignando(false);
    }
  };

  if (loading) {
    return (
      <MainContainer>
        <DetailSkeleton />
      </MainContainer>
    );
  }

  if (loadError || !reporte) {
    return (
      <MainContainer>
        <div className="flex items-center justify-center min-h-[60vh]">
          <AsyncState
            icon={FilePdf}
            title="No pudimos cargar el reporte"
            description={loadError || "El reporte solicitado no está disponible o fue eliminado."}
            onAction={loadDetalle}
            actionLabel="Reintentar carga"
          >
            <button onClick={() => navigate("/reportes")} className="text-sm font-semibold text-purple-600 hover:underline">
              Volver a reportes
            </button>
          </AsyncState>
        </div>
      </MainContainer>
    );
  }

  const puedeAsignar =
    reporte.status === "REGISTERED" ||
    reporte.status === "PENDING_VOTE" ||
    reporte.status === "REJECTED";
  const asignarDeshabilitado = asignando || reporte.status === "PENDING_VOTE";
  const esCerrado = reporte.status === "CLOSED";

  const fotosApertura = (reporte.photos ?? []).filter((f) => f?.type === "OPENING");
  const fotasCierre = reporte.closingPhotos ?? (reporte.photos ?? []).filter((f) => f?.type === "CLOSING");
  const fotosAperturaParaMostrar = [...fotosApertura, null, null, null].slice(0, 3);
  const fotasCierreParaMostrar = [...fotasCierre, null, null, null].slice(0, 3);

  return (
    <MainContainer>
      <div className="flex flex-col gap-6">
        {/* Cabecera */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/reportes")}
              className="text-gray-700 transition-colors hover:text-gray-900"
            >
              <ArrowLeft size={26} weight="bold" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">{reporte.title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={async () => {
                setGenerandoPDF(true);
                try {
                  await generarPDF(reporte);
                } catch (err) {
                  showError(formatApiError(err, { action: "generar el PDF del reporte" }));
                } finally {
                  setGenerandoPDF(false);
                }
              }}
              disabled={generandoPDF}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-colors rounded-xl bg-[#A14DA0] hover:bg-[#7E1F86] disabled:opacity-60"
            >
              <FilePdf size={18} weight="fill" />
              {generandoPDF ? "Generando..." : "Descargar PDF"}
            </button>

            {reporte.status === "REGISTERED" && (
              <button
                onClick={() => setModalEliminar(true)}
                disabled={eliminando}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-red-100 text-red-500 hover:bg-red-200 transition-colors disabled:opacity-40"
                title="Eliminar reporte"
              >
                <Trash size={18} weight="fill" />
              </button>
            )}

            <span
              className={`px-5 py-2 rounded-full text-sm font-bold ${
                STATUS_BADGE[reporte.status] ?? "bg-gray-200 text-gray-700"
              }`}
            >
              {asignando ? "Asignando..." : STATUS_LABEL[reporte.status] ?? reporte.status}
            </span>
          </div>
        </div>

        {/* Fotos de apertura */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Evidencia</p>
          <div className="grid grid-cols-3 gap-4">
            {fotosAperturaParaMostrar.slice(0, 3).map((foto, i) => (
              <div
                key={i}
                className="overflow-hidden bg-gray-100 border border-gray-200 aspect-square rounded-xl"
              >
                {foto?.filePath ? (
                  <img
                    src={foto.filePath}
                    alt={`Evidencia ${i + 1}`}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <CheckerPlaceholder />
                )}
              </div>
            ))}
          </div>
        </div>

        {actionError && (
          <div className="px-4 py-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl">
            {actionError}
          </div>
        )}

        {/* Datos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <MapPin size={16} weight="fill" /> Dirección
              </div>
              <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                {reporte.address ?? "-"}
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Buildings size={16} weight="fill" /> Municipio
              </div>
              <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                {reporte.municipality ?? "-"}
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <UsersThree size={16} weight="fill" /> Cuadrilla
              </div>

              {puedeAsignar ? (
                <button
                  onClick={() => setModalCuadrilla(true)}
                  disabled={asignarDeshabilitado}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 transition-colors bg-gray-100 hover:bg-gray-200 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center justify-center flex-shrink-0 w-6 h-6 bg-gray-800 rounded-full">
                    <PlusCircle size={16} weight="fill" className="text-white" />
                  </div>
                  Asignar cuadrilla
                </button>
              ) : (
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {reporte.assignedSquad?.name ?? "Sin cuadrilla asignada"}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <CalendarBlank size={16} weight="fill" /> Fecha
                </div>
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {formatFecha(reporte.createdAt)}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Clock size={16} weight="fill" /> Hora
                </div>
                <p className="pb-2 text-sm text-gray-800 border-b border-gray-300">
                  {formatHora(reporte.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-gray-700">
                <MonitorPlay size={20} weight="fill" /> Descripción
              </div>
              <p className="text-sm leading-relaxed text-gray-700">
                {reporte.description ?? "Sin descripción"}
              </p>
            </div>
          </div>
        </div>

        {/* Sección de cierre */}
        {esCerrado && (
          <>
            <hr className="border-gray-200" />
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Cerrado</h2>
                <p className="text-sm text-gray-500">Evidencias de cierre</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {fotasCierreParaMostrar.slice(0, 3).map((foto, i) => (
                  <div
                    key={i}
                    className="overflow-hidden bg-gray-100 border border-gray-200 aspect-square rounded-xl"
                  >
                    {foto?.filePath ? (
                      <img
                        src={foto.filePath}
                        alt={`Cierre ${i + 1}`}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <CheckerPlaceholder />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-base font-bold text-gray-700">Observaciones</h3>
                <p className="text-sm leading-relaxed text-gray-700">
                  {reporte.closure?.comments ?? "Sin observaciones"}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal eliminar reporte */}
      {modalEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalEliminar(false)} />
          <div className="relative flex flex-col items-center w-full max-w-sm gap-6 px-10 py-8 mx-4 bg-white shadow-2xl rounded-3xl">
            <button onClick={() => setModalEliminar(false)} className="absolute text-gray-400 transition-colors top-4 right-4 hover:text-gray-600">
              <X size={20} weight="bold" />
            </button>
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
              <Warning size={32} weight="fill" className="text-red-500" />
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <h2 className="text-lg font-bold text-gray-900">¿Eliminar reporte?</h2>
              <p className="text-sm text-gray-600">Esta acción no se puede deshacer.</p>
              <p className="text-base font-bold text-purple-600">[{reporte.title}]</p>
            </div>
            <div className="flex w-full gap-3">
              <button
                onClick={() => setModalEliminar(false)}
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

      {/* Modal asignar cuadrilla */}
      {modalCuadrilla && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setModalCuadrilla(false)}
          />
          <div className="relative flex flex-col w-full max-w-sm gap-4 px-8 py-6 mx-4 bg-white shadow-2xl rounded-3xl">
            <h2 className="text-lg font-bold text-gray-900">Asignar cuadrilla</h2>
            {squads.length === 0 ? (
              <AsyncState
                icon={UsersThree}
                title="No hay cuadrillas activas"
                description="No existen cuadrillas disponibles para asignar en este momento."
              />
            ) : (
              <div className="flex flex-col gap-2 overflow-y-auto max-h-72">
                {squads.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleAsignarCuadrilla(s)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-left text-gray-800 transition-colors rounded-xl hover:bg-purple-50"
                  >
                    <UsersThree size={20} weight="fill" className="flex-shrink-0 text-purple-600" />
                    {s.name}
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setModalCuadrilla(false)}
              className="w-full py-2 text-sm text-gray-500 transition-colors border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </MainContainer>
  );
}

export default ReporteDetalle;
