import { useState } from "react";
import LoadingSpinner from "./LoadingSpinner";
import GrantCard from "./GrantCard";
import AddOpportunityForm from "./AddOpportunityForm";
import { PackageOpen, Plus, RotateCw } from "lucide-react";

const GrantSection = ({
  loading,
  filteredGrants,
  handleSendEmail,
  showNotification,
  loadOpportunities,
  handleStatusUpdate,
  onGrantUpdate,
  onGrantDelete,
  onTrackerClick,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddOpportunity = () => {
    // Refresh your grants list here
    loadOpportunities();
    setShowAddForm(false);
    console.log("Opportunity added successfully");
  };

  return (
    <>
      <div className="mt-2 bg-white/95 backdrop-blur-md px-5 py-2">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <div className="bg-black/10 p-2 rounded-full">
              <PackageOpen className="w-5 h-5" />
            </div>
            <h2 className="text-[18px] font-bold text-gray-800 ">
              <span>Grant Opportunities</span>
            </h2>
          </div>
          <div className="flex items-center  gap-2">
            <button
              onClick={() => loadOpportunities()}
              className="flex text-xs gap-2 items-center bg-blue-500 text-white px-2 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
              disabled={loading}
            >
              <RotateCw
                className={loading ? `animate-spin w-3 h-3` : `w-3 h-3`}
              />{" "}
              Refresh
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex text-xs gap-2 items-center bg-green-500 text-white px-2 py-2 rounded-lg hover:bg-green-600 transition-colors font-semibold"
            >
              <Plus className="w-3 h-3" /> Add New
            </button>
          </div>
        </div>

        <LoadingSpinner
          visible={loading}
          message="Loading grant opportunities..."
        />
        <div className="max-h-[80vh] overflow-y-auto pr-2">
          {filteredGrants.length === 0 && !loading ? (
            <p className="text-center text-gray-600 py-10">
              No Grants Right Now.
            </p>
          ) : (
            filteredGrants.map((grant) => (
              <GrantCard
                key={grant.id}
                grant={grant}
                showNotification={showNotification}
                handleStatusUpdate={handleStatusUpdate}
                onGrantUpdate={onGrantUpdate}
                onGrantDelete={onGrantDelete}
                onTrackerClick={onTrackerClick}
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

export default GrantSection;
