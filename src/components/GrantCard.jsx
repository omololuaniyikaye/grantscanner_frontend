import { useContext, useState, useEffect } from "react";
import { API_BASE } from "../services/api";
import EmailModal from "./EmailModal";
import EditModal from "./EditModal";
import DeleteModal from "./DeleteModal";
import { ActionsContext } from "../contexts/ActionsContexts";

const GrantCard = ({
  grant,
  handleStatusUpdate,
  showNotification,
  onGrantUpdate,
  onGrantDelete,
  onTrackerClick,
}) => {
  const { navigateToTab } = useContext(ActionsContext);

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isActiveCapture, setIsActiveCapture] = useState(
    grant.active_capture || false
  );

  // State for tracking todo completion status
  const [todoStatus, setTodoStatus] = useState({
    research: "Not due",
    proposal: "Not due",
    proposal_review: "Not due",
  });

  // Load todo status from tracker data
  useEffect(() => {
    const loadTodoStatus = () => {
      try {
        const trackerData = JSON.parse(
          localStorage.getItem("tracker_data") || "{}"
        );
        const grantTrackerData = trackerData[grant.unique_id];

        if (grantTrackerData) {
          setTodoStatus({
            research: grantTrackerData.research || "Not due",
            proposal: grantTrackerData.proposal || "Not due",
            proposal_review: grantTrackerData.proposal_review || "Not due",
          });
        }
      } catch (error) {
        console.error("Error loading todo status:", error);
      }
    };

    loadTodoStatus();

    const handleStorageChange = () => {
      loadTodoStatus();
    };

    const handleTrackerUpdate = () => {
      loadTodoStatus();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("trackerDataUpdated", handleTrackerUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("trackerDataUpdated", handleTrackerUpdate);
    };
  }, [grant.unique_id]);

  const handleActiveCaptureChange = async (e) => {
    const newValue = e.target.checked;
    setIsActiveCapture(newValue);

    try {
      const activeCaptureData = JSON.parse(
        localStorage.getItem("active_capture_grants") || "{}"
      );

      if (newValue) {
        activeCaptureData[grant.unique_id] = {
          ...grant,
          active_capture: true,
          marked_at: new Date().toISOString(),
        };
      } else {
        delete activeCaptureData[grant.unique_id];
      }

      localStorage.setItem(
        "active_capture_grants",
        JSON.stringify(activeCaptureData)
      );

      window.dispatchEvent(new Event("activeCaptureChanged"));

      showNotification?.(
        newValue
          ? "✅ Marked as Active Capture"
          : "❎ Removed from Active Capture",
        "success"
      );

      if (onGrantUpdate) {
        onGrantUpdate({ ...grant, active_capture: newValue });
      }
    } catch (error) {
      console.error(error);
      showNotification?.("Error updating capture state", "error");
      setIsActiveCapture(!newValue);
    }
  };

  const handleNavigateToTracker = () => {
    if (onTrackerClick) {
      onTrackerClick(grant.unique_id);
    }
  };

  const getDeadlineInfo = (deadline) => {
    if (!deadline)
      return { daysUntil: null, deadlineClass: "", display: "Unknown" };

    const deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      return { daysUntil: null, deadlineClass: "", display: deadline };
    }

    const today = new Date();
    const daysUntil = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

    let deadlineClass = "text-green-600";
    if (daysUntil <= 7) deadlineClass = "text-red-600";
    else if (daysUntil <= 30) deadlineClass = "text-yellow-600";

    const display = deadlineDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    return { daysUntil, deadlineClass, display };
  };

  const statusOptions = [
    {
      value: "not-applied",
      label: "📝 Not Applied",
      color: "bg-gray-100 text-gray-700",
      cardColor: "bg-gradient-to-r from-gray-100 to-gray-50 border-l-gray-400",
    },
    {
      value: "applied",
      label: "✅ Applied",
      color: "bg-blue-100 text-blue-700",
      cardColor: "bg-gradient-to-r from-blue-100 to-blue-50 border-l-blue-500",
    },
    {
      value: "under-review",
      label: "👀 Under Review",
      color: "bg-yellow-100 text-yellow-700",
      cardColor:
        "bg-gradient-to-r from-yellow-100 to-yellow-50 border-l-yellow-500",
    },
    {
      value: "accepted",
      label: "🎉 Accepted",
      color: "bg-green-100 text-green-700",
      cardColor:
        "bg-gradient-to-r from-green-100 to-green-50 border-l-green-500",
    },
    {
      value: "rejected",
      label: "❌ Rejected",
      color: "bg-red-100 text-red-700",
      cardColor: "bg-gradient-to-r from-red-100 to-red-50 border-l-red-500",
    },
    {
      value: "waitlisted",
      label: "⏳ Waitlisted",
      color: "bg-purple-100 text-purple-700",
      cardColor:
        "bg-gradient-to-r from-purple-100 to-purple-50 border-l-purple-500",
    },
    {
      value: "withdrawn",
      label: "🔙 Withdrawn",
      color: "bg-orange-100 text-orange-700",
      cardColor:
        "bg-gradient-to-r from-orange-100 to-orange-50 border-l-orange-500",
    },
    {
      value: "not-applicable",
      label: "⊘ Not Applicable",
      color: "bg-gray-100 text-red-700",
      cardColor: "bg-gradient-to-r from-red-100 to-red-50 border-l-red-400",
    },
  ];

  const init_status =
    grant.status || (grant.applied ? "applied" : "not-applied");
  const [currentStatus, setCurrentStatus] = useState(init_status);

  const actualStatus =
    grant.status || (grant.applied ? "applied" : "not-applied");
  const currentStatusOption =
    statusOptions.find((option) => option.value === currentStatus) ||
    statusOptions[0];
  const cardStatusOption =
    statusOptions.find((option) => option.value === actualStatus) ||
    statusOptions[0];

  const getCardStyling = () => {
    return cardStatusOption.cardColor;
  };

  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;

    try {
      const response = await fetch(
        `${API_BASE}/opportunities/${grant.unique_id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (response.ok) {
        handleStatusUpdate(grant.id, newStatus);
        setCurrentStatus(newStatus);
        showNotification("Grant status updated", "success");
      } else {
        console.error("Failed to update status");
        showNotification(
          "An error occurred while updating grant status",
          "error"
        );
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showNotification(
        "An error occurred while updating grant status",
        "error"
      );
    }
  };

  const { daysUntil, deadlineClass, display } = getDeadlineInfo(grant.deadline);

  return (
    <>
      <div
        className={`rounded-xl p-3 mb-3 transition-all duration-300 hover:transform hover:translate-x-1 hover:shadow-lg ${getCardStyling()}`}
      >
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-800 text-base w-2/3">
            {grant.title}
          </h3>
          <div className="flex items-center gap-1.5">
            <label className="flex items-center gap-1 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isActiveCapture}
                onChange={handleActiveCaptureChange}
                className="w-3.5 h-3.5 accent-purple-600 cursor-pointer"
                title="Mark as Active Capture"
              />
              <span
                className={`${
                  isActiveCapture ? "text-purple-700" : "text-gray-600"
                }`}
              >
                Active Capture
              </span>
            </label>

            <button
              onClick={() => setShowEditModal(true)}
              className="p-0.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-full transition-colors"
              title="Edit Grant"
            >
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-0.5 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors"
              title="Delete Grant"
            >
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>

        <div>
          <div className="flex w-full justify-between">
            <div>
              <div className="flex flex-wrap justify-left gap-2 mb-2">
                <div className="bg-white/20 backdrop-blur-sm border border-white/30 shadow-md px-3 py-1.5 rounded-full text-center">
                  <div className="text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                    Amount
                  </div>
                  <div className="text-green-800 text-xs font-semibold flex items-center justify-center gap-1">
                    <span>💵</span>
                    {grant.amount && grant.amount.length > 0
                      ? (() => {
                          const numbers = grant.amount.match(/\d+/g);
                          if (numbers) {
                            let formattedAmount = grant.amount;
                            numbers.forEach((num) => {
                              const formatted = parseInt(num).toLocaleString();
                              formattedAmount = formattedAmount.replace(
                                num,
                                formatted
                              );
                            });
                            return formattedAmount;
                          }
                          return grant.amount;
                        })()
                      : "Not Specified"}
                  </div>
                </div>

                <div
                  className={`bg-white/20 backdrop-blur-sm border border-white/30 shadow-md px-3 py-1.5 rounded-full text-center ${
                    daysUntil <= 7
                      ? "text-red-800"
                      : daysUntil <= 30
                      ? "text-yellow-800"
                      : "text-blue-800"
                  }`}
                >
                  <div className="text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                    Deadline
                  </div>
                  <div className="text-xs font-semibold flex items-center justify-center gap-1">
                    <span>📅</span>
                    {display}
                  </div>
                </div>

                <div
                  className={`bg-white/20 backdrop-blur-sm border border-white/30 shadow-md px-3 py-1.5 rounded-full text-center ${
                    daysUntil < 0
                      ? "text-red-900"
                      : daysUntil <= 7
                      ? "text-red-800"
                      : daysUntil <= 30
                      ? "text-yellow-800"
                      : "text-blue-800"
                  }`}
                >
                  <div className="text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                    {daysUntil < 0 ? "Status" : "Days Left"}
                  </div>
                  <div className="text-xs font-semibold flex items-center justify-center gap-1">
                    <span>{daysUntil < 0 ? "❌" : "⏰"}</span>
                    {daysUntil < 0
                      ? "Deadline past"
                      : daysUntil
                      ? `${daysUntil} ${daysUntil === 1 ? "day" : "days"}`
                      : "Unknown"}
                  </div>
                </div>

                <div className="bg-white/20 backdrop-blur-sm border border-white/30 shadow-md px-3 py-1.5 rounded-full text-center">
                  <div className="text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                    Region
                  </div>
                  <div className="text-gray-800 text-xs font-semibold flex items-center justify-center gap-1">
                    <span>🌍</span>
                    {grant.geography}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-left gap-1.5 mb-3">
                <div className="bg-white/25 backdrop-blur-md border border-white/40 shadow-sm px-2 py-0.5 rounded-full text-center">
                  <div className="text-[7px] font-bold text-gray-600 mb-0.5 uppercase tracking-wider">
                    Funder
                  </div>
                  <div className="text-gray-700 text-[11px] font-medium flex items-center justify-center gap-1">
                    <span>💰</span>
                    {grant.funder}
                  </div>
                </div>

                <div className="bg-white/25 backdrop-blur-md border border-white/40 shadow-sm px-2 py-0.5 rounded-full text-center">
                  <div className="text-[7px] font-bold text-gray-600 mb-0.5 uppercase tracking-wider">
                    Category
                  </div>
                  <div className="text-gray-700 text-[11px] font-medium flex items-center justify-center gap-1">
                    <span>📂</span>
                    {grant.category}
                  </div>
                </div>

                <div className="bg-white/25 backdrop-blur-md border border-white/40 shadow-sm px-2 py-0.5 rounded-full text-center">
                  <div className="text-[7px] font-bold text-gray-600 mb-0.5 uppercase tracking-wider">
                    Sub Category
                  </div>
                  <div className="text-gray-700 text-[11px] font-medium flex items-center justify-center gap-1">
                    <span>🏷️</span>
                    {grant.sub_category && grant.sub_category.trim().length > 0
                      ? grant.sub_category
                      : "Not available"}
                  </div>
                </div>
              </div>
            </div>
            {isActiveCapture && (
              <div className="bg-white/45 backdrop-blur-md border border-white/40 shadow-lg px-2 py-0.5 rounded-lg text-center">
                <div className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1.5">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                  Task Progress
                </div>
                <div className="space-y-1.5">
                  {[
                    { key: "research", label: "Research" },
                    { key: "proposal", label: "Proposal Dev" },
                    { key: "proposal_review", label: "Proposal Review" },
                  ].map(({ key, label }) => {
                    const status = todoStatus[key];
                    const isDone = status === "Done";
                    const isOngoing = status === "Ongoing";
                    const isNotDone = status === "Not done";

                    return (
                      <div
                        key={key}
                        className="flex items-center gap-2 text-xs"
                      >
                        <div
                          className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                            isDone
                              ? "bg-green-500 border-green-500"
                              : isOngoing
                              ? "bg-yellow-400 border-yellow-400"
                              : isNotDone
                              ? "bg-red-400 border-red-400"
                              : "bg-gray-200 border-gray-300"
                          }`}
                        >
                          {isDone && (
                            <svg
                              className="w-3 h-3 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="3"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                          {isOngoing && (
                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                          )}
                          {isNotDone && (
                            <svg
                              className="w-2.5 h-2.5 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="3"
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          )}
                        </div>
                        <span
                          className={`font-medium ${
                            isDone
                              ? "text-green-700"
                              : isOngoing
                              ? "text-yellow-700"
                              : isNotDone
                              ? "text-red-700"
                              : "text-gray-600"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mb-3 text-xs text-gray-700">
            <strong>Summary:</strong> {grant.summary}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <a
            href={grant.link}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2 py-0.5 bg-blue-500 text-white rounded-lg text-[11px] font-semibold hover:bg-blue-600 transition-colors"
          >
            🔗 View Details
          </a>
          <button
            onClick={() => setShowEmailModal(true)}
            className="px-2 py-0.5 bg-purple-500 text-white rounded-lg text-[11px] font-semibold hover:bg-purple-600 transition-colors"
          >
            📧 Email This
          </button>
          <button
            onClick={() => {}}
            className="px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-colors bg-gray-500 text-white hover:bg-gray-600"
            disabled={true}
          >
            Generate Proposal
          </button>
        </div>

        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold">Application Status:</span>
            <select
              value={currentStatus}
              onChange={handleStatusChange}
              disabled={false}
              className={`px-2 py-1 rounded-lg text-xs font-semibold border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${currentStatusOption.color} cursor-pointer hover:shadow-md`}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-3">
              {isActiveCapture && (
                <button
                  onClick={handleNavigateToTracker}
                  className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-xs font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg flex items-center gap-1"
                  title="View in Tracker"
                >
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                    />
                  </svg>
                  Tracker
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-5">
            {grant.is_new && (
              <div className="relative inline-flex items-center gap-1">
                <span className="absolute -top-1 -right-1 text-green-400 text-xs animate-ping">
                  ✦
                </span>
                <span className="relative bg-gradient-to-r from-green-400 via-emerald-500 to-green-400 text-white px-2 py-0.5 rounded-md text-[10px] font-bold shadow-lg shadow-green-500/50 animate-pulse">
                  NEW
                </span>
                <span className="absolute -top-1 -right-1 text-green-400 text-xs animate-ping">
                  ✦
                </span>
                <span className="absolute -bottom-1 -left-1 text-emerald-400 text-[8px] animate-pulse delay-150">
                  ✦
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <EmailModal
        grant={grant}
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        showNotification={showNotification}
      />

      <EditModal
        grant={grant}
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        showNotification={showNotification}
        onGrantUpdate={onGrantUpdate}
      />

      <DeleteModal
        grant={grant}
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        showNotification={showNotification}
        onGrantDelete={onGrantDelete}
      />
    </>
  );
};

export default GrantCard;
