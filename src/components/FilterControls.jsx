import { useEffect } from "react";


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
  loading = false
}) => {
  useEffect(() => {
    if (showReport) {
      loadReport();
    }
  }, [showReport, loadReport]);

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 mb-5 shadow-xl">
      <h2 className="text-xl font-bold text-gray-800 mb-5">🛠️ Filters & Actions</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-600">📂 Category</label>
          <select 
            value={filters.category} 
            onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
          >
            <option value="">All Categories</option>
            <option value="Agriculture">Agriculture</option>
            <option value="Education">Education</option>
            <option value="Environment">Environment</option>
            <option value="Finance">Finance</option>
            <option value="Governance">Governance</option>
            <option value="Health">Health</option>
            <option value="Leadership and fellowship">Leadership and fellowship</option>
            <option value="Technology">Technology</option>
            <option value="Others">Others</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-600">🏷️ Sub-category</label>
          <select 
            value={filters.subcategory} 
            onChange={(e) => onFilterChange({ ...filters, subcategory: e.target.value })}
            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
          >
            <option value="">All Sub-categories</option>
            <option value="Primary health care">Primary health care</option>
            <option value="Public health and nutrition">Public health and nutrition</option>
            <option value="Health security">Health security</option>
            <option value="Systems strengthening">Systems strengthening</option>
            <option value="Gender & demand">Gender & demand</option>
            <option value="Others">Others</option>
          </select>
        </div>
        
        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-600">🌍 Region</label>
          <select 
            value={filters.continent} 
            onChange={(e) => onFilterChange({ ...filters, continent: e.target.value })}
            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
          >
            <option value="">All Regions</option>
            <option value="West Africa">West Africa</option>
            <option value="Central Africa">Central Africa</option>
            <option value="East Africa">East Africa</option>
            <option value="North Africa">North Africa</option>
            <option value="South Africa">South Africa</option>
            <option value="Pan Africa">Pan Africa</option>
            <option value="Global">Global</option>
          </select>
        </div>
        
        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-600">📊 Status</label>
          <select 
            value={filters.status} 
            onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
          >
            <option value="">All Status</option>
            <option value="new">New Only</option>
            <option value="applied">Applied</option>
            <option value="not-applied">Not Applied</option>
            <option value="under-review">Under Review</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="waitlisted">Waitlisted</option>
            <option value="withdrawn">Withdrawn</option>
            <option value="not-applicable">Not Applicable</option>
          </select>
        </div>
        
        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-600">🔍 Search</label>
          <input 
            type="text" 
            value={filters.search} 
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            placeholder="Search grants..."
            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
          />
        </div>
      </div>
      
      <div className="flex flex-wrap gap-3">
        {/* <button onClick={onRefresh} className="px-5 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:transform hover:scale-105">
          🔄 Run Scanner
        </button> */}
        
        {/* Run Scanner Button - Changes based on scraping state */}
        <button 
          onClick={onRefresh}
          disabled={isScrapingActive || loading}
          className={`px-5 py-2 text-white rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
            isScrapingActive || loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-500 to-green-600 hover:shadow-lg hover:transform hover:scale-105'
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
            <>
              🔄 Run Scanner
            </>
          )}
        </button>
        <button onClick={onSendEmail} className="px-5 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:transform hover:scale-105">
          📧 Send Email Alert
        </button>
        <button onClick={onSendCustomEmail} className="px-5 py-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:transform hover:scale-105">
          📧 Send Custom Email
        </button>
        <button onClick={onDownloadExcel} className="px-5 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:transform hover:scale-105">
          📊 Download Excel
        </button>
        <button
          onClick={() => setShowReport(true)}
          className="px-5 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:transform hover:scale-105"
        >
          📈 Quarterly Report
        </button>
      </div>
    </div>
  );
};

export default FilterControls;