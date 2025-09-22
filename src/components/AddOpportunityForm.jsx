import { useState } from 'react';
import { API_BASE } from '../services/api';
const AddOpportunityForm = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    funder: '',
    deadline: '',
    amount: '',
    geography: '',
    summary: '',
    link: '',
    category: '',
    sub_category: '',
    status: 'not-applied'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE}/opportunities/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        onSubmit();
        setFormData({
          title: '',
          funder: '',
          deadline: '',
          amount: '',
          geography: '',
          summary: '',
          link: '',
          category: '',
          sub_category: '',
          status: 'not-applied'
        });
        onClose();
      }
    } catch (error) {
      console.error('Error adding opportunity:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
  <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 max-w-lg w-full mx-4 max-h-[85vh] overflow-hidden shadow-2xl border border-white/20">
    {/* Header with close button */}
    <div className="flex justify-between items-center mb-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-800 mb-1">Add New Opportunity</h3>
        <p className="text-gray-600 text-sm">Fill in the details for your new grant opportunity</p>
      </div>
      <button 
        onClick={onClose}
        className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all duration-200 hover:scale-110"
      >
        <span className="text-gray-600 text-xl">×</span>
      </button>
    </div>

    {/* Scrollable form container with hidden scrollbar */}
    <div className="overflow-y-auto max-h-[calc(85vh-200px)] pr-2 -mr-2" style={{scrollbarWidth: 'none', msOverflowStyle: 'none'}}>
      <style jsx>{`
        div::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      
      <form onSubmit={handleSubmit} className="space-y-4 p-3">
        {/* Title */}
        <div className="relative">
          <input 
            name="title" 
            value={formData.title} 
            onChange={handleChange} 
            placeholder="Grant Title" 
            className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500" 
            required 
          />
        </div>

        {/* Funder */}
        <div className="relative">
          <input 
            name="funder" 
            value={formData.funder} 
            onChange={handleChange} 
            placeholder="Funding Organization" 
            className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500" 
            required 
          />
        </div>

        {/* Two-column grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <input 
              name="deadline" 
              value={formData.deadline} 
              onChange={handleChange} 
              placeholder="Deadline" 
              className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500" 
            />
          </div>
          <div className="relative">
            <input 
              name="amount" 
              value={formData.amount} 
              onChange={handleChange} 
              placeholder="Grant Amount" 
              className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500" 
            />
          </div>
        </div>

        {/* Geography */}

<div className="relative">
  <select 
    name="geography" 
    value={formData.geography} 
    onChange={handleChange} 
    className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-gray-700 appearance-none cursor-pointer" 
  >
    <option value="" disabled className="text-gray-500">Select Geographic Region</option>
    <option value="West Africa">West Africa</option>
    <option value="East Africa">East Africa</option>
    <option value="North Africa">North Africa</option>
    <option value="South Africa">South Africa</option>
    <option value="Central Africa">Central Africa</option>
    <option value="Pan Africa">Pan Africa</option>
  </select>
  {/* Dropdown arrow */}
  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  </div>
</div>

        {/* Summary */}
        <div className="relative">
          <textarea 
            name="summary" 
            value={formData.summary} 
            onChange={handleChange} 
            placeholder="Brief description of the opportunity..." 
            rows="3"
            className="w-full p-4 pl-5 pt-4 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500 resize-none" 
          />
        </div>

        {/* Link */}
        <div className="relative">
          <input 
            name="link" 
            value={formData.link} 
            onChange={handleChange} 
            placeholder="Application Link (https://...)" 
            className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500" 
          />
        </div>

        {/* Two-column grid for categories */}
        <div className="grid grid-cols-2 gap-4">
  <div className="relative">
    <select 
      name="category" 
      value={formData.category} 
      onChange={handleChange} 
      className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-gray-700 appearance-none cursor-pointer" 
    >
      <option value="" disabled className="text-gray-500">Select Category</option>
      <option value="Health">Health</option>
      <option value="Education">Education</option>
      <option value="Finance">Finance</option>
      <option value="Agriculture">Agriculture</option>
      <option value="Others">Others</option>
    </select>
    {/* Dropdown arrow */}
    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
  
  <div className="relative">
    <select 
      name="sub_category" 
      value={formData.sub_category} 
      onChange={handleChange} 
      className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-gray-700 appearance-none cursor-pointer" 
    >
      <option value="" disabled className="text-gray-500">Select Sub Category</option>
      <option value="Primary health care">Primary health care</option>
      <option value="Public health and nutrition">Public health and nutrition</option>
      <option value="Health security">Health security</option>
      <option value="Systems strengthening">Systems strengthening</option>
      <option value="Gender & demand">Gender & demand</option>
    </select>
    {/* Dropdown arrow */}
    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
</div>
      </form>
    </div>

    {/* Action buttons */}
    <div className="flex gap-3 pt-6 mt-6 border-t border-gray-200">
      <button 
        type="button" 
        onClick={onClose} 
        className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
      >
        Cancel
      </button>
      <button 
        type="submit" 
        onClick={handleSubmit}
        className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
      >
        Add Opportunity
      </button>
    </div>
  </div>
</div>
  );
};

export default AddOpportunityForm;