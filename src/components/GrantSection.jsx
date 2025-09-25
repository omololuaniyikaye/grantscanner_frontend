import { useState } from "react";
import LoadingSpinner from './LoadingSpinner';
import GrantCard from "./GrantCard";
import AddOpportunityForm from "./AddOpportunityForm";

const GrantSection = (
    {
        loading,
        filteredGrants,
        handleSendEmail,
        showNotification,
        loadOpportunities,
        handleStatusUpdate,
        onGrantUpdate,
        onGrantDelete
    }
) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddOpportunity = () => {
    // Refresh your grants list here
    loadOpportunities()
    setShowAddForm(false)
    console.log('Opportunity added successfully');
  };

  return (
    <>
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 shadow-xl">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-gray-800">💼 Grant Opportunities</h2>
          <div className="flex gap-2">
            <button 
              onClick={() => loadOpportunities()}
              className="bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
              disabled={loading}
            >
              🔄 Refresh
            </button>
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold"
            >
              ➕ Add New
            </button>
          </div>
        </div>
        
        <LoadingSpinner visible={loading} message="Loading grant opportunities..." />
        <div className="max-h-[80vh] overflow-y-auto pr-2">
          {filteredGrants.length === 0 && !loading ? (
            <p className="text-center text-gray-600 py-10">No Grants Right Now.</p>
          ) : (
            filteredGrants.map(grant => (
              <GrantCard
                key={grant.id}
                grant={grant}
                showNotification={showNotification}
                handleStatusUpdate={handleStatusUpdate}
                onGrantUpdate={onGrantUpdate}
                onGrantDelete={onGrantDelete}
              />
            ))
          )}
        </div>
      </div>

      <AddOpportunityForm 
        isOpen={showAddForm}
        onClose={() => setShowAddForm(false)}
        onSubmit={handleAddOpportunity}
        onStatusUpdate={handleStatusUpdate}
      />
    </>
  );
};

export default GrantSection