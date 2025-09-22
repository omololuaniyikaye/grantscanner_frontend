const Header = ({ lastScanInfo, onLogout }) => {
  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 mb-5 shadow-xl text-center">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2 opacity-60">
          {[1, 2, 3].map(i => (
            <div key={i} className={`w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 animate-pulse`} 
                 style={{ animationDelay: `${i * 0.3}s` }}></div>
          ))}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-center gap-5">
            
              <img src="/ScidarLogo.png" alt="logo" className="header-logo-inline"/>
            
            <div className="text-left">
              <h1 className="text-2xl font-bold text-blue-500 mb-1">Grant Scanner and Management Dashboard</h1>
              <p className="text-gray-600 text-sm text-center">Discover, track, and manage funding opportunities with ease</p>
              <div className="mt-2 px-3 py-1 bg-blue-50 rounded-xl text-xs text-blue-600 border border-blue-200 text-center">
                {lastScanInfo || "Last scan: Never"}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-sm font-medium rounded-full transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            title="Logout"
          >
            Logout
          </button>
          
          <div className="flex flex-col gap-2 opacity-60">
            {[1, 2, 3].map(i => (
              <div key={i} className={`w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 animate-pulse`} 
                   style={{ animationDelay: `${i * 0.3}s` }}></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;