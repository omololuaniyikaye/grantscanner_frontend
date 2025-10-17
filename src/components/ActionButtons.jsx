import React from "react";
import { useContext } from "react";
import { ActionsContext } from "../contexts/ActionsContexts";
import {
  RefreshCcw,
  Mail,
  MailQuestionMark,
  ChartSpline,
  Sheet,
} from "lucide-react";

export default function () {
  const {
    handleRefresh,
    handleSendEmail,
    handleDownloadExcel,
    handleSendCustomEmail,
    setShowReport,
    isScrapingActive,
    loading,
  } = useContext(ActionsContext);

  return (
    <div className="">
      {/* --- ACTION BUTTONS --- */}
      <div className="flex flex-col md:flex-row md:justify-center md:items-center gap-3 my-6">
        <button
          onClick={handleRefresh}
          disabled={isScrapingActive || loading}
          className={`px-5 py-3 text-white rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
            isScrapingActive || loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-green-500 to-green-600 hover:shadow-lg hover:scale-105"
          }`}
        >
          {isScrapingActive ? (
            <>
              <div className="animate-spin">
                <RefreshCcw />
              </div>
              Scraping...
            </>
          ) : loading ? (
            <>
              <div className="animate-spin">
                <RefreshCcw />
              </div>
              Starting...
            </>
          ) : (
            <>
              <RefreshCcw /> Run Scanner
            </>
          )}
        </button>

        <button
          onClick={handleSendEmail}
          className="px-5 py-3 flex items-center justify-center gap-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
        >
          <Mail /> Send Email Alert
        </button>

        <button
          onClick={handleSendCustomEmail}
          className="px-5 py-3 flex items-center justify-center gap-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
        >
          <MailQuestionMark /> Send Custom Email
        </button>

        <button
          onClick={handleDownloadExcel}
          className="px-5 py-3 flex items-center justify-center gap-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
        >
          <Sheet /> Download Excel
        </button>

        <button
          onClick={() => setShowReport(true)}
          className="px-5 py-3 flex items-center justify-center gap-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
        >
          <ChartSpline /> Quarterly Report
        </button>
      </div>
    </div>
  );
}
