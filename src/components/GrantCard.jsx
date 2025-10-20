import { useState } from "react";
import { API_BASE } from "../services/api";
import EmailModal from "./EmailModal";
import EditModal from "./EditModal";
import DeleteModal from "./DeleteModal";

const GrantCard = ({
  grant,
  handleStatusUpdate,
  showNotification,
  onGrantUpdate,
  onGrantDelete,
}) => {
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  // ✅ New state for "Active Capture"
  const [isActiveCapture, setIsActiveCapture] = useState(
    grant.active_capture || false
  );

  // to handle active capture
  const handleActiveCaptureChange = async (e) => {
    const newValue = e.target.checked;
    setIsActiveCapture(newValue);

    try {
      const response = await fetch(
        `${API_BASE}/opportunities/${grant.unique_id}/capture`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ active_capture: newValue }),
        }
      );

      if (!response.ok) throw new Error("Failed to update capture state");

      showNotification(
        newValue
          ? "✅ Grant marked as Active Capture"
          : "❎ Grant removed from Active Capture",
        "success"
      );
    } catch (error) {
      console.error(error);
      showNotification("Error updating capture state", "error");
      setIsActiveCapture(!newValue); // revert UI on failure
    }
  };

  const getDeadlineInfo = (deadline) => {
    if (!deadline)
      return { daysUntil: null, deadlineClass: "", display: "Unknown" };

    const deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      return { daysUntil: null, deadlineClass: "", display: deadline };
    }

    // ✅ Calculate days until deadline
    const today = new Date();
    const daysUntil = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

    // ✅ Choose color based on urgency
    let deadlineClass = "text-green-600";
    if (daysUntil <= 7) deadlineClass = "text-red-600";
    else if (daysUntil <= 30) deadlineClass = "text-yellow-600";

    // ✅ Format the date like "12 Oct 2025"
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

  // Get current status or default to 'not-applied'
  const init_status =
    grant.status || (grant.applied ? "applied" : "not-applied");
  const [currentStatus, setCurrentStatus] = useState(init_status);

  // Use the actual grant.status for card styling, not the local state
  const actualStatus =
    grant.status || (grant.applied ? "applied" : "not-applied");
  const currentStatusOption =
    statusOptions.find((option) => option.value === currentStatus) ||
    statusOptions[0];
  const cardStatusOption =
    statusOptions.find((option) => option.value === actualStatus) ||
    statusOptions[0];

  // Determine card styling based ONLY on grant.status
  const getCardStyling = () => {
    // Always use the grant.status to determine card color
    return cardStatusOption.cardColor;
  };

  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;

    try {
      // Call the API to update status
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
          <h3 className="font-semibold text-gray-800 text-base">
            {grant.title}
          </h3>
          <div className="flex items-center gap-1.5">
            {/* ✅ Active Capture Checkbox */}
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

            {/* Edit Button */}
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

            {/* Delete Button */}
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

        {/* Card-style badges for key info - glassy effect */}
        <div className="flex flex-wrap justify-left gap-2 mb-2">
          {/* Important info as glassy badges with titles - inverted pyramid layout */}
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 shadow-md px-3 py-1.5 rounded-full text-center">
            <div className="text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
              Amount
            </div>
            <div className="text-green-800 text-xs font-semibold flex items-center justify-center gap-1">
              <span>💵</span>
              {grant.amount && grant.amount.length > 0
                ? (() => {
                    // Extract numbers from the string
                    const numbers = grant.amount.match(/\d+/g);
                    if (numbers) {
                      // Format each number with commas and replace in original string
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

        {/* Secondary info as mini glass badges with titles - centered pyramid style */}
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
        <div className="mb-3 text-xs text-gray-700">
          <strong>Summary:</strong> {grant.summary}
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
            className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-colors ${"bg-gray-500 text-white hover:bg-gray-600"}`}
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
              className={`px-2 py-1 rounded-lg text-xs font-semibold border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${`${currentStatusOption.color} cursor-pointer hover:shadow-md`}`}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            {grant.is_new && (
              <div className="relative inline-flex items-center gap-1">
                <span className="absolute -top-1 -right-1 text-green-400 text-xs animate-ping">
                  ✦
                </span>
                <span className="relative bg-gradient-to-r from-green-400 via-emerald-500 to-green-400 text-white px-2 py-0.5 rounded-md text-[10px] font-bold shadow-lg shadow-green-500/50 animate-pulse">
                  NEW
                </span>
                {/* Sparkle effects */}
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

      {/* Modals */}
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
