const StatsGrid = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      {[
        { label: 'Total Opportunities', value: stats.total, icon: '📊' },
        { label: 'New This Week', value: stats.newGrants, icon: '✨' },
        { label: 'Applications Submitted', value: stats.applied, icon: '✅' },
        { label: 'Urgent Deadlines', value: stats.urgent, icon: '⚠️' }
      ].map((stat, index) => (
        <div key={index} className="bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:transform hover:-translate-y-1 text-center">
          <div className="text-2xl mb-2">{stat.icon}</div>
          <h3 className="text-2xl font-bold text-blue-500 mb-1">{stat.value}</h3>
          <p className="text-gray-600 text-sm">{stat.label}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsGrid;