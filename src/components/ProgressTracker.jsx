import React, { useState, useEffect } from 'react';

const ProgressTracker = ({ isVisible }) => {
  const [progress, setProgress] = useState({
    progress_percent: 0,
    current_index: 0,
    total: 0,
    status: 'starting',
    current_url: ''
  });

  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch('http://localhost:5000/api/scraping-progress');
        const data = await response.json();
        setProgress(data);
      } catch (error) {
        console.error('Error fetching progress:', error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 mb-5 shadow-xl">
      <div className="text-center mb-5">
        <h3 className="text-lg font-bold text-blue-500 mb-2">🔍 Scanning Grant Websites</h3>
        <p className="text-gray-600">
          {progress.status === 'starting' && 'Initializing scraper...'}
          {progress.status === 'processing' && 'Discovering and analyzing funding opportunities...'}
          {progress.status === 'completed' && 'Scraping completed successfully!'}
          {progress.status === 'error' && 'An error occurred during scraping'}
        </p>
      </div>

      <div className="bg-gray-200 rounded-full h-2 mb-5">
        <div 
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress.progress_percent}%` }}
        ></div>
      </div>

      <div className="flex justify-center items-center gap-4 mb-4">
        <div className="px-3 py-1 bg-blue-100 rounded-full text-sm text-blue-600">
          Previous
        </div>
        <div className="text-blue-500">→</div>
        <div className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full text-sm font-bold">
          {progress.current_url || 'Starting...'}
        </div>
        <div className="text-blue-500">→</div>
        <div className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-500">
          Next
        </div>
      </div>

      <div className="flex justify-between text-sm text-gray-600">
        <span>{progress.current_index} / {progress.total} websites</span>
        <span>{progress.progress_percent}%</span>
      </div>
    </div>
  );
};

export default ProgressTracker;
