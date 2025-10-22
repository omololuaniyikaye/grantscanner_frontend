import React, { useState, useEffect, useCallback } from "react";
import * as XLSX from "xlsx";

import { useNotifications } from "./hooks/useNotifications";
import { api } from "./services/api";

import Header from "./components/Header";
import StatsGrid from "./components/StatsGrid";
import FilterControls from "./components/FilterControls";
import Notification from "./components/Notification";
import PerformanceReport from "./components/PerformanceReport";
import GrantSection from "./components/GrantSection";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import CustomEmailModal from "./components/CustomEmailModal";
import ScrapingProgress from "./components/ScrappingProgress";
import Login from "./components/Login";
import { API_BASE } from "./services/api";
import { AnimatePresence, motion } from "framer-motion";
import ActionButtons from "./components/ActionButtons";
import { ActionsContext } from "./contexts/ActionsContexts";
import Sidebar from "./components/SideBar";
import ActiveCaptureTracker from "./components/ActiveCaptureTracker";
// Main App Component
const App = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [grantsData, setGrantsData] = useState([]);
  const [filteredGrants, setFilteredGrants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastScanInfo, setLastScanInfo] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [showCustomEmailModal, setShowCustomEmailModal] = useState(false);
  const [isScrapingActive, setIsScrapingActive] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [noReportAvailable, setNoReportAvailable] = useState(false);
  const [highlightedGrantId, setHighlightedGrantId] = useState();
  const [scrapingProgress, setScrapingProgress] = useState({
    current_index: 0,
    total: 0,
    current_url: "",
    status: "idle",
    progress_percent: 0,
    error: null,
  });
  const [filters, setFilters] = useState({
    category: [],
    subcategory: [],
    continent: [],
    status: [],
    search: "",
  });

  const [activeTab, setActiveTab] = useState("dashboard"); // "dashboard" or "grants"
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [highlightCaptureId, setHighlightCaptureId] = useState(null);

  const { notification, showNotification } = useNotifications();

  // ✅ Add this function (if not already there)
  const handleTrackerNavigation = useCallback((grantId) => {
    console.log("🔍 Navigating to tracker with grant:", grantId); // Debug log
    setActiveTab("tracker");
    setHighlightedGrantId(grantId);

    // Clear highlight after 5 seconds
    setTimeout(() => {
      setHighlightedGrantId(null);
    }, 5000);
  }, []);

  // Check authentication status on mount
  useEffect(() => {
    const savedAuth = localStorage.getItem("isAuthenticated");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  // Handle login
  const handleLogin = useCallback(() => {
    setIsAuthenticated(true);
    localStorage.setItem("isAuthenticated", "true"); // ✅ persist auth
    showNotification("Welcome to Grant Scanner Dashboard!", "success");
  }, [showNotification]);

  // show the filter modal
  const handleOpenFilterModal = () => {
    setShowFilterModal(true);
  };

  const handleCloseFilterModal = () => {
    setShowFilterModal(false);
  };

  // Update last scan info
  const updateLastScanInfo = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/scan-status`);
      const data = await response.json();

      if (data.last_scan_date) {
        const scanDate = new Date(data.last_scan_date);
        const now = new Date();
        const timeDiff = Math.floor((now - scanDate) / (1000 * 60));

        let timeAgo;
        if (timeDiff < 1) timeAgo = "Just now";
        else if (timeDiff < 60) timeAgo = `${timeDiff}m ago`;
        else if (timeDiff < 1440) timeAgo = `${Math.floor(timeDiff / 60)}h ago`;
        else timeAgo = `${Math.floor(timeDiff / 1440)}d ago`;

        setLastScanInfo(
          `Last scan: ${timeAgo} | ${data.total_opportunities || 0} total | ${
            data.new_opportunities || 0
          } new`
        );
      } else {
        setLastScanInfo("Last scan: Never");
      }
    } catch (error) {
      setLastScanInfo("Last scan: Unknown");
    }
  }, []);

  // Load opportunities from backend
  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/opportunities`);
      const data = await response.json();

      if (data && data.length > 0) {
        // ✅ Merge with localStorage active captures
        const activeCaptureData = JSON.parse(
          localStorage.getItem("active_capture_grants") || "{}"
        );

        const mergedData = data.map((grant) => ({
          ...grant,
          active_capture:
            activeCaptureData[grant.unique_id]?.active_capture || false,
        }));
        setGrantsData(mergedData);
      } else {
        const sampleData = [];
        setGrantsData(sampleData);
        showNotification("No Opportunity Available Right Now", "info");
      }
    } catch (error) {
      console.error("Error loading opportunities:", error);
      showNotification("Could not connect to server", "error");
    } finally {
      setLoading(false);
      updateLastScanInfo();
    }
  }, [showNotification, updateLastScanInfo]);

  const handleGrantUpdate = (updatedGrant) => {
    // Refresh the grants list
    loadOpportunities();
  };

  const handleGrantDelete = (deletedGrantId) => {
    // Remove the grant from the current list
    setFilteredGrants((prev) =>
      prev.filter((grant) => grant.unique_id !== deletedGrantId)
    );
    setGrantsData((prev) =>
      prev.filter((grant) => grant.unique_id !== deletedGrantId)
    );
  };

  // Update scraping progress
  const updateScrapingProgress = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/scraping-progress`);
      const progress = await response.json();
      setScrapingProgress(progress);

      // Check if scraping is still active
      const statusResponse = await fetch(`${API_BASE}/scraping-status`);
      const status = await statusResponse.json();

      if (!status.is_scraping && isScrapingActive) {
        // Scraping just finished
        setIsScrapingActive(false);
        setIsCancelling(false);

        if (progress.status === "completed") {
          showNotification("Scraping completed successfully!", "success");
          // Reload opportunities and update scan info
          setTimeout(() => {
            loadOpportunities();
            updateLastScanInfo();
          }, 3000);
        } else if (progress.status === "error") {
          showNotification(
            "Scraping failed: " + (progress.error || "Unknown error"),
            "error"
          );
        }

        return false; // Stop polling
      }

      return status.is_scraping; // Continue polling if still active
    } catch (error) {
      console.error("Error fetching scraping progress:", error);
      return false;
    }
  }, [
    isScrapingActive,
    loadOpportunities,
    showNotification,
    updateLastScanInfo,
  ]);

  // Start progress polling
  const startProgressPolling = useCallback(() => {
    const pollInterval = setInterval(async () => {
      const shouldContinue = await updateScrapingProgress();
      if (!shouldContinue) {
        clearInterval(pollInterval);
      }
    }, 3000); // Poll every 2 seconds

    return pollInterval;
  }, [updateScrapingProgress]);

  // Check scraping status on component mount
  const checkScrapingStatus = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/scraping-status`);
      const data = await response.json();
      setIsScrapingActive(data.is_scraping);

      if (data.is_scraping) {
        // If scraping is active, start progress polling
        startProgressPolling();
      }
    } catch (error) {
      console.error("Error checking scraping status:", error);
    }
  }, [startProgressPolling]);

  // Handle refresh with progress tracking
  const handleRefresh = useCallback(async () => {
    if (isScrapingActive) {
      showNotification("Scraping is already in progress!", "warning");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/refresh`, { method: "POST" });
      const result = await response.json();

      if (response.ok) {
        setIsScrapingActive(true);
        setScrapingProgress({
          current_index: 0,
          total: 0,
          current_url: "",
          status: "starting",
          progress_percent: 0,
          error: null,
        });

        showNotification(
          "Scraping started! Watch the progress below...",
          "success"
        );

        // Start polling for progress
        startProgressPolling();
      } else {
        throw new Error(result.error || "Failed to start scraping");
      }
    } catch (error) {
      showNotification("Error: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  }, [isScrapingActive, showNotification, startProgressPolling]);

  // Handle cancel scraping
  const handleCancelScraping = useCallback(async () => {
    try {
      setIsCancelling(true);
      const response = await fetch(`${API_BASE}/cancel-scraping`, {
        method: "POST",
      });
      const result = await response.json();

      if (response.ok) {
        showNotification("Scraping cancellation requested...", "info");
        setScrapingProgress((prev) => ({
          ...prev,
          status: "cancelling",
        }));
      } else {
        throw new Error(result.error || "Failed to cancel scraping");
      }
    } catch (error) {
      showNotification("Error cancelling scraping: " + error.message, "error");
    }
  }, [showNotification]);

  // Apply filters
  useEffect(() => {
    let filtered = grantsData.filter((grant) => {
      const mainCategories = [
        "Agriculture",
        "Education",
        "Environment",
        "Finance",
        "Governance",
        "Health",
        "Leadership and fellowship",
        "Technology",
      ];

      const matchesCategory =
        filters.category.length === 0 ||
        filters.category.includes(grant.category) ||
        (filters.category.includes("Others") &&
          !mainCategories.includes(grant.category));

      const matchesSubcategory =
        filters.subcategory.length === 0 ||
        filters.subcategory.includes(grant.sub_category);

      const matchesContinent =
        filters.continent.length === 0 ||
        filters.continent.includes(grant.geography);

      const status = (grant.status || "").toLowerCase(); // normalize safely

      const matchesStatus =
        filters.status.length === 0 ||
        (filters.status.includes("new") && grant.is_new) ||
        // ✅ “Applied” now includes these extra statuses
        (filters.status.includes("applied") &&
          [
            "applied",
            "under-review",
            "accepted",
            "rejected",
            "waitlisted",
            "withdrawn",
          ].includes(grant.status)) ||
        (filters.status.includes("not-applied") &&
          grant.status === "not-applied") ||
        (filters.status.includes("under-review") &&
          grant.status === "under-review") ||
        (filters.status.includes("accepted") && grant.status === "accepted") ||
        (filters.status.includes("rejected") && grant.status === "rejected") ||
        (filters.status.includes("waitlisted") &&
          grant.status === "waitlisted") ||
        (filters.status.includes("withdrawn") &&
          grant.status === "withdrawn") ||
        (filters.status.includes("not-applicable") && grant.not_applicable);

      const matchesSearch =
        !filters.search ||
        grant.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        grant.funder.toLowerCase().includes(filters.search.toLowerCase()) ||
        grant.summary.toLowerCase().includes(filters.search.toLowerCase());

      return (
        matchesCategory &&
        matchesSubcategory &&
        matchesContinent &&
        matchesStatus &&
        matchesSearch
      );
    });

    // Sort: New grants first, then by deadline
    filtered.sort((a, b) => {
      if (a.is_new && !b.is_new) return -1;
      if (!a.is_new && b.is_new) return 1;

      const aDeadline = new Date(a.deadline);
      const bDeadline = new Date(b.deadline);
      const aValid = !isNaN(aDeadline);
      const bValid = !isNaN(bDeadline);

      if (aValid && !bValid) return -1;
      if (!aValid && bValid) return 1;
      if (aValid && bValid) return aDeadline - bDeadline;

      return a.title.localeCompare(b.title);
    });

    setFilteredGrants(filtered);
  }, [grantsData, filters]);

  // Calculate statistics
  const stats = {
    total: filteredGrants.length,
    newGrants: filteredGrants.filter((g) => g.is_new).length,
    applied: filteredGrants.filter(
      (g) => g.status !== "not-applied" && g.status !== "not-applicable"
    ).length,
    urgent: filteredGrants.filter((g) => {
      const deadline = new Date(g.deadline);
      const today = new Date();
      const daysUntil = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
      return daysUntil <= 14 && daysUntil >= 0;
    }).length,
  };

  const loadReport = useCallback(async (startDate = null, endDate = null) => {
    try {
      setLoading(true);
      const requestBody = {};

      // Only send dates if they're specifically provided (for custom range)
      // If no dates provided, backend will use default 90-day range
      if (startDate && endDate) {
        requestBody.start_date = startDate;
        requestBody.end_date = endDate;
      }

      const response = await fetch(`${API_BASE}/reports/custom`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      } else {
        showNotification("Failed to fetch report", "error");
      }
    } catch (error) {
      console.error("Error fetching report:", error);
      showNotification("Error fetching report", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  // Send email alert
  const handleSendEmail = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/send-alert-email`, {
        method: "POST",
      });
      if (response.ok) {
        showNotification("Email alert sent successfully!", "success");
      } else {
        throw new Error("Failed to send email");
      }
    } catch (error) {
      showNotification("Error sending email", "error");
    }
  }, [showNotification]);

  const handleSendCustomEmail = useCallback(() => {
    if (!filteredGrants || filteredGrants.length === 0) {
      showNotification("No grants available to send", "error");
      return;
    }
    setShowCustomEmailModal(true);
  }, [filteredGrants, showNotification]);

  // Download Excel
  const handleDownloadExcel = useCallback(() => {
    const ws = XLSX.utils.json_to_sheet(
      filteredGrants.map((grant) => ({
        Title: grant.title,
        Funder: grant.funder,
        Category: grant.category,
        Deadline: grant.deadline,
        Amount: grant.amount,
        Geography: grant.geography,
        Applied: grant.applied ? "Yes" : "No",
        New: grant.is_new ? "Yes" : "No",
        Summary: grant.summary,
        Link: grant.link,
      }))
    );

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Grant Opportunities");
    XLSX.writeFile(
      wb,
      `grant_opportunities_${new Date().toISOString().split("T")[0]}.xlsx`
    );

    showNotification("Excel file downloaded successfully!", "success");
  }, [filteredGrants, showNotification]);

  const handleStatusUpdate = useCallback((grantId, newStatus) => {
    // Update the original grants array
    setFilteredGrants((prev) =>
      prev.map((grant) =>
        grant.id === grantId ? { ...grant, status: newStatus } : grant
      )
    );
  }, []);

  // Initialize on component mount (only after authentication)
  useEffect(() => {
    if (isAuthenticated) {
      checkScrapingStatus();
      updateLastScanInfo();
      loadOpportunities();
    }
  }, [
    isAuthenticated,
    checkScrapingStatus,
    updateLastScanInfo,
    loadOpportunities,
  ]);

  // If not authenticated, show login page
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-purple-100 via-blue-50 to-purple-100 pb-5">
      <ActionsContext.Provider
        value={{
          handleRefresh,
          handleSendEmail,
          handleDownloadExcel,
          handleSendCustomEmail,
          showReport,
          setShowReport,
          isScrapingActive,
          loadReport,
          loading,
          showNotification,
          filteredGrants,
          stats,
          highlightCaptureId,
        }}
      >
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          lastScanInfo={lastScanInfo}
          setActiveTab={setActiveTab}
          isMobileOpen={isMobileOpen}
          setIsMobileOpen={setIsMobileOpen}
          onLogout={() => {
            setIsAuthenticated(false);
            localStorage.removeItem("isAuthenticated");
          }}
        />

        {/* Main Content */}
        <div className="flex-1 transition-all duration-300">
          <Header
            handleOpenFilterModal={() => setShowFilterModal(true)}
            handleCloseFilterModal={() => setShowFilterModal(false)}
            showFilterModal={showFilterModal}
            onLogout={() => {
              setIsAuthenticated(false);
              localStorage.removeItem("isAuthenticated");
            }}
            isMobileOpen={isMobileOpen}
            setIsMobileOpen={setIsMobileOpen}
            onToggleMobileSidebar={() => setIsMobileOpen((prev) => !prev)}
          />
          {/* --- Animated Tab Switch --- */}
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                className="mt-5"
                key="dashboard"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
              >
                {/* <ActionButtons /> */}
                <StatsGrid stats={stats} />
                {isScrapingActive && (
                  <ScrapingProgress
                    progress={scrapingProgress}
                    onCancel={handleCancelScraping}
                    isCancelling={isCancelling}
                  />
                )}
                <AnalyticsDashboard grants={filteredGrants} />
              </motion.div>
            )}

            {activeTab === "grants" && (
              <motion.div
                key="grants"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
              >
                <GrantSection
                  loading={loading}
                  filteredGrants={filteredGrants}
                  handleSendEmail={handleSendEmail}
                  showNotification={showNotification}
                  loadOpportunities={loadOpportunities}
                  handleStatusUpdate={handleStatusUpdate}
                  onGrantUpdate={handleGrantUpdate}
                  onGrantDelete={handleGrantDelete}
                  onTrackerClick={handleTrackerNavigation}
                />
              </motion.div>
            )}

            {activeTab === "tracker" && (
              <motion.div
                key="tracker"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
              >
                {/* lazy import or direct import at top is fine */}
                <ActiveCaptureTracker
                  highlightId={highlightCaptureId}
                  // pass any handlers or props you'd like
                  highlightedGrantId={highlightedGrantId}
                  filteredGrants={filteredGrants}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Filter Modal */}
          <AnimatePresence>
            {showFilterModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="fixed inset-0 z-[100] flex items-center justify-start bg-black/40 backdrop-blur-sm"
              >
                <FilterControls
                  filters={filters}
                  onFilterChange={setFilters}
                  handleCloseFilterModal={() => setShowFilterModal(false)}
                  showFilterModal={showFilterModal}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Other Modals */}
          <PerformanceReport
            isOpen={showReport}
            setIsOpen={setShowReport}
            noReportAvailable={noReportAvailable}
            loadReport={loadReport}
            reportData={reportData}
            loading={loading}
          />

          <CustomEmailModal
            isOpen={showCustomEmailModal}
            onClose={() => setShowCustomEmailModal(false)}
            grants={filteredGrants}
            showNotification={showNotification}
          />

          <Notification notification={notification} />
        </div>
      </ActionsContext.Provider>
    </div>
  );
};

export default App;
