import {
  Funnel,
  LogOut,
  Mail,
  MailQuestionMark,
  Menu,
  RefreshCcw,
} from "lucide-react";
import { ActionsContext } from "../contexts/ActionsContexts";
import { useContext, useEffect, useState } from "react";

const Header = ({
  onLogout,
  handleOpenFilterModal,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const {
    handleSendCustomEmail,
    isScrapingActive,
    loading,
    handleRefresh,
    handleSendEmail,
  } = useContext(ActionsContext);

  // ✅ State to track if on a small screen
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => setIsSmallScreen(window.innerWidth < 640); // <640px = Tailwind "sm" breakpoint
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return (
    <div className="sticky top-0 bg-white/95 backdrop-blur-md py-3 px-4 sm:px-8 z-40">
      {/* ===== Header Top Section ===== */}
      <div className="relative flex items-center justify-center">
        {/* --- Mobile Menu Button --- */}
        <button
          onClick={() => setIsMobileOpen(true)}
          className="absolute left-0 md:hidden p-1.5 bg-white rounded-lg shadow-lg border border-gray-200"
        >
          <Menu className="w-4 h-4 text-gray-700" />
        </button>

        {/* --- Title + Subtitle --- */}
        <div className="text-center px-12 md:px-0">
          <h1 className="text-xs sm:text-base md:text-2xl font-bold text-blue-500 mb-0.5">
            Grant Scanner and Management Dashboard
          </h1>
          <p className="text-gray-600 text-[10px] sm:text-xs">
            Discover, track, and manage funding opportunities
          </p>
        </div>

        {/* --- Filters Button --- */}
        <div
          onClick={handleOpenFilterModal}
          className="absolute right-0 flex items-center gap-0.5 cursor-pointer bg-blue-400/10 hover:bg-blue-400/20 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-blue-500 font-medium text-xs sm:text-sm transition-all"
        >
          <Funnel className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Filters</span>
        </div>
      </div>
    </div>
  );
};

export default Header;
