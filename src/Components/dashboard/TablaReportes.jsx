const reportes = [
  { id: "001", reporte: "Bache", estado: "Urgente" },
  { id: "002", reporte: "Arbol caido", estado: "Resuelta" },
  { id: "003", reporte: "Control de trafico", estado: "Pendiente" },
  { id: "004", reporte: "Bache", estado: "Urgente" },
  { id: "005", reporte: "Bache", estado: "Pendiente" },
  { id: "006", reporte: "Arbol caido", estado: "Urgente" },
  { id: "007", reporte: "Control de tráfico", estado: "Urgente" },
  { id: "008", reporte: "Control de trafico", estado: "En proceso" },
  { id: "009", reporte: "Incidente menor", estado: "Urgente" },
  { id: "010", reporte: "Limpieza", estado: "En proceso" },
  { id: "011", reporte: "Limpieza", estado: "En proceso" },
  { id: "012", reporte: "Organización", estado: "En proceso" },
  { id: "013", reporte: "Limpieza", estado: "Pendiente" },
  { id: "014", reporte: "Control de trafico", estado: "Urgente" },
  { id: "015", reporte: "Arbol caido", estado: "Resuelta" },
  { id: "016", reporte: "Limpieza", estado: "En proceso" },
  { id: "017", reporte: "Arbol caido", estado: "Pendiente" },
  { id: "018", reporte: "Control de trafico", estado: "Pendiente" },
  { id: "019", reporte: "Accidente", estado: "En proceso" },
  { id: "019", reporte: "Accidente", estado: "En proceso" },
  { id: "020", reporte: "Accidente", estado: "En proceso" },
  { id: "021", reporte: "Accidente", estado: "En proceso" },
];

const badgeColors = {
  Urgente: "bg-red-500    text-white",
  Resuelta: "bg-green-500  text-white",
  Pendiente: "bg-yellow-400 text-white",
  "En proceso": "bg-orange-400 text-white",
};

function TablaReportes() {
  return (
    <div className="flex flex-col h-full p-6 bg-white shadow-sm rounded-2xl">
      <h2 className="flex-shrink-0 mb-4 text-xl font-bold text-gray-900">
        Reportes
      </h2>

      <div className="flex flex-col flex-1 overflow-hidden border border-gray-200 rounded-xl">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-semibold text-left text-gray-700">
                ID
              </th>
              <th className="px-4 py-3 font-semibold text-left text-gray-700">
                Reporte
              </th>
              <th className="px-4 py-3 font-semibold text-right text-gray-700">
                Estado
              </th>
            </tr>
          </thead>
        </table>

        <div className="overflow-y-auto max-h-[700px]">
          <table className="w-full text-sm">
            <tbody>
              {reportes.map(({ id, reporte, estado }) => (
                <tr
                  key={id}
                  className="transition-colors border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="px-4 py-2 text-gray-500">{id}</td>
                  <td className="px-4 py-2 text-gray-800">[{reporte}]</td>
                  <td className="px-4 py-2 text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${badgeColors[estado]}`}
                    >
                      {estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TablaReportes;
