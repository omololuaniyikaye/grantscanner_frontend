// Utility functions for managing tracker data in localStorage

const STORAGE_KEY = "grant_tracker_data";

/**
 * Get tracker data for all grants
 * @returns {Object} Object with grant IDs as keys
 */
export const getTrackerData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error("Error reading tracker data:", error);
    return {};
  }
};

/**
 * Get tracker data for a specific grant
 * @param {string} grantId - Unique grant identifier
 * @returns {Object} Tracker data for the grant
 */
export const getGrantTrackerData = (grantId) => {
  const allData = getTrackerData();
  return (
    allData[grantId] || {
      principal: "",
      manager: "",
      research: "Not due",
      proposal: "Not due",
      proposal_deadline: "",
      proposal_review: "Not due",
      proposal_review_deadline: "",
    }
  );
};

/**
 * Save tracker data for a specific grant
 * @param {string} grantId - Unique grant identifier
 * @param {Object} data - Tracker data to save
 */
export const saveGrantTrackerData = (grantId, data) => {
  try {
    const allData = getTrackerData();
    allData[grantId] = {
      ...allData[grantId],
      ...data,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (error) {
    console.error("Error saving tracker data:", error);
  }
};

/**
 * Delete tracker data for a specific grant
 * @param {string} grantId - Unique grant identifier
 */
export const deleteGrantTrackerData = (grantId) => {
  try {
    const allData = getTrackerData();
    delete allData[grantId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (error) {
    console.error("Error deleting tracker data:", error);
  }
};

/**
 * Clear all tracker data
 */
export const clearAllTrackerData = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing tracker data:", error);
  }
};

// ===== FUTURE API INTEGRATION PLACEHOLDERS =====

/**
 * [FUTURE] Fetch active capture grants from API
 * @returns {Promise<Array>} Array of active capture grants
 */
export const fetchActiveCaptureGrants = async () => {
  // TODO: Replace with actual API call
  // const response = await fetch(`${API_BASE}/active-captures`);
  // if (!response.ok) throw new Error('Failed to fetch active captures');
  // return response.json();

  throw new Error("API endpoint not yet implemented");
};

/**
 * [FUTURE] Save tracker data to API
 * @param {string} grantId - Unique grant identifier
 * @param {Object} data - Tracker data to save
 * @returns {Promise<Object>} Saved data from server
 */
export const saveTrackerDataToAPI = async (grantId, data) => {
  // TODO: Replace with actual API call
  // const response = await fetch(`${API_BASE}/active-captures/${grantId}/tracker`, {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(data)
  // });
  // if (!response.ok) throw new Error('Failed to save tracker data');
  // return response.json();

  throw new Error("API endpoint not yet implemented");
};

/**
 * [FUTURE] Fetch tracker data from API
 * @param {string} grantId - Unique grant identifier
 * @returns {Promise<Object>} Tracker data from server
 */
export const fetchTrackerDataFromAPI = async (grantId) => {
  // TODO: Replace with actual API call
  // const response = await fetch(`${API_BASE}/active-captures/${grantId}/tracker`);
  // if (!response.ok) throw new Error('Failed to fetch tracker data');
  // return response.json();

  throw new Error("API endpoint not yet implemented");
};
