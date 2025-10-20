import { useState } from "react";
import { API_BASE } from "../services/api";

const EditModal = ({
  grant,
  isOpen,
  onClose,
  showNotification,
  onGrantUpdate,
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    title: grant?.title || "",
    funder: grant?.funder || "",
    category: grant?.category || "",
    sub_category: grant?.sub_category || "",
    amount: grant?.amount || "",
    geography: grant?.geography || "",
    deadline: grant?.deadline || "",
    summary: grant?.summary || "",
    link: grant?.link || "",
  });

  const handleClose = () => {
    // Reset form with current grant data
    setEditForm({
      title: grant?.title || "",
      funder: grant?.funder || "",
      category: grant?.category || "",
      sub_category: grant?.sub_category || "",
      amount: grant?.amount || "",
      geography: grant?.geography || "",
      deadline: grant?.deadline || "",
      summary: grant?.summary || "",
      link: grant?.link || "",
    });
    onClose();
  };

  const handleFormChange = (field, value) => {
    setEditForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveEdit = async () => {
    setIsUpdating(true);

    try {
      const response = await fetch(
        `${API_BASE}/opportunities/${grant.unique_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editForm),
        }
      );

      if (response.ok) {
        const updatedGrant = await response.json();
        showNotification("Grant updated successfully", "success");
        handleClose();

        // Notify parent component to refresh data
        if (onGrantUpdate) {
          onGrantUpdate(updatedGrant);
        }
      } else {
        const errorData = await response.json();
        showNotification(errorData.error || "Failed to update grant", "error");
      }
    } catch (error) {
      console.error("Error updating grant:", error);
      showNotification("An error occurred while updating grant", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-10 backdrop-blur-lg flex items-center justify-center z-[9999] overflow-hidden">
      <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] md:w-full max-w-2xl shadow-2xl max-h-[calc(100vh-1rem)] sm:max-h-[calc(100vh-2rem)] overflow-y-auto overflow-x-hidden">
        <div className="flex justify-between items-center mb-3 sm:mb-4 md:mb-6">
          <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-800">
            ✏️ Edit Grant
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-xl sm:text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-6">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Title
            </label>
            <input
              type="text"
              value={editForm.title}
              onChange={(e) => handleFormChange("title", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Funder
            </label>
            <input
              type="text"
              value={editForm.funder}
              onChange={(e) => handleFormChange("funder", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Category
            </label>
            <select
              value={editForm.category}
              onChange={(e) => handleFormChange("category", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Health">Health</option>
              <option value="Education">Education</option>
              <option value="Finance">Finance</option>
              <option value="Agriculture">Agriculture</option>
              <option value="Technology">Technology</option>
              <option value="Governance">Governance</option>
              <option value="Environment">Environment</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Sub-category
            </label>
            <select
              value={editForm.sub_category}
              onChange={(e) => handleFormChange("sub_category", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Primary health care">Primary health care</option>
              <option value="Public health and nutrition">
                Public health and nutrition
              </option>
              <option value="Health security">Health security</option>
              <option value="Systems strengthening">
                Systems strengthening
              </option>
              <option value="Gender & demand">Gender & demand</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Amount
            </label>
            <input
              type="text"
              value={editForm.amount}
              onChange={(e) => handleFormChange("amount", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Geography
            </label>
            <select
              value={editForm.geography}
              onChange={(e) => handleFormChange("geography", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="West Africa">West Africa</option>
              <option value="Central Africa">Central Africa</option>
              <option value="East Africa">East Africa</option>
              <option value="North Africa">North Africa</option>
              <option value="South Africa">South Africa</option>
              <option value="Pan Africa">Pan Africa</option>
              <option value="Global">Global</option>
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Deadline
            </label>
            <input
              type="date"
              value={editForm.deadline}
              onChange={(e) => handleFormChange("deadline", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
              Link
            </label>
            <input
              type="url"
              value={editForm.link}
              onChange={(e) => handleFormChange("link", e.target.value)}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mb-3 sm:mb-4 md:mb-6">
          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5 md:mb-2">
            Summary
          </label>
          <textarea
            value={editForm.summary}
            onChange={(e) => handleFormChange("summary", e.target.value)}
            rows="3"
            className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm md:text-base bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            disabled={isUpdating}
          >
            Cancel
          </button>
          <button
            onClick={handleSaveEdit}
            className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm md:text-base bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            disabled={isUpdating}
          >
            {isUpdating ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
