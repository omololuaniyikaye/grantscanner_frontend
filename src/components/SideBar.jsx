import React, { useContext, useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ChartSpline,
  Sheet,
  RefreshCcw,
  Mail,
  MailQuestionMark,
  FileSearch,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ActionsContext } from "../contexts/ActionsContexts";

export default function Sidebar({
  activeTab,
  setActiveTab,
  isMobileOpen,
  setIsMobileOpen,
  lastScanInfo,
  onLogout,
}) {
  const {
    handleDownloadExcel,
    handleSendCustomEmail,
    handleSendEmail,
    setShowReport,
    isScrapingActive,
    loading,
    handleRefresh,
    showReport,

    loadReport,
  } = useContext(ActionsContext);
  const [isCollapsed, setIsCollapsed] = useState(false);
  // ✅ State to track if on a small screen
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => (document.body.style.overflow = "auto");
  }, [isMobileOpen]);

  const navItems = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "grants", label: "Opportunities", icon: FileText },
    { id: "tracker", label: "Tracker", icon: FileSearch },
  ];

  const SidebarContent = ({ isMobile = false, onLogout }) => (
    <div className="h-screen flex flex-col justify-between">
      {/* Logo */}
      {/* Logo + Close Button */}
      <div className="px-4 py-7 flex items-center justify-between">
        <div className="flex flex-col items-center gap-1.5">
          {isCollapsed ? (
            <img className="mt-1.5" src="/scidar-logo_cropped.webp" />
          ) : (
            <img
              src="/ScidarLogo.png"
              alt="logo"
              className={`object-contain transition-all duration-300 ${
                isCollapsed && !isMobile
                  ? "h-8 w-8 mx-auto"
                  : "h-8 w-auto header-logo-inline"
              }`}
            />
          )}

          <p className="text-[10px] sm:text-xs text-blue-600">
            {isCollapsed ? " " : lastScanInfo || "Last scan: Never"}
          </p>
        </div>

        {/* Close button only visible on mobile */}
        {isMobile && (
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col -mt-1">
        <p className="font-bold  py-1 pl-6 mb-3 border-b px-2">
          {isCollapsed ? "" : "Pages"}
        </p>
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <motion.button
              key={id}
              onClick={() => {
                setActiveTab(id);
                if (isMobile) setIsMobileOpen(false);
              }}
              className={`flex items-center gap-2 ml-1 px-4 py-2 text-left transition-all duration-200 ${
                active
                  ? "bg-blue-600/10 text-blue-600 font-semibold"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${
                  active ? "text-blue-600" : "text-gray-500"
                }`}
              />
              {(!isCollapsed || isMobile) && (
                <span className="whitespace-nowrap text-sm">{label}</span>
              )}
            </motion.button>
          );
        })}

        {/* Other Navigation Buttons */}
        <div className="px-2">
          <motion.button
            onClick={() => setShowReport(true)}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-2 ml-1 px-2 py-2 text-left transition-all duration-200 text-gray-600 hover:bg-gray-100`}
          >
            <ChartSpline className="w-5 h-5 flex-shrink-0 text-gray-500" />
            {(!isCollapsed || isMobile) && (
              <span className="whitespace-nowrap text-sm">
                Report Dashboard
              </span>
            )}
          </motion.button>
        </div>

        <p className="font-bold py-1 pl-6 mt-4 border-gray-300 border-b ">
          {isCollapsed ? "" : "Actions"}
        </p>
        <div className="flex flex-col justify-center items-center">
          {/* === ACTION BUTTONS === */}
          <div className="flex flex-col  mt-3">
            {/* === Run Scanner === */}
            <motion.button
              onClick={handleRefresh}
              disabled={isScrapingActive || loading}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`flex items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold rounded-xl shadow-sm border border-gray-200 bg-white transition-all duration-200 ${
                isScrapingActive || loading
                  ? "text-gray-400 cursor-not-allowed bg-gray-100 shadow-none"
                  : "hover:shadow-md hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <RefreshCcw
                className={`w-4 h-4 flex-shrink-0 ${
                  isScrapingActive || loading
                    ? "text-gray-400"
                    : "text-gray-600"
                }`}
              />
              {(!isCollapsed || isMobile) && (
                <span>
                  {isScrapingActive
                    ? "Scraping..."
                    : loading
                    ? "Starting..."
                    : "Run Scanner"}
                </span>
              )}
            </motion.button>

            {/* === Send Email === */}
            <motion.button
              onClick={handleSendEmail}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-3 py-2.5 mt-2 text-left text-xs font-semibold text-gray-700 rounded-xl shadow-sm border border-gray-200 bg-white transition-all duration-200 hover:shadow-md hover:border-gray-300 hover:bg-gray-50"
            >
              <Mail className="w-4 h-4 flex-shrink-0 text-gray-600" />
              {(!isCollapsed || isMobile) && <span>Send Email Alert</span>}
            </motion.button>

            {/* === Send Custom Email === */}
            <motion.button
              onClick={handleSendCustomEmail}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-3 py-2.5 mt-2 text-left text-xs font-semibold text-gray-700 rounded-xl shadow-sm border border-gray-200 bg-white transition-all duration-200 hover:shadow-md hover:border-gray-300 hover:bg-gray-50"
            >
              <MailQuestionMark className="w-4 h-4 flex-shrink-0 text-gray-600" />
              {(!isCollapsed || isMobile) && <span>Send Custom Email</span>}
            </motion.button>

            {/* === Download Excel === */}
            <motion.button
              onClick={handleDownloadExcel}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-3 py-2.5 mt-2 text-left text-xs font-semibold text-gray-700 rounded-xl shadow-sm border border-gray-200 bg-white transition-all duration-200 hover:shadow-md hover:border-gray-300 hover:bg-gray-50"
            >
              <Sheet className="w-4 h-4 flex-shrink-0 text-gray-600" />
              {(!isCollapsed || isMobile) && (
                <span className="whitespace-nowrap">
                  Download Opportunities
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Footer */}
      {/* Footer */}
      <div
        className={`p-4 border-t border-gray-100 ${
          isCollapsed && !isMobile ? "text-center" : ""
        }`}
      >
        <motion.button
          onClick={onLogout}
          whileHover={{ x: 3 }}
          whileTap={{ scale: 0.97 }}
          className={`flex items-center gap-2 w-full py-2 text-left transition-all duration-200 ${
            isCollapsed && !isMobile ? "justify-center" : ""
          } text-red-500 `}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {(!isCollapsed || isMobile) && (
            <span className="whitespace-nowrap font-medium text-sm">
              Logout
            </span>
          )}
        </motion.button>

        {(!isCollapsed || isMobile) && (
          <p className="text-[10px] text-gray-400 mt-2">
            © {new Date().getFullYear()} SCIDaR
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar (Modal) */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="md:hidden fixed inset-0 bg-black/50 z-40"
            />

            {/* Mobile Sidebar */}
            <motion.div
              initial={{ x: -210 }}
              animate={{ x: 0 }}
              exit={{ x: -210 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed top-0 left-0 h-screen w-56 bg-white shadow-2xl z-50"
            >
              <SidebarContent onLogout={onLogout} isMobile={true} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop/Tablet Sidebar (Collapsible) */}
      <motion.div
        animate={{ width: isCollapsed ? 64 : 230 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden md:block sticky top-0 bottom-0 left-0 h-screen bg-white/80 backdrop-blur-lg border-r border-gray-200 shadow-sm z-50"
      >
        {/* Collapse Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-2 top-6 bg-white border border-gray-200 rounded-full p-0.5 shadow-md hover:shadow-lg transition-shadow z-10"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3 h-3 text-gray-600" />
          ) : (
            <ChevronLeft className="w-3 h-3 text-gray-600" />
          )}
        </button>

        <SidebarContent onLogout={onLogout} />
      </motion.div>
    </>
  );
}
