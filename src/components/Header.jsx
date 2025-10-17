import { Funnel, LogOut, Menu } from "lucide-react";

const Header = ({
  lastScanInfo,
  onLogout,
  handleOpenFilterModal,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  return (
    <div className="sticky top-0 bg-white/95 backdrop-blur-md py-4 px-10 shadow-xl z-40">
      <div className="flex items-center justify-between">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileOpen(true)}
          className="md:hidden p-2 bg-white rounded-lg shadow-lg border border-gray-200"
        >
          <Menu className="w-6 h-6 text-gray-700" />
        </button>

        {/* --- Logo and Info --- */}
        <div className="flex items-center gap-3">
          <div className="">
            <h1 className="text-xl  md:text-3xl font-bold text-blue-500 mb-1">
              Grant Scanner and Management Dashboard
            </h1>
            <p className="text-gray-600 text-sm">
              Discover, track, and manage funding opportunities
            </p>
            <div className="text-center mt-2 px-3 py-1 bg-blue-50 rounded-xl text-xs text-blue-600 border border-blue-200">
              {lastScanInfo || "Last scan: Never"}
            </div>
          </div>
        </div>

        <div
          onClick={handleOpenFilterModal}
          className="flex items-center gap-1 cursor-pointer bg-blue-400/10 hover:bg-blue-400/20 px-4 py-2 rounded-full text-blue-500 font-medium text-base transition-all"
        >
          <Funnel /> Filters
        </div>
      </div>
    </div>
  );
};

export default Header;
