import React, { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Sidebar({
  activeTab,
  setActiveTab,
  isMobileOpen,
  setIsMobileOpen,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "grants", label: "Grants", icon: FileText },
  ];

  const SidebarContent = ({ isMobile = false, onLogout }) => (
    <div className="h-full flex flex-col justify-between">
      {/* Logo */}
      {/* Logo + Close Button */}
      <div className="px-5 py-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/ScidarLogo.png"
            alt="logo"
            className={`header-logo-inline object-contain transition-all duration-300 ${
              isCollapsed && !isMobile ? "h-10 w-10 mx-auto" : "h-10 w-auto"
            }`}
          />
        </div>

        {/* Close button only visible on mobile */}
        {isMobile && (
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col mt-4">
        {navItems.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <motion.button
              key={id}
              onClick={() => {
                setActiveTab(id);
                if (isMobile) setIsMobileOpen(false);
              }}
              className={`flex items-center gap-3 px-5 py-3 text-left transition-all duration-200 ${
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
                <span className="whitespace-nowrap">{label}</span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Footer */}
      {/* Footer */}
      <div
        className={`p-5 border-t border-gray-100 ${
          isCollapsed && !isMobile ? "text-center" : ""
        }`}
      >
        <motion.button
          onClick={onLogout}
          whileHover={{ x: 3 }}
          whileTap={{ scale: 0.97 }}
          className={`flex items-center gap-3 w-full py-3 text-left transition-all duration-200 ${
            isCollapsed && !isMobile ? "justify-center" : ""
          } text-red-500 `}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {(!isCollapsed || isMobile) && (
            <span className="whitespace-nowrap font-medium">Logout</span>
          )}
        </motion.button>

        {(!isCollapsed || isMobile) && (
          <p className="text-xs text-gray-400 mt-3">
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
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed top-0 left-0 h-screen w-64 bg-white shadow-2xl z-50"
            >
              <SidebarContent isMobile={true} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop/Tablet Sidebar (Collapsible) */}
      <motion.div
        animate={{ width: isCollapsed ? 64 : 290 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden md:block sticky top-0 bottom-0 left-0 h-screen bg-white/80 backdrop-blur-lg border-r border-gray-200 shadow-sm z-50"
      >
        {/* Collapse Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-8 bg-white border border-gray-200 rounded-full p-1 shadow-md hover:shadow-lg transition-shadow z-10"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-600" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          )}
        </button>

        <SidebarContent />
      </motion.div>
    </>
  );
}
