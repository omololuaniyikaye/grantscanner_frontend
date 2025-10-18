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
      <label className="block mb-1.5 font-semibold text-gray-600 text-sm">
        {label}
      </label>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex justify-between items-center p-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 bg-white hover:bg-gray-50 transition text-sm"
      >
        <span className="truncate text-gray-700">
          {selected.length > 0
            ? selected.join(", ")
            : `Select ${label2.toLowerCase()}...`}
        </span>
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white border border-gray-200 rounded-lg shadow-lg p-1.5">
          {/* Header */}
          <div className="flex justify-between items-center mb-1.5 px-1.5">
            <span className="text-xs font-semibold text-gray-700">{label}</span>
            <div className="flex gap-1.5">
              {selected.length > 0 && (
                <button
                  onClick={clearAll}
                  className="text-[10px] text-blue-500 hover:underline"
                >
                  Clear
                </button>
              )}
              {selected.length < options.length && (
                <button
                  onClick={selectAll}
                  className="text-[10px] text-green-500 hover:underline"
                >
                  Select All
                </button>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="max-h-42 overflow-y-auto space-y-0.5">
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => toggleOption(opt)}
                className={`w-full text-left flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition ${
                  selected.includes(opt)
                    ? "bg-blue-100 text-blue-600 font-semibold"
                    : "hover:bg-gray-50 text-gray-700"
                }`}
              >
                <Check
                  size={12}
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
        className="fixed right-0 inset-y-0 z-[100] bg-black/40 backdrop-blur-sm flex justify-end"
        onClick={handleCloseFilterModal}
      >
        {/* Sidebar panel */}
        <motion.div
          initial={{ x: "100%" }} // ✅ Start off-screen to the right
          animate={{ x: 0 }} // ✅ Slide in to position
          exit={{ x: "100%" }} // ✅ Slide out to right
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          onClick={(e) => e.stopPropagation()} // prevent close on inner click
          className="relative w-full sm:w-[280px] md:w-[300px] h-full bg-white shadow-2xl p-4 overflow-y-auto"
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-gray-800">
              🛠️ Filters & Actions
            </h2>
            <button
              onClick={handleCloseFilterModal}
              className="p-1.5 rounded-full hover:bg-gray-100"
            >
              <X size={16} />
            </button>
          </div>

          {/* --- FILTER GRID --- */}
          <div className="grid grid-cols-1 gap-3 mb-4">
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

            {console.log("Status filter:", filters.status)}

            <MultiSelect
              label2="Status"
              label="📊 Status"
              options={[
                "New",
                "Applied",
                "Not Applied",
                "Under Review",
                "Accepted",
                "Rejected",
                "Waitlisted",
                "Withdrawn",
                "Not Applicable",
              ]}
              selected={filters.status.map((s) =>
                s.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
              )}
              onChange={(val) =>
                onFilterChange({
                  ...filters,
                  status: val.map((s) => s.toLowerCase().replace(/\s+/g, "-")),
                })
              }
            />

            <div className="flex flex-col">
              <label className="mb-1.5 font-semibold text-gray-600 text-sm">
                🔍 Search
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) =>
                  onFilterChange({ ...filters, search: e.target.value })
                }
                placeholder="Search grants..."
                className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm"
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
              className="px-4 py-2 bg-gray-100 border rounded-lg text-gray-700 hover:bg-gray-200 text-sm font-medium"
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
