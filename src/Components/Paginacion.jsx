import { CaretLeft, CaretRight } from "@phosphor-icons/react";

function Paginacion({ pagina, totalPaginas, onChange }) {
  if (totalPaginas <= 1) return null;

  const generarPaginas = () => {
    const paginas = [];
    if (totalPaginas <= 7) {
      for (let i = 1; i <= totalPaginas; i++) paginas.push(i);
      return paginas;
    }
    paginas.push(1);
    if (pagina > 3) paginas.push("...");
    for (let i = Math.max(2, pagina - 1); i <= Math.min(totalPaginas - 1, pagina + 1); i++) {
      paginas.push(i);
    }
    if (pagina < totalPaginas - 2) paginas.push("...");
    paginas.push(totalPaginas);
    return paginas;
  };

  return (
    <div className="flex items-center justify-center gap-1">
      <button
        onClick={() => onChange(pagina - 1)}
        disabled={pagina === 1}
        className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <CaretLeft size={16} weight="bold" />
      </button>

      {generarPaginas().map((p, i) =>
        p === "..." ? (
          <span key={`ellipsis-${i}`} className="w-8 text-center text-sm text-gray-400">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`w-8 h-8 rounded-lg text-sm font-semibold transition-colors
              ${p === pagina
                ? "bg-[#A14DA0] text-white"
                : "text-gray-600 hover:bg-gray-100"
              }`}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onChange(pagina + 1)}
        disabled={pagina === totalPaginas}
        className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <CaretRight size={16} weight="bold" />
      </button>
    </div>
  );
}

export default Paginacion;
