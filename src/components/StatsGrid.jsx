import { BarChart3, Sparkles, CheckCircle2, AlertTriangle } from "lucide-react";

const StatsGrid = ({ stats }) => {
  const statItems = [
    {
      label: "Total Opportunities",
      value: stats.total,
      icon: BarChart3,
      color: "blue",
    },
    {
      label: "New This Week",
      value: stats.newGrants,
      icon: Sparkles,
      color: "purple",
    },
    {
      label: "Applications Submitted",
      value: stats.applied,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Urgent Deadlines",
      value: stats.urgent,
      icon: AlertTriangle,
      color: "red",
    },
  ];

  // Define static class maps (so Tailwind doesn't purge them)
  const colorClasses = {
    blue: {
      text: "text-blue-500",
      textLight: "text-blue-600",
      bg: "bg-blue-500/10",
    },
    purple: {
      text: "text-purple-500",
      textLight: "text-purple-600",
      bg: "bg-purple-500/10",
    },
    green: {
      text: "text-green-500",
      textLight: "text-green-600",
      bg: "bg-green-500/10",
    },
    red: {
      text: "text-red-500",
      textLight: "text-red-600",
      bg: "bg-red-500/10",
    },
  };

  return (
    <div className="px-6 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5 ">
      {statItems.map((stat, index) => {
        const Icon = stat.icon;
        const color = colorClasses[stat.color];

        return (
          <div
            key={index}
            className="bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100"
          >
            <div
              className={`flex justify-center items-center w-10 h-10 rounded-full mx-auto mb-3 ${color.bg}`}
            >
              <Icon className={`w-5 h-5 ${color.text}`} strokeWidth={1.5} />
            </div>

            <h3 className={`text-2xl font-bold ${color.text} mb-1 text-center`}>
              {stat.value}
            </h3>

            <p className={`text-sm font-medium ${color.textLight} text-center`}>
              {stat.label}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default StatsGrid;
