const ScrapingProgress = ({ progress, onCancel, isCancelling }) => {
  const getWebsiteName = (url) => {
    if (!url || url === "Completed") return url;
    try {
      const domain = new URL(url).hostname.replace("www.", "");
      return domain.length > 30 ? domain.substring(0, 30) + "..." : domain;
    } catch {
      return url.length > 30 ? url.substring(0, 30) + "..." : url;
    }
  };

  const getStatusMessage = () => {
    switch (progress.status) {
      case "starting":
        return "Initializing web scraper...";
      case "processing":
        return "Discovering and analyzing funding opportunities...";
      case "completed":
        return "Scraping completed successfully!";
      case "error":
        return `Error: ${
          progress.error || "An error occurred during scraping"
        }`;
      default:
        return "Processing...";
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md p-6 mb-5 shadow-xl w-[90%] sm:w-[96%] mx-auto rounded-2xl">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            🔍 Scanning Grant Websites
          </h3>
          <p className="text-gray-600 mt-1">{getStatusMessage()}</p>
        </div>

        {progress.status !== "completed" && progress.status !== "error" && (
          <button
            onClick={onCancel}
            disabled={isCancelling}
            className={`mr-5 px-4 py-2 text-white rounded-full font-semibold transition-all duration-300 flex items-center gap-2 ${
              isCancelling
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-red-500 to-red-600 hover:shadow-lg hover:transform hover:scale-105"
            }`}
          >
            {isCancelling ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                Cancelling...
              </>
            ) : (
              <>⛔️ Cancel</>
            )}
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress.progress_percent || 0}%` }}
          ></div>
        </div>
      </div>

      {/* Website Progress Flow */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center mb-4">
        {/* Previous Website */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Previous</div>
          <div className="bg-green-100 text-green-800 px-3 py-2 rounded-lg text-sm font-medium min-h-[40px] flex items-center justify-center">
            {progress.current_index > 0 ? "✅ Completed" : "None"}
          </div>
        </div>

        {/* Arrow */}
        <div className="text-center text-gray-400 text-xl hidden md:block">
          →
        </div>

        {/* Current Website */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Current</div>
          <div className="bg-blue-100 text-blue-800 px-3 py-2 rounded-lg text-sm font-medium min-h-[40px] flex items-center justify-center animate-pulse">
            {progress.current_url ? (
              <span className="flex items-center gap-1">
                🔄 {getWebsiteName(progress.current_url)}
              </span>
            ) : progress.status === "completed" ? (
              "✅ Done"
            ) : (
              "⏳ Starting..."
            )}
          </div>
        </div>

        {/* Arrow */}
        <div className="text-center text-gray-400 text-xl hidden md:block">
          →
        </div>

        {/* Next/Remaining */}
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Remaining</div>
          <div className="bg-gray-100 text-gray-600 px-3 py-2 rounded-lg text-sm font-medium min-h-[40px] flex items-center justify-center">
            {progress.total - progress.current_index > 0
              ? `${progress.total - progress.current_index} left`
              : "None"}
          </div>
        </div>
      </div>

      {/* Progress Stats */}
      <div className="flex justify-between items-center text-sm">
        <span className="text-gray-600">
          <strong>{progress.current_index || 0}</strong> of{" "}
          <strong>{progress.total || 0}</strong> websites processed
        </span>
        <span className="text-blue-600 font-bold">
          {progress.progress_percent || 0}% Complete
        </span>
      </div>

      {/* Status-specific messages */}
      {progress.status === "error" && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-red-700 text-sm">
            ❌ Scraping failed. Please try again or contact support if the issue
            persists.
          </div>
        </div>
      )}

      {progress.status === "completed" && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="text-green-700 text-sm">
            ✅ Scraping completed successfully! The data has been refreshed.
          </div>
        </div>
      )}
    </div>
  );
};

export default ScrapingProgress;
