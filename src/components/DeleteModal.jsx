import { useState } from "react";
import { API_BASE } from "../services/api";

const DeleteModal = ({ grant, isOpen, onClose, showNotification, onGrantDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    
    try {
      const response = await fetch(`${API_BASE}/opportunities/${grant.unique_id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        showNotification('Grant deleted successfully', 'success');
        onClose();
        
        // Notify parent component to remove grant from list
        if (onGrantDelete) {
          onGrantDelete(grant.unique_id);
        }
      } else {
        const errorData = await response.json();
        showNotification(errorData.error || 'Failed to delete grant', 'error');
      }
    } catch (error) {
      console.error('Error deleting grant:', error);
      showNotification('An error occurred while deleting grant', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 rounded-2xl bg-black bg-opacity-10 backdrop-blur-lg flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-red-600">🗑️ Delete Grant</h3>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          >
            ×
          </button>
        </div>
        
        <div className="mb-6">
          <p className="text-gray-700 mb-2">
            Are you sure you want to delete this grant?
          </p>
          <p className="text-sm font-semibold text-gray-900 bg-gray-100 p-2 rounded">
            {grant.title}
          </p>
          <p className="text-sm text-red-600 mt-2">
            This action cannot be undone.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Grant'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;