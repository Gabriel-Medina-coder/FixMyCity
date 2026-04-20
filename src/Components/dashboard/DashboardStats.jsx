import { WarningCircle, CheckCircle, Users, FolderOpen } from "@phosphor-icons/react";

function DashboardStats({ reports = [], squads = [], loading }) {
  const totalReports = reports.length;
  const closedReports = reports.filter(r => r.status === "CLOSED").length;
  const inProgressReports = reports.filter(r => r.status === "IN_PROGRESS").length;
  const activeSquads = squads.filter(s => s.status === "ACTIVE").length;

  const stats = [
    {
      label: "Total de Reportes",
      value: totalReports,
      icon: FolderOpen,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      borderColor: "border-blue-200",
    },
    {
      label: "Cerrados",
      value: closedReports,
      icon: CheckCircle,
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      borderColor: "border-green-200",
    },
    {
      label: "En Proceso",
      value: inProgressReports,
      icon: WarningCircle,
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
      borderColor: "border-orange-200",
    },
    {
      label: "Cuadrillas Activas",
      value: activeSquads,
      icon: Users,
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
      borderColor: "border-purple-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className={`p-4 border rounded-xl transition-all duration-300 ${stat.bgColor} ${stat.borderColor} hover:shadow-lg hover:scale-105`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className={`text-2xl font-bold mt-2 ${stat.iconColor.replace('text-', 'text-')}`}>
                  {loading ? (
                    <span className="inline-block w-8 h-8 bg-gray-200 rounded animate-pulse" />
                  ) : (
                    stat.value
                  )}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <Icon size={24} weight="fill" className={stat.iconColor} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DashboardStats;

