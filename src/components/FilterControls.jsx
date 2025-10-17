import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, X } from "lucide-react";

const MultiSelect = ({ label, options, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // --- Close dropdown on outside click or Escape ---
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleOption = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter((o) => o !== option)); // remove
    } else {
      onChange([...selected, option]); // add
    }
  };

  const clearAll = () => onChange([]);
  const selectAll = () => onChange([...options]); // ✅ New: select all options

  const label2 = label
    .replace("📂 ", "")
    .replace("🏷️ ", "")
    .replace("🌍 ", "")
    .replace("📊 ", "");

  return (
    <div className="relative" ref={containerRef}>
      <label className="block mb-2 font-semibold text-gray-600">{label}</label>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex justify-between items-center p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 bg-white hover:bg-gray-50 transition"
      >
        <span className="truncate text-gray-700">
          {selected.length > 0
            ? selected.join(", ")
            : `Select ${label2.toLowerCase()}...`}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg p-2">
          {/* Header */}
          <div className="flex justify-between items-center mb-2 px-2">
            <span className="text-sm font-semibold text-gray-700">{label}</span>
            <div className="flex gap-2">
              {selected.length > 0 && (
                <button
                  onClick={clearAll}
                  className="text-xs text-blue-500 hover:underline"
                >
                  Clear
                </button>
              )}
              {selected.length < options.length && (
                <button
                  onClick={selectAll}
                  className="text-xs text-green-500 hover:underline"
                >
                  Select All
                </button>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="max-h-56 overflow-y-auto space-y-1">
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => toggleOption(opt)}
                className={`w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${
                  selected.includes(opt)
                    ? "bg-blue-100 text-blue-600 font-semibold"
                    : "hover:bg-gray-50 text-gray-700"
                }`}
              >
                <Check
                  size={14}
                  className={`transition-opacity ${
                    selected.includes(opt) ? "opacity-100" : "opacity-0"
                  }`}
                />
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const FilterControls = ({
  filters,
  onFilterChange,
  onRefresh,
  onSendEmail,
  onDownloadExcel,
  showReport,
  setShowReport,
  onSendCustomEmail,
  loadReport,
  isScrapingActive = false,
  loading = false,
  handleCloseFilterModal,
}) => {
  // ✅ Prevent background scroll when open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (showReport) loadReport();
  }, [showReport, loadReport]);

  return (
    <AnimatePresence>
      {/* Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex justify-end"
        onClick={handleCloseFilterModal}
      >
        {/* Sidebar panel */}
        <motion.div
          initial={{ x: "100%" }} // ✅ Start off-screen to the right
          animate={{ x: 0 }} // ✅ Slide in to position
          exit={{ x: "100%" }} // ✅ Slide out to right
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          onClick={(e) => e.stopPropagation()} // prevent close on inner click
          className="relative w-full sm:w-[350px] h-full bg-white shadow-2xl p-6 overflow-y-auto" // ✅ Reduced width from 450px → 380px
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl font-bold text-gray-800">
              🛠️ Filters & Actions
            </h2>
            <button
              onClick={handleCloseFilterModal}
              className="p-2 rounded-full hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          {/* --- FILTER GRID --- */}
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-5">
            <MultiSelect
              label2="Category"
              label="📂 Category"
              options={[
                "Agriculture",
                "Education",
                "Environment",
                "Finance",
                "Governance",
                "Health",
                "Leadership and fellowship",
                "Technology",
                "Others",
              ]}
              selected={filters.category}
              onChange={(val) => onFilterChange({ ...filters, category: val })}
            />

            <MultiSelect
              label2="Sub-category"
              label="🏷️ Sub-category"
              options={[
                "Primary health care",
                "Public health and nutrition",
                "Health security",
                "Systems strengthening",
                "Gender & demand",
                "Others",
              ]}
              selected={filters.subcategory}
              onChange={(val) =>
                onFilterChange({ ...filters, subcategory: val })
              }
            />

            <MultiSelect
              label2="Region"
              label="🌍 Region"
              options={[
                "West Africa",
                "Central Africa",
                "East Africa",
                "North Africa",
                "South Africa",
                "Pan Africa",
                "Global",
              ]}
              selected={filters.continent}
              onChange={(val) => onFilterChange({ ...filters, continent: val })}
            />

            <MultiSelect
              label2="Status"
              label="📊 Status"
              options={[
                "new",
                "applied",
                "not-applied",
                "under-review",
                "accepted",
                "rejected",
                "waitlisted",
                "withdrawn",
                "not-applicable",
              ]}
              selected={filters.status}
              onChange={(val) => onFilterChange({ ...filters, status: val })}
            />

            <div className="flex flex-col">
              <label className="mb-2 font-semibold text-gray-600">
                🔍 Search
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) =>
                  onFilterChange({ ...filters, search: e.target.value })
                }
                placeholder="Search grants..."
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              />
            </div>

            <button
              onClick={() =>
                onFilterChange({
                  category: [],
                  subcategory: [],
                  continent: [],
                  status: [],
                  search: "",
                })
              }
              className="px-5 py-3 bg-gray-100 border rounded-xl text-gray-700 hover:bg-gray-200"
            >
              Reset Filters
            </button>
          </div>

          {/* --- ACTION BUTTONS --- */}
          {/* <div className="flex flex-col gap-3 mt-6">
            <button
              onClick={onRefresh}
              disabled={isScrapingActive || loading}
              className={`px-5 py-3 text-white rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                isScrapingActive || loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-500 to-green-600 hover:shadow-lg hover:scale-105"
              }`}
            >
              {isScrapingActive ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  🔄 Scraping...
                </>
              ) : loading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  Starting...
                </>
              ) : (
                <>🔄 Run Scanner</>
              )}
            </button>

            <button
              onClick={onSendEmail}
              className="px-5 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              📧 Send Email Alert
            </button>

            <button
              onClick={onSendCustomEmail}
              className="px-5 py-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              📧 Send Custom Email
            </button>

            <button
              onClick={onDownloadExcel}
              className="px-5 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              📊 Download Excel
            </button>

            <button
              onClick={() => setShowReport(true)}
              className="px-5 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              📈 Quarterly Report
            </button>
          </div> */}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FilterControls;
