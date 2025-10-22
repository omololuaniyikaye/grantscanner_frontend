import { useState, useEffect, useCallback } from "react";
import {
  ClipboardList,
  Save,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// Mock storage functions for demo
const getTrackerData = () => {
  try {
    return JSON.parse(localStorage.getItem("tracker_data") || "{}");
  } catch {
    return {};
  }
};

const saveGrantTrackerData = (grantId, data) => {
  try {
    const trackerData = getTrackerData();
    trackerData[grantId] = data;
    localStorage.setItem("tracker_data", JSON.stringify(trackerData));
  } catch (error) {
    console.error("Error saving tracker data:", error);
  }
};

const ActiveCaptureTracker = ({
  filteredGrants = [],
  highlightedGrantId,
  showNotification,
}) => {
  const [activeCaptureGrants, setActiveCaptureGrants] = useState([]);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const loadActiveCaptureGrants = () => {
      try {
        const activeCaptureData = JSON.parse(
          localStorage.getItem("active_capture_grants") || "{}"
        );
        const activeCaptureIds = Object.keys(activeCaptureData);

        if (activeCaptureIds.length === 0) {
          setActiveCaptureGrants([]);
          return;
        }

        const activeGrants = filteredGrants
          .filter((grant) => activeCaptureIds.includes(grant.unique_id))
          .map((grant) => ({
            ...grant,
            active_capture: true,
          }));

        activeCaptureIds.forEach((id) => {
          if (!activeGrants.find((g) => g.unique_id === id)) {
            const storedGrant = activeCaptureData[id];
            if (storedGrant) activeGrants.push(storedGrant);
          }
        });

        setActiveCaptureGrants(activeGrants);
      } catch (error) {
        console.error("Error loading active captures:", error);
        setActiveCaptureGrants([]);
      }
    };

    loadActiveCaptureGrants();

    const handleStorageChange = () => {
      loadActiveCaptureGrants();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("activeCaptureChanged", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("activeCaptureChanged", handleStorageChange);
    };
  }, [filteredGrants]);

  const [trackerData, setTrackerData] = useState({});
  const [savingStatus, setSavingStatus] = useState({});

  const statusOptions = ["Not due", "Not done", "Ongoing", "Done"];

  useEffect(() => {
    const loadedData = getTrackerData();
    setTrackerData(loadedData);
  }, []);

  useEffect(() => {
    if (highlightedGrantId) {
      setTimeout(() => {
        const element = document.getElementById(
          `grant-row-${highlightedGrantId}`
        );
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 300);
    }
  }, [highlightedGrantId]);

  const getGrantData = useCallback(
    (grant) => {
      const stored = trackerData[grant.unique_id] || {};
      return {
        principal: stored.principal || grant.principal || "",
        manager: stored.manager || grant.manager || "",
        research: stored.research || "Not due",
        proposal: stored.proposal || "Not due",
        proposal_deadline:
          stored.proposal_deadline || grant.proposal_deadline || "",
        proposal_review: stored.proposal_review || "Not due",
        proposal_review_deadline:
          stored.proposal_review_deadline ||
          grant.proposal_review_deadline ||
          "",
      };
    },
    [trackerData]
  );

  const handleFieldUpdate = useCallback(
    (grantId, field, value) => {
      setTrackerData((prev) => ({
        ...prev,
        [grantId]: {
          ...prev[grantId],
          [field]: value,
        },
      }));

      setSavingStatus((prev) => ({ ...prev, [grantId]: "saving" }));

      setTimeout(() => {
        saveGrantTrackerData(grantId, {
          ...trackerData[grantId],
          [field]: value,
        });

        setSavingStatus((prev) => ({ ...prev, [grantId]: "saved" }));

        setTimeout(() => {
          setSavingStatus((prev) => ({ ...prev, [grantId]: null }));
        }, 5000);
      }, 10000);
    },
    [trackerData]
  );

  const formatDate = (dateString) => {
    if (!dateString) return "Not set";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleScroll = (e) => {
    const container = e.target;
    setScrollPosition(container.scrollLeft);
    setCanScrollLeft(container.scrollLeft > 0);
    setCanScrollRight(
      container.scrollLeft < container.scrollWidth - container.clientWidth - 10
    );
  };

  const scroll = (direction) => {
    const container = document.getElementById("table-scroll-container");
    if (container) {
      const scrollAmount = 300;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const container = document.getElementById("table-scroll-container");
    if (container) {
      const checkScroll = () => {
        setCanScrollLeft(container.scrollLeft > 0);
        setCanScrollRight(
          container.scrollLeft <
            container.scrollWidth - container.clientWidth - 10
        );
      };
      checkScroll();
      window.addEventListener("resize", checkScroll);
      return () => window.removeEventListener("resize", checkScroll);
    }
  }, [activeCaptureGrants]);

  if (activeCaptureGrants.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-6">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg p-8 text-center">
          <ClipboardList className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            No Active Captures
          </h2>
          <p className="text-gray-600">
            Mark grants as "Active Capture" to track them here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full sm:w-[90vw] max-w-[80vw] mx-auto px-2 sm:px-4 py-4">
      <div className="bg-white/90 backdrop-blur-md rounded-lg shadow-lg py-2 px-4 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="font-bold text-gray-800">Grant Tracker</h1>
          {/* <p className="text-xs sm:text-sm text-gray-600">
            Tracking {activeCaptureGrants.length} active capture
            {activeCaptureGrants.length !== 1 ? "s" : ""}
          </p> */}
        </div>

        {highlightedGrantId && (
          <div className="mt-3 flex items-center gap-2 text-xs text-indigo-600 max-w-md">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Highlighted grant from your selection</span>
          </div>
        )}
      </div>

      {/* Scroll indicator and controls */}
      <div className="mb-2 flex items-center justify-between px-2">
        <p className="text-xs text-gray-500 hidden sm:block">
          Scroll horizontally to view all columns →
        </p>
        <div className="flex gap-2 ml-auto">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={`p-2 rounded-lg transition-all ${
              canScrollLeft
                ? "bg-indigo-100 text-indigo-600 hover:bg-indigo-200"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={`p-2 rounded-lg transition-all ${
              canScrollRight
                ? "bg-indigo-100 text-indigo-600 hover:bg-indigo-200"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table container with horizontal scroll */}
      <div className="relative">
        {/* Left shadow gradient */}
        {canScrollLeft && <div className="" />}

        {/* Right shadow gradient */}
        {canScrollRight && <div className="" />}

        <div
          id="table-scroll-container"
          onScroll={handleScroll}
          className="overflow-x-auto bg-white/90 backdrop-blur-md shadow-lg rounded-xl"
          style={{ scrollbarWidth: "thin" }}
        >
          <table className="w-full text-xs min-w-[1200px]">
            <thead className="text-gray-100 bg-gradient-to-r from-gray-800 to-gray-700 sticky top-0 z-[5]">
              <tr>
                {[
                  { label: "S/N", width: "w-16" },
                  { label: "Title", width: "min-w-[200px]" },
                  { label: "Principal", width: "min-w-[150px]" },
                  { label: "Manager", width: "min-w-[150px]" },
                  { label: "Research", width: "min-w-[120px]" },
                  { label: "Proposal Development", width: "min-w-[120px]" },
                  { label: "Proposal Deadline", width: "min-w-[150px]" },
                  { label: "Proposal Review", width: "min-w-[140px]" },
                  { label: "Proposal Review Deadline", width: "min-w-[180px]" },
                  { label: "Application Deadline", width: "min-w-[160px]" },
                ].map((h, i) => (
                  <th
                    key={i}
                    className={`px-3 py-3 text-left text-xs font-semibold tracking-wider uppercase ${h.width}`}
                  >
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {activeCaptureGrants.map((grant, index) => {
                const data = getGrantData(grant);
                const isHighlighted = grant.unique_id === highlightedGrantId;
                const isSaving = savingStatus[grant.unique_id] === "saving";
                const isSaved = savingStatus[grant.unique_id] === "saved";

                return (
                  <tr
                    key={grant.unique_id}
                    id={`grant-row-${grant.unique_id}`}
                    className={`transition-all duration-300 ${
                      isHighlighted
                        ? "bg-indigo-50 border-l-4 border-indigo-500"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <td className="px-3 py-3 font-medium text-gray-900 bg-white sticky left-0 z-[4] shadow-sm">
                      <div className="flex items-center gap-2">
                        <span>{index + 1}</span>
                        {isSaving && (
                          <div className="animate-spin h-3 w-3 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
                        )}
                        {isSaved && (
                          <Save className="w-3.5 h-3.5 text-green-500" />
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-gray-900">
                      <div
                        className="font-medium line-clamp-2 mb-1"
                        title={grant.title}
                      >
                        {grant.title}
                      </div>
                      <div className="text-[10px] text-gray-500">
                        {grant.funder}
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="text"
                        value={data.principal}
                        onChange={(e) =>
                          handleFieldUpdate(
                            grant.unique_id,
                            "principal",
                            e.target.value
                          )
                        }
                        placeholder="Enter principal"
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="text"
                        value={data.manager}
                        onChange={(e) =>
                          handleFieldUpdate(
                            grant.unique_id,
                            "manager",
                            e.target.value
                          )
                        }
                        placeholder="Enter manager"
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </td>

                    <td className="px-3 py-3">
                      <select
                        value={data.research}
                        onChange={(e) =>
                          handleFieldUpdate(
                            grant.unique_id,
                            "research",
                            e.target.value
                          )
                        }
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                      >
                        {statusOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-3 py-3">
                      <select
                        value={data.proposal}
                        onChange={(e) =>
                          handleFieldUpdate(
                            grant.unique_id,
                            "proposal",
                            e.target.value
                          )
                        }
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                      >
                        {statusOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="date"
                        value={data.proposal_deadline}
                        onChange={(e) =>
                          handleFieldUpdate(
                            grant.unique_id,
                            "proposal_deadline",
                            e.target.value
                          )
                        }
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </td>

                    <td className="px-3 py-3">
                      <select
                        value={data.proposal_review}
                        onChange={(e) =>
                          handleFieldUpdate(
                            grant.unique_id,
                            "proposal_review",
                            e.target.value
                          )
                        }
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                      >
                        {statusOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="date"
                        value={data.proposal_review_deadline}
                        onChange={(e) =>
                          handleFieldUpdate(
                            grant.unique_id,
                            "proposal_review_deadline",
                            e.target.value
                          )
                        }
                        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </td>

                    <td className="px-3 py-3 text-gray-900 whitespace-nowrap">
                      <div className="font-medium text-xs">
                        {formatDate(grant.deadline)}
                      </div>
                      {grant.deadline &&
                        (() => {
                          const deadline = new Date(grant.deadline);
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          const daysUntil = Math.ceil(
                            (deadline - today) / (1000 * 60 * 60 * 24)
                          );
                          return (
                            <div
                              className={`text-[10px] mt-1 font-semibold px-2 py-0.5 rounded-full inline-block ${
                                daysUntil < 0
                                  ? "bg-red-100 text-red-700"
                                  : daysUntil <= 7
                                  ? "bg-red-100 text-red-700"
                                  : daysUntil <= 30
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-green-100 text-green-700"
                              }`}
                            >
                              {daysUntil < 0
                                ? "❌ Overdue"
                                : `⏰ ${daysUntil} days`}
                            </div>
                          );
                        })()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-blue-800">
            <p className="font-semibold mb-1">Auto-save enabled</p>
            <p>
              Changes are automatically saved to your browser after 10 seconds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveCaptureTracker;
