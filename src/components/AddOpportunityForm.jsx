import { useState } from "react";
import * as XLSX from "xlsx";

const AddOpportunityForm = ({ isOpen, onClose, onSubmit }) => {
  const [activeTab, setActiveTab] = useState("single");
  const [formData, setFormData] = useState({
    title: "",
    funder: "",
    deadline: "",
    amount: "",
    geography: "",
    summary: "",
    link: "",
    category: "",
    sub_category: "",
    status: "not-applied",
  });
  const [excelFile, setExcelFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      const response = await fetch(
        `${window.API_BASE || ""}/opportunities/add`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      if (response.ok) {
        onSubmit();
        setFormData({
          title: "",
          funder: "",
          deadline: "",
          amount: "",
          geography: "",
          summary: "",
          link: "",
          category: "",
          sub_category: "",
          status: "not-applied",
        });
        onClose();
      }
    } catch (error) {
      console.error("Error adding opportunity:", error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.match(/\.(xlsx|xls)$/)) {
        setUploadStatus("Please upload an Excel file (.xlsx or .xls)");
        setExcelFile(null);
        return;
      }
      setExcelFile(file);
      setUploadStatus("");
    }
  };

  const handleBulkUpload = async () => {
    if (!excelFile) {
      setUploadStatus("Please select a file first");
      return;
    }

    setIsProcessing(true);
    setUploadStatus("Processing file...");

    try {
      const data = await excelFile.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        setUploadStatus("No data found in the Excel file");
        setIsProcessing(false);
        return;
      }

      const opportunities = jsonData.map((row) => ({
        title: row.title || row.Title || "",
        funder: row.funder || row.Funder || "",
        deadline: row.deadline || row.Deadline || "",
        amount: row.amount || row.Amount || "",
        geography: row.geography || row.Geography || "",
        summary: row.summary || row.Summary || "",
        link: row.link || row.Link || "",
        category: row.category || row.Category || "",
        sub_category: row.sub_category || row["Sub Category"] || "",
        status: row.status || row.Status || "not-applied",
      }));

      const response = await fetch(
        `${window.API_BASE || ""}/opportunities/bulk-add`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ opportunities }),
        }
      );

      if (response.ok) {
        setUploadStatus(
          `Successfully uploaded ${opportunities.length} opportunities!`
        );
        setTimeout(() => {
          onSubmit();
          setExcelFile(null);
          setUploadStatus("");
          onClose();
        }, 1500);
      } else {
        setUploadStatus("Error uploading opportunities. Please try again.");
      }
    } catch (error) {
      console.error("Error processing Excel file:", error);
      setUploadStatus("Error processing file. Please check the format.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 max-w-lg w-full mx-4 overflow-hidden shadow-2xl border border-white/20">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-1">
              Add New Opportunity
            </h3>
            <p className="text-gray-600 text-sm">
              Add opportunities individually or in bulk
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all duration-200 hover:scale-110"
          >
            <span className="text-gray-600 text-xl">×</span>
          </button>
        </div>

        <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("single")}
            className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-all duration-200 ${
              activeTab === "single"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Single Upload
          </button>
          <button
            onClick={() => setActiveTab("bulk")}
            className={`flex-1 py-2.5 px-4 rounded-lg font-medium transition-all duration-200 ${
              activeTab === "bulk"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Bulk Upload
          </button>
        </div>

        {activeTab === "single" ? (
          <>
            <div
              className="overflow-y-auto max-h-[calc(85vh-250px)] pr-2 -mr-2"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              <style
                dangerouslySetInnerHTML={{
                  __html: `
                .scroll-container::-webkit-scrollbar {
                  display: none;
                }
              `,
                }}
              />

              <div className="space-y-4 p-3 scroll-container">
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Grant Title"
                  className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500"
                  required
                />

                <input
                  name="funder"
                  value={formData.funder}
                  onChange={handleChange}
                  placeholder="Funding Organization"
                  className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500"
                  required
                />

                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    placeholder="Deadline"
                    className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500"
                  />
                  <input
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="Grant Amount"
                    className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500"
                  />
                </div>

                <div className="relative">
                  <select
                    name="geography"
                    value={formData.geography}
                    onChange={handleChange}
                    className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-gray-700 appearance-none cursor-pointer"
                  >
                    <option value="" disabled>
                      Select Geographic Region
                    </option>
                    <option value="West Africa">West Africa</option>
                    <option value="East Africa">East Africa</option>
                    <option value="North Africa">North Africa</option>
                    <option value="South Africa">South Africa</option>
                    <option value="Central Africa">Central Africa</option>
                    <option value="Pan Africa">Pan Africa</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                    <svg
                      className="w-4 h-4 text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>

                <textarea
                  name="summary"
                  value={formData.summary}
                  onChange={handleChange}
                  placeholder="Brief description of the opportunity..."
                  rows="3"
                  className="w-full p-4 pl-5 pt-4 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500 resize-none"
                />

                <input
                  name="link"
                  value={formData.link}
                  onChange={handleChange}
                  placeholder="Application Link (https://...)"
                  className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-500"
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full p-4 pl-5 border border-gray-200 rounded-xl text-sm bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-gray-700 appearance-none cursor-pointer"
                    >
                      <option value="" disabled>
                        Select Category
                      </option>
                      <option value="Health">Health</option>
                      <option value="Education">Education</option>
                      <option value="Finance">Finance</option>
                      <option value="Agriculture">Agriculture</option>
                      <option value="Others">Others</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg
                        className="w-4 h-4 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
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
                      <option value="" disabled>
                        Select Sub Category
                      </option>
                      <option value="Primary health care">
                        Primary health care
                      </option>
                      <option value="Public health and nutrition">
                        Public health and nutrition
                      </option>
                      <option value="Health security">Health security</option>
                      <option value="Systems strengthening">
                        Systems strengthening
                      </option>
                      <option value="Gender & demand">Gender & demand</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg
                        className="w-4 h-4 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-6 mt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                Add Opportunity
              </button>
            </div>
          </>
        ) : (
          <>
            <div
              className="overflow-y-auto max-h-[calc(85vh-250px)] pr-2 -mr-2"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              <style
                dangerouslySetInnerHTML={{
                  __html: `
                .scroll-container::-webkit-scrollbar {
                  display: none;
                }
              `,
                }}
              />
              <div className="space-y-6 py-8">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                    <svg
                      className="w-8 h-8 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">
                    Upload Excel File
                  </h4>
                  <p className="text-sm text-gray-600 mb-6">
                    Upload an Excel file (.xlsx or .xls) with your opportunities
                    data
                  </p>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 transition-all duration-200">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                    id="excel-upload"
                  />
                  <label
                    htmlFor="excel-upload"
                    className="cursor-pointer block"
                  >
                    <div className="flex flex-col items-center">
                      <svg
                        className="w-12 h-12 text-gray-400 mb-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <p className="text-sm text-gray-600 mb-1">
                        {excelFile
                          ? excelFile.name
                          : "Click to browse or drag and drop"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Excel files only (.xlsx, .xls)
                      </p>
                    </div>
                  </label>
                </div>

                {uploadStatus && (
                  <div
                    className={`p-4 rounded-xl text-sm ${
                      uploadStatus.includes("Success")
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : uploadStatus.includes("Error") ||
                          uploadStatus.includes("Please")
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {uploadStatus}
                  </div>
                )}

                <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-600">
                  <p className="font-semibold mb-2">
                    Excel Format Requirements:
                  </p>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>
                      Columns: title, funder, deadline, amount, geography,
                      summary, link, category, sub_category
                    </li>
                    <li>First row should contain column headers</li>
                    <li>
                      All subsequent rows will be imported as opportunities
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkUpload}
                disabled={!excelFile || isProcessing}
                className={`flex-1 py-3 px-6 rounded-xl transition-all duration-200 font-medium shadow-lg ${
                  !excelFile || isProcessing
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 hover:shadow-xl transform hover:scale-105"
                }`}
              >
                {isProcessing ? "Processing..." : "Upload File"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AddOpportunityForm;
