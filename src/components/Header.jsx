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
          <h1 className="text-sm sm:text-base md:text-2xl font-bold text-blue-500 mb-0.5">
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

      {/* ===== Action Buttons Section ===== */}
      <div className="mt-3 sm:mt-4 rounded-lg sm:rounded-xl shadow-lg p-3 sm:p-4 grid grid-cols-3 gap-3 justify-center items-center w-full max-w-4xl mx-auto">
        {/* Run Scanner Button */}
        <button
          onClick={handleRefresh}
          disabled={isScrapingActive || loading}
          className={`flex-1  px-3 sm:px-5 py-2.5 sm:py-3 text-white rounded-lg sm:rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 text-xs sm:text-sm md:text-base ${
            isScrapingActive || loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-green-500 to-green-600 hover:shadow-lg hover:-translate-y-0.5"
          }`}
        >
          {isScrapingActive ? (
            <>
              <div className="animate-spin">
                <RefreshCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              Scraping...
            </>
          ) : loading ? (
            <>
              <div className="animate-spin">
                <RefreshCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              Starting...
            </>
          ) : (
            <>
              <RefreshCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              {isSmallScreen ? "Scan" : "Run Scanner"}
            </>
          )}
        </button>

        {/* Send Email Alert */}
        <button
          onClick={handleSendEmail}
          className="flex-1  px-3 sm:px-5 py-2.5 sm:py-3 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg sm:rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all text-xs sm:text-sm md:text-base"
        >
          <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
          {isSmallScreen ? "Alert" : "Send Email Alert"}
        </button>

        {/* Send Custom Email */}
        <button
          onClick={handleSendCustomEmail}
          className="flex-1  px-3 sm:px-5 py-2.5 sm:py-3 flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-lg sm:rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all text-xs sm:text-sm md:text-base"
        >
          <MailQuestionMark className="w-4 h-4 sm:w-5 sm:h-5" />
          {isSmallScreen ? "Custom" : "Send Custom Email"}
        </button>
      </div>
    </div>
  );
};

export default Header;
