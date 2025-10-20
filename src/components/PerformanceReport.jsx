import React, { useState, useRef, useEffect } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";

import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const PerformanceReport = ({
  isOpen,
  setIsOpen,
  loadReport,
  noReportAvailable,
  reportData,
  loading,
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [drilldownCategory, setDrilldownCategory] = useState(null);
  const [subcategoryData, setSubcategoryData] = useState(null);

  // Add these new state variables
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });

  // Add this new function to load report with custom dates
  const loadReportWithCustomDates = async () => {
    if (loadReport && dateRange.startDate && dateRange.endDate) {
      await loadReport(dateRange.startDate, dateRange.endDate);
    }
  };

  useEffect(() => {
    if (isOpen && !reportData && !loading) {
      loadReport();
    }
  }, [isOpen]);

  // Update date range when reportData changes
  useEffect(() => {
    if (reportData?.report_period) {
      setDateRange({
        startDate: reportData.report_period.start_date,
        endDate: reportData.report_period.end_date,
      });
    }
  }, [reportData]);

  // Chart refs for PDF export
  const overviewChartRef = useRef();
  const categoryChartRef = useRef();
  const winRateChartRef = useRef();
  const amountChartRef = useRef();

  if (!reportData) {
    return (
      <>
        {isOpen ? (
          <div
            className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm ${
              isOpen ? "block" : "hidden"
            }`}
          >
            <div className="bg-white rounded-2xl shadow-2xl p-8 mx-4 max-w-md w-full relative">
              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ×
              </button>

              {/* Content */}
              <div className="text-center pt-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  No Report Available Yet
                </h2>
                <p className="text-gray-600 mb-6">
                  No won grants to analyze at this time.
                </p>

                <button
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        ) : (
          <></>
        )}
      </>
    );
  } else {
    // Enhanced PDF export with chart images
    const exportToPDF = async () => {
      if (!jsPDF) {
        alert(
          "PDF export library not loaded. Please add jsPDF to your project."
        );
        return;
      }

      const doc = new jsPDF("p", "mm", "a4");
      const {
        overall_performance,
        category_breakdown,
        report_period,
        patterns_analysis,
      } = reportData;

      // Helper function to capture chart images
      const captureChartImage = (chartRef) => {
        if (chartRef?.current?.canvas) {
          try {
            const canvas = chartRef.current.canvas;
            const tempCanvas = document.createElement("canvas");
            const ctx = tempCanvas.getContext("2d");
            tempCanvas.width = canvas.width * 2;
            tempCanvas.height = canvas.height * 2;
            ctx.scale(2, 2);
            ctx.drawImage(canvas, 0, 0);
            return tempCanvas.toDataURL("image/png", 1.0);
          } catch (error) {
            console.warn("Could not capture chart:", error);
            return null;
          }
        }
        return null;
      };

      // Professional muted color palette
      const colors = {
        primary: [51, 51, 51], // Dark gray
        secondary: [102, 102, 102], // Medium gray
        accent: [37, 99, 235], // Blue for highlights
        success: [22, 163, 74], // Green
        warning: [202, 138, 4], // Amber
        danger: [220, 38, 38], // Red
        light: [249, 250, 251], // Light gray background
        border: [229, 231, 235], // Border gray
      };

      // Standard margins and spacing
      const margin = {
        left: 20,
        right: 20,
        top: 20,
        bottom: 20,
      };
      const pageWidth = 210;
      const contentWidth = pageWidth - margin.left - margin.right;
      const sectionSpacing = 8;
      const subsectionSpacing = 6;

      // Professional header
      const addHeader = () => {
        // Simple title without colored background
        doc.setTextColor(
          colors.primary[0],
          colors.primary[1],
          colors.primary[2]
        );
        doc.setFontSize(18);
        doc.setFont("helvetica", "bold");
        doc.text("Grant Performance Analytics Report", margin.left, margin.top);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(
          colors.secondary[0],
          colors.secondary[1],
          colors.secondary[2]
        );
        doc.text(
          `Reporting Period: ${report_period.start_date} to ${report_period.end_date}`,
          margin.left,
          margin.top + 7
        );
        doc.text(
          `Generated: ${new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}`,
          margin.left,
          margin.top + 12
        );

        // Simple horizontal line
        doc.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
        doc.setLineWidth(0.5);
        doc.line(
          margin.left,
          margin.top + 16,
          pageWidth - margin.right,
          margin.top + 16
        );
      };

      // Simple footer
      const addFooter = (pageNum, totalPages) => {
        const footerY = 287;
        doc.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
        doc.setLineWidth(0.3);
        doc.line(
          margin.left,
          footerY - 5,
          pageWidth - margin.right,
          footerY - 5
        );

        doc.setTextColor(
          colors.secondary[0],
          colors.secondary[1],
          colors.secondary[2]
        );
        doc.setFontSize(8);
        doc.text("Confidential", margin.left, footerY);
        doc.text(
          `Page ${pageNum} of ${totalPages}`,
          pageWidth - margin.right,
          footerY,
          { align: "right" }
        );
      };

      // Section header helper
      const addSectionHeader = (title, yPos) => {
        doc.setTextColor(
          colors.primary[0],
          colors.primary[1],
          colors.primary[2]
        );
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text(title, margin.left, yPos);

        // Subtle underline
        doc.setDrawColor(colors.accent[0], colors.accent[1], colors.accent[2]);
        doc.setLineWidth(0.5);
        doc.line(margin.left, yPos + 2, margin.left + 50, yPos + 2);

        return yPos + 2 + sectionSpacing;
      };

      // Start document
      addHeader();
      let yPos = margin.top + 25;

      // Executive Summary
      yPos = addSectionHeader("EXECUTIVE SUMMARY", yPos);

      // Key metrics in clean grid (3x2)
      const metrics = [
        {
          label: "Opportunities Identified",
          value: overall_performance.total_scraped.toLocaleString(),
        },
        {
          label: "Applications Submitted",
          value: overall_performance.total_applied.toLocaleString(),
        },
        {
          label: "Successful Awards",
          value: overall_performance.total_won.toLocaleString(),
        },
        {
          label: "Success Rate",
          value: `${overall_performance.win_rate.toFixed(1)}%`,
        },
        {
          label: "Application Rate",
          value: `${overall_performance.application_rate.toFixed(1)}%`,
        },
        {
          label: "Average Grant Value",
          value: patterns_analysis.amount_analysis?.average_amount
            ? `$${patterns_analysis.amount_analysis.average_amount.toLocaleString()}`
            : "N/A",
        },
      ];

      // Metrics cards with minimal styling
      const cardWidth = 55;
      const cardHeight = 20;
      const cardSpacing = 5;

      for (let i = 0; i < metrics.length; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = margin.left + col * (cardWidth + cardSpacing);
        const y = yPos + row * (cardHeight + cardSpacing);

        // Light background
        doc.setFillColor(colors.light[0], colors.light[1], colors.light[2]);
        doc.rect(x, y, cardWidth, cardHeight, "F");

        // Subtle border with accent color only for important metrics
        const isImportant = i === 2 || i === 3; // Won and Success Rate
        if (isImportant) {
          doc.setDrawColor(
            colors.accent[0],
            colors.accent[1],
            colors.accent[2]
          );
          doc.setLineWidth(0.5);
        } else {
          doc.setDrawColor(
            colors.border[0],
            colors.border[1],
            colors.border[2]
          );
          doc.setLineWidth(0.3);
        }
        doc.rect(x, y, cardWidth, cardHeight);

        // Metric label
        doc.setTextColor(
          colors.secondary[0],
          colors.secondary[1],
          colors.secondary[2]
        );
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(metrics[i].label, x + 3, y + 6);

        // Metric value
        doc.setTextColor(
          colors.primary[0],
          colors.primary[1],
          colors.primary[2]
        );
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(metrics[i].value, x + 3, y + 14);
      }

      yPos += 2 * (cardHeight + cardSpacing) + sectionSpacing;

      // Performance Visualization
      yPos = addSectionHeader("PERFORMANCE VISUALIZATION", yPos);

      // Capture chart images
      const overviewImg = captureChartImage(overviewChartRef);
      const categoryImg = captureChartImage(categoryChartRef);
      const winRateImg = captureChartImage(winRateChartRef);

      // Charts in 2x2 grid with consistent spacing
      const chartWidth = 85;
      const chartHeight = 50;
      const chartSpacing = 8;

      if (overviewImg && winRateImg) {
        doc.addImage(
          overviewImg,
          "PNG",
          margin.left,
          yPos,
          chartWidth,
          chartHeight
        );
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(
          colors.secondary[0],
          colors.secondary[1],
          colors.secondary[2]
        );
        doc.text("Performance Overview", margin.left, yPos + chartHeight + 3);

        doc.addImage(
          winRateImg,
          "PNG",
          margin.left + chartWidth + chartSpacing,
          yPos,
          chartWidth,
          chartHeight
        );
        doc.text(
          "Success Rate by Category",
          margin.left + chartWidth + chartSpacing,
          yPos + chartHeight + 3
        );

        yPos += chartHeight + 10;
      }

      // Check for page break
      if (yPos > 230) {
        doc.addPage();
        addHeader();
        yPos = margin.top + 25;
      }

      if (categoryImg) {
        doc.addImage(categoryImg, "PNG", margin.left, yPos, contentWidth, 50);
        doc.setFontSize(9);
        doc.text("Category Performance Breakdown", margin.left, yPos + 53);
        yPos += 60;
      }

      // Category Analysis Table
      if (yPos > 200) {
        doc.addPage();
        addHeader();
        yPos = margin.top + 25;
      }

      yPos = addSectionHeader("DETAILED CATEGORY ANALYSIS", yPos);

      // Professional table
      const tableHeaders = [
        "Category",
        "Identified",
        "Applied",
        "Won",
        "Rejected",
        "App Rate",
        "Win Rate",
      ];
      const colWidths = [35, 20, 18, 15, 18, 18, 18];
      const tableStartX = margin.left;

      // Table header with subtle background
      doc.setFillColor(colors.light[0], colors.light[1], colors.light[2]);
      doc.rect(tableStartX, yPos, contentWidth, 7, "F");

      // Header text
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");

      let xPos = tableStartX;
      tableHeaders.forEach((header, i) => {
        doc.text(header, xPos + 2, yPos + 4.5);
        xPos += colWidths[i];
      });

      // Header bottom border
      doc.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      doc.setLineWidth(0.3);
      doc.line(tableStartX, yPos + 7, tableStartX + contentWidth, yPos + 7);

      yPos += 7;

      // Table data
      doc.setFont("helvetica", "normal");
      category_breakdown.forEach((category, index) => {
        // Alternating row backgrounds
        if (index % 2 === 0) {
          doc.setFillColor(250, 250, 250);
          doc.rect(tableStartX, yPos, contentWidth, 6, "F");
        }

        // Text color based on performance
        if (category.stats.win_rate > 30) {
          doc.setTextColor(
            colors.success[0],
            colors.success[1],
            colors.success[2]
          );
        } else if (category.stats.win_rate > 0) {
          doc.setTextColor(
            colors.warning[0],
            colors.warning[1],
            colors.warning[2]
          );
        } else {
          doc.setTextColor(
            colors.secondary[0],
            colors.secondary[1],
            colors.secondary[2]
          );
        }

        xPos = tableStartX;
        const rowData = [
          category.category,
          category.stats.scraped.toString(),
          category.stats.applied.toString(),
          category.stats.won.toString(),
          category.stats.rejected.toString(),
          `${category.stats.application_rate.toFixed(1)}%`,
          category.stats.applied > 0
            ? `${category.stats.win_rate.toFixed(1)}%`
            : "N/A",
        ];

        rowData.forEach((cell, i) => {
          doc.text(cell, xPos + 2, yPos + 4);
          xPos += colWidths[i];
        });

        yPos += 6;
      });

      // Table bottom border
      doc.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      doc.setLineWidth(0.3);
      doc.line(tableStartX, yPos, tableStartX + contentWidth, yPos);

      yPos += sectionSpacing;

      // Strategic Insights
      if (yPos > 220) {
        doc.addPage();
        addHeader();
        yPos = margin.top + 25;
      }

      yPos = addSectionHeader("STRATEGIC INSIGHTS", yPos);

      // Simple bulleted list
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");

      patterns_analysis.insights.forEach((insight) => {
        if (yPos > 260) {
          doc.addPage();
          addHeader();
          yPos = margin.top + 25;
        }

        // Bullet point
        doc.circle(margin.left + 2, yPos - 1, 0.5, "F");

        // Insight text with proper wrapping
        const textLines = doc.splitTextToSize(insight, contentWidth - 10);
        textLines.forEach((line, lineIndex) => {
          doc.text(line, margin.left + 6, yPos + lineIndex * 4);
        });

        yPos += textLines.length * 4 + 2;
      });

      yPos += subsectionSpacing;

      // Funder and Geographic Analysis
      if (yPos > 200) {
        doc.addPage();
        addHeader();
        yPos = margin.top + 25;
      }

      yPos = addSectionHeader("FUNDER & GEOGRAPHIC ANALYSIS", yPos);

      // Two-column layout
      const columnWidth = (contentWidth - 10) / 2;

      // Funder column
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.text("Top Performing Funders", margin.left, yPos);

      // Geographic column
      doc.text("Geographic Distribution", margin.left + columnWidth + 10, yPos);

      yPos += 6;

      // Funder list
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      let funderY = yPos;

      patterns_analysis.funder_analysis.top_funders
        .slice(0, 8)
        .forEach(([funder, count], index) => {
          doc.setTextColor(
            colors.primary[0],
            colors.primary[1],
            colors.primary[2]
          );
          const funderText =
            funder.length > 35 ? funder.substring(0, 35) + "..." : funder;
          doc.text(`${index + 1}. ${funderText}`, margin.left, funderY);
          doc.setTextColor(
            colors.accent[0],
            colors.accent[1],
            colors.accent[2]
          );
          doc.text(`(${count})`, margin.left + columnWidth - 5, funderY, {
            align: "right",
          });
          funderY += 5;
        });

      // Geographic list
      let geoY = yPos;
      patterns_analysis.geography_analysis.regional_distribution
        .slice(0, 8)
        .forEach(([region, count], index) => {
          if (region) {
            doc.setTextColor(
              colors.primary[0],
              colors.primary[1],
              colors.primary[2]
            );
            const regionText =
              region.length > 30 ? region.substring(0, 30) + "..." : region;
            doc.text(
              `${index + 1}. ${regionText}`,
              margin.left + columnWidth + 10,
              geoY
            );
            doc.setTextColor(
              colors.accent[0],
              colors.accent[1],
              colors.accent[2]
            );
            doc.text(`(${count})`, pageWidth - margin.right, geoY, {
              align: "right",
            });
            geoY += 5;
          }
        });

      yPos = Math.max(funderY, geoY) + sectionSpacing;

      // Success Portfolio
      const successfulCategories = category_breakdown.filter(
        (cat) => cat.won_grants.length > 0
      );
      if (successfulCategories.length > 0) {
        if (yPos > 200) {
          doc.addPage();
          addHeader();
          yPos = margin.top + 25;
        }

        yPos = addSectionHeader("SUCCESS PORTFOLIO", yPos);

        successfulCategories.forEach((category) => {
          if (yPos > 240) {
            doc.addPage();
            addHeader();
            yPos = margin.top + 25;
          }

          // Category name
          doc.setTextColor(
            colors.primary[0],
            colors.primary[1],
            colors.primary[2]
          );
          doc.setFontSize(10);
          doc.setFont("helvetica", "bold");
          doc.text(
            `${category.category} (${category.won_grants.length} successful grants)`,
            margin.left,
            yPos
          );
          yPos += 5;

          // Grant list
          doc.setFontSize(8);
          doc.setFont("helvetica", "normal");

          category.won_grants.slice(0, 3).forEach((grant) => {
            if (yPos > 270) {
              doc.addPage();
              addHeader();
              yPos = margin.top + 25;
            }

            // Grant title
            doc.setTextColor(
              colors.primary[0],
              colors.primary[1],
              colors.primary[2]
            );
            const title =
              grant.title.length > 90
                ? grant.title.substring(0, 90) + "..."
                : grant.title;
            doc.text(`• ${title}`, margin.left + 3, yPos);
            yPos += 4;

            // Grant details
            doc.setTextColor(
              colors.secondary[0],
              colors.secondary[1],
              colors.secondary[2]
            );
            doc.setFontSize(7);

            let details = [];
            if (grant.funder) details.push(`Funder: ${grant.funder}`);
            if (grant.amount) details.push(`Amount: ${grant.amount}`);
            if (grant.geography) details.push(`Location: ${grant.geography}`);

            if (details.length > 0) {
              doc.text(details.join(" | "), margin.left + 5, yPos);
              yPos += 4;
            }

            yPos += 2;
          });

          if (category.won_grants.length > 3) {
            doc.setTextColor(
              colors.secondary[0],
              colors.secondary[1],
              colors.secondary[2]
            );
            doc.setFont("helvetica", "italic");
            doc.setFontSize(7);
            doc.text(
              `... and ${
                category.won_grants.length - 3
              } more successful grants`,
              margin.left + 3,
              yPos
            );
            yPos += 4;
          }

          yPos += subsectionSpacing;
        });
      }

      // Add footers to all pages
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        addFooter(i, totalPages);
      }

      // Save the document
      doc.save(
        `Grant_Performance_Report_${report_period.start_date}_to_${report_period.end_date}.pdf`
      );
    };

    // Enhanced Excel export with multiple worksheets and professional formatting
    const exportToExcel = () => {
      if (!XLSX) {
        alert(
          "Excel export library not loaded. Please add SheetJS to your project."
        );
        return;
      }

      const {
        overall_performance,
        category_breakdown,
        report_period,
        patterns_analysis,
      } = reportData;
      const wb = XLSX.utils.book_new();

      // 1. Executive Dashboard Sheet
      const dashboardData = [
        ["GRANT PERFORMANCE ANALYTICS DASHBOARD"],
        [""],
        [
          "Report Period:",
          `${report_period.start_date} to ${report_period.end_date}`,
        ],
        ["Report Duration:", `${report_period.duration_days} days`],
        [
          "Generated On:",
          new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        ],
        [""],
        ["EXECUTIVE SUMMARY"],
        [""],
        ["Key Performance Indicators", "Value", "Performance"],
        [
          "Total Opportunities Identified",
          overall_performance.total_scraped,
          "",
        ],
        [
          "Applications Submitted",
          overall_performance.total_applied,
          `${overall_performance.application_rate.toFixed(
            2
          )}% of opportunities`,
        ],
        [
          "Successful Grant Awards",
          overall_performance.total_won,
          `${overall_performance.win_rate.toFixed(2)}% success rate`,
        ],
        ["Applications Rejected", overall_performance.total_rejected, ""],
        [""],
        ["Financial Overview", "", ""],
        [
          "Average Grant Amount",
          patterns_analysis.amount_analysis?.average_amount
            ? `$${patterns_analysis.amount_analysis.average_amount.toLocaleString()}`
            : "Not Available",
          "",
        ],
        [
          "Highest Grant Amount",
          patterns_analysis.amount_analysis?.max_amount
            ? `$${patterns_analysis.amount_analysis.max_amount.toLocaleString()}`
            : "Not Available",
          "",
        ],
        [
          "Lowest Grant Amount",
          patterns_analysis.amount_analysis?.min_amount
            ? `$${patterns_analysis.amount_analysis.min_amount.toLocaleString()}`
            : "Not Available",
          "",
        ],
        [
          "Grants with Financial Data",
          patterns_analysis.amount_analysis?.total_grants_with_amounts || 0,
          "",
        ],
        [""],
        ["Strategic Insights", "", ""],
        ...patterns_analysis.insights.map((insight, index) => [
          `Insight ${index + 1}`,
          insight,
          "",
        ]),
        [""],
        ["Geographic Performance", "", ""],
        [
          "Most Successful Region",
          patterns_analysis.geography_analysis.most_successful_region || "N/A",
          "",
        ],
        [
          "Total Active Regions",
          patterns_analysis.geography_analysis.regional_distribution.length,
          "",
        ],
        [""],
        ["Funder Relationship", "", ""],
        [
          "Total Unique Funders",
          patterns_analysis.funder_analysis.total_unique_funders,
          "",
        ],
        [
          "Top Performing Funder",
          patterns_analysis.funder_analysis.top_funders[0]
            ? patterns_analysis.funder_analysis.top_funders[0][0]
            : "N/A",
          patterns_analysis.funder_analysis.top_funders[0]
            ? `${patterns_analysis.funder_analysis.top_funders[0][1]} grants`
            : "",
        ],
      ];

      const dashboardWs = XLSX.utils.aoa_to_sheet(dashboardData);

      // Style the dashboard sheet
      dashboardWs["!cols"] = [
        { wch: 35 }, // Column A
        { wch: 25 }, // Column B
        { wch: 30 }, // Column C
      ];

      XLSX.utils.book_append_sheet(wb, dashboardWs, "Executive Dashboard");

      // 2. Detailed Category Analysis Sheet
      const categoryAnalysisData = [
        ["CATEGORY PERFORMANCE ANALYSIS"],
        [""],
        [
          "Category",
          "Opportunities Found",
          "Applications Submitted",
          "Grants Won",
          "Applications Rejected",
          "Pending Review",
          "Application Rate (%)",
          "Success Rate (%)",
          "Performance Rating",
        ],
        ...category_breakdown.map((cat) => [
          cat.category,
          cat.stats.scraped,
          cat.stats.applied,
          cat.stats.won,
          cat.stats.rejected,
          cat.stats.scraped - cat.stats.applied,
          cat.stats.application_rate.toFixed(2),
          cat.stats.applied > 0 ? cat.stats.win_rate.toFixed(2) : "N/A",
          cat.stats.win_rate > 50
            ? "Excellent"
            : cat.stats.win_rate > 25
            ? "Good"
            : cat.stats.win_rate > 0
            ? "Average"
            : "Needs Improvement",
        ]),
        [""],
        ["Summary Statistics"],
        ["Total Categories Tracked", category_breakdown.length],
        [
          "Categories with Applications",
          category_breakdown.filter((cat) => cat.stats.applied > 0).length,
        ],
        [
          "Categories with Wins",
          category_breakdown.filter((cat) => cat.stats.won > 0).length,
        ],
        [
          "Best Performing Category",
          category_breakdown.reduce(
            (best, cat) =>
              cat.stats.win_rate > best.stats.win_rate ? cat : best,
            category_breakdown[0]
          ).category,
        ],
        [
          "Highest Opportunity Volume",
          category_breakdown.reduce(
            (max, cat) => (cat.stats.scraped > max.stats.scraped ? cat : max),
            category_breakdown[0]
          ).category,
        ],
      ];

      const categoryWs = XLSX.utils.aoa_to_sheet(categoryAnalysisData);
      categoryWs["!cols"] = [
        { wch: 25 },
        { wch: 15 },
        { wch: 15 },
        { wch: 12 },
        { wch: 15 },
        { wch: 12 },
        { wch: 15 },
        { wch: 15 },
        { wch: 18 },
      ];

      XLSX.utils.book_append_sheet(wb, categoryWs, "Category Analysis");

      // 3. Successful Grants Registry
      const successfulGrantsData = [
        ["SUCCESSFUL GRANTS PORTFOLIO"],
        [""],
        [
          "Grant Title",
          "Category",
          "Funder Organization",
          "Grant Amount",
          "Geographic Scope",
          "Application Deadline",
          "Unique Identifier",
          "Status",
        ],
      ];

      category_breakdown.forEach((cat) => {
        if (cat.won_grants && cat.won_grants.length > 0) {
          cat.won_grants.forEach((grant) => {
            successfulGrantsData.push([
              grant.title || "Title Not Available",
              cat.category,
              grant.funder || "Funder Not Specified",
              grant.amount || "Amount Not Disclosed",
              grant.geography || "Geographic Scope Not Specified",
              grant.deadline || "Deadline Not Available",
              grant.unique_id || "ID Not Available",
              "Awarded",
            ]);
          });
        }
      });

      // Add summary at the end
      successfulGrantsData.push(
        [""],
        ["Portfolio Summary"],
        ["Total Successful Grants", overall_performance.total_won],
        [
          "Categories Represented",
          category_breakdown.filter((cat) => cat.won_grants.length > 0).length,
        ],
        [
          "Average Grants per Winning Category",
          category_breakdown.filter((cat) => cat.won_grants.length > 0).length >
          0
            ? (
                overall_performance.total_won /
                category_breakdown.filter((cat) => cat.won_grants.length > 0)
                  .length
              ).toFixed(2)
            : 0,
        ]
      );

      const grantsWs = XLSX.utils.aoa_to_sheet(successfulGrantsData);
      grantsWs["!cols"] = [
        { wch: 50 },
        { wch: 20 },
        { wch: 25 },
        { wch: 20 },
        { wch: 25 },
        { wch: 15 },
        { wch: 15 },
        { wch: 12 },
      ];

      XLSX.utils.book_append_sheet(wb, grantsWs, "Successful Grants");

      // 4. Funder Relationship Analysis
      const funderData = [
        ["FUNDER RELATIONSHIP ANALYSIS"],
        [""],
        [
          "Funder Organization",
          "Grants Won",
          "Success Partnership Level",
          "Relationship Priority",
        ],
        ...patterns_analysis.funder_analysis.top_funders.map(
          ([funder, count], index) => [
            funder,
            count,
            count >= 3
              ? "Strategic Partner"
              : count >= 2
              ? "Key Partner"
              : "Emerging Partner",
            index < 3
              ? "High Priority"
              : index < 7
              ? "Medium Priority"
              : "Standard Priority",
          ]
        ),
        [""],
        ["Funder Diversification Analysis"],
        [
          "Total Unique Funders",
          patterns_analysis.funder_analysis.total_unique_funders,
        ],
        [
          "Funder Concentration Risk",
          patterns_analysis.funder_analysis.top_funders.length > 0
            ? (
                (patterns_analysis.funder_analysis.top_funders[0][1] /
                  overall_performance.total_won) *
                100
              ).toFixed(1) + "% from top funder"
            : "N/A",
        ],
        [
          "Diversification Rating",
          patterns_analysis.funder_analysis.total_unique_funders >= 10
            ? "Well Diversified"
            : patterns_analysis.funder_analysis.total_unique_funders >= 5
            ? "Moderately Diversified"
            : "Needs Diversification",
        ],
      ];

      const funderWs = XLSX.utils.aoa_to_sheet(funderData);
      funderWs["!cols"] = [{ wch: 35 }, { wch: 12 }, { wch: 20 }, { wch: 18 }];

      XLSX.utils.book_append_sheet(wb, funderWs, "Funder Analysis");

      // 5. Geographic Distribution Analysis
      const geoData = [
        ["GEOGRAPHIC DISTRIBUTION ANALYSIS"],
        [""],
        ["Region/Location", "Grants Won", "Market Share (%)", "Priority Level"],
        ...patterns_analysis.geography_analysis.regional_distribution
          .filter(([region]) => region && region !== "Unknown")
          .map(([region, count], index) => [
            region,
            count,
            ((count / overall_performance.total_won) * 100).toFixed(2),
            index === 0
              ? "Primary Market"
              : index < 3
              ? "Secondary Market"
              : "Emerging Market",
          ]),
        [""],
        ["Geographic Summary"],
        [
          "Total Active Regions",
          patterns_analysis.geography_analysis.regional_distribution.length,
        ],
        [
          "Primary Region",
          patterns_analysis.geography_analysis.most_successful_region,
        ],
        [
          "Geographic Diversification",
          patterns_analysis.geography_analysis.regional_distribution.length >= 5
            ? "High"
            : patterns_analysis.geography_analysis.regional_distribution
                .length >= 3
            ? "Medium"
            : "Low",
        ],
      ];

      const geoWs = XLSX.utils.aoa_to_sheet(geoData);
      geoWs["!cols"] = [{ wch: 30 }, { wch: 12 }, { wch: 15 }, { wch: 18 }];

      XLSX.utils.book_append_sheet(wb, geoWs, "Geographic Analysis");

      // 6. Performance Trends and Recommendations
      const recommendationsData = [
        ["PERFORMANCE ANALYSIS & STRATEGIC RECOMMENDATIONS"],
        [""],
        ["Analysis Category", "Current Status", "Recommendation", "Priority"],
        [""],
        ["APPLICATION EFFICIENCY ANALYSIS"],
        [
          "Overall Application Rate",
          `${overall_performance.application_rate.toFixed(2)}%`,
          overall_performance.application_rate < 20
            ? "Increase application volume"
            : overall_performance.application_rate > 50
            ? "Maintain current pace"
            : "Optimize application strategy",
          overall_performance.application_rate < 20 ? "High" : "Medium",
        ],
        [
          "Success Rate",
          `${overall_performance.win_rate.toFixed(2)}%`,
          overall_performance.win_rate < 15
            ? "Review and improve application quality"
            : overall_performance.win_rate > 30
            ? "Excellent performance, maintain standards"
            : "Continue current approach",
          overall_performance.win_rate < 15 ? "High" : "Medium",
        ],
        [""],
        ["CATEGORY OPTIMIZATION"],
        ...category_breakdown
          .filter(
            (cat) => cat.stats.scraped >= 10 && cat.stats.application_rate < 25
          )
          .slice(0, 5)
          .map((cat) => [
            `${cat.category} Underperformance`,
            `${cat.stats.application_rate.toFixed(1)}% application rate`,
            "Focus more resources on this high-opportunity category",
            "High",
          ]),
        [""],
        ["RELATIONSHIP DEVELOPMENT"],
        ...patterns_analysis.funder_analysis.top_funders
          .slice(0, 3)
          .map(([funder, count]) => [
            `${funder} Partnership`,
            `${count} successful grants`,
            count >= 3
              ? "Maintain strategic partnership"
              : "Deepen relationship for future opportunities",
            "High",
          ]),
        [""],
        ["GEOGRAPHIC EXPANSION"],
        [
          "Current Geographic Focus",
          patterns_analysis.geography_analysis.most_successful_region,
          patterns_analysis.geography_analysis.regional_distribution.length < 5
            ? "Consider expanding to new regions"
            : "Maintain current geographic strategy",
          patterns_analysis.geography_analysis.regional_distribution.length < 5
            ? "Medium"
            : "Low",
        ],
      ];

      const recommendationsWs = XLSX.utils.aoa_to_sheet(recommendationsData);
      recommendationsWs["!cols"] = [
        { wch: 30 },
        { wch: 25 },
        { wch: 50 },
        { wch: 12 },
      ];

      XLSX.utils.book_append_sheet(wb, recommendationsWs, "Recommendations");

      // 7. Raw Data Export for Further Analysis
      const rawDataHeader = [
        ["RAW DATA EXPORT - ALL OPPORTUNITIES"],
        [""],
        [
          "Category",
          "Title",
          "Funder",
          "Amount",
          "Geography",
          "Deadline",
          "Status",
          "Applied",
          "Unique ID",
        ],
      ];

      const rawData = [];
      category_breakdown.forEach((cat) => {
        // Add all grants (won, applied, available)
        if (cat.won_grants && cat.won_grants.length > 0) {
          cat.won_grants.forEach((grant) => {
            rawData.push([
              cat.category,
              grant.title,
              grant.funder,
              grant.amount,
              grant.geography,
              grant.deadline,
              "Won",
              "Yes",
              grant.unique_id,
            ]);
          });
        }

        // Add placeholder data for other applications (since we don't have individual grant details for rejected/pending)
        const remainingApplied = cat.stats.applied - cat.stats.won;
        for (let i = 0; i < remainingApplied; i++) {
          rawData.push([
            cat.category,
            "[Applied Grant Data]",
            "[Various Funders]",
            "[Various Amounts]",
            "[Various Locations]",
            "[Various Deadlines]",
            "Applied/Rejected",
            "Yes",
            `${cat.category}-APP-${i + 1}`,
          ]);
        }

        // Add placeholder for non-applied opportunities
        const nonApplied = cat.stats.scraped - cat.stats.applied;
        for (let i = 0; i < Math.min(nonApplied, 10); i++) {
          // Limit to 10 per category for size
          rawData.push([
            cat.category,
            "[Available Opportunity]",
            "[Various Funders]",
            "[Various Amounts]",
            "[Various Locations]",
            "[Various Deadlines]",
            "Available",
            "No",
            `${cat.category}-AVL-${i + 1}`,
          ]);
        }
      });

      const allRawData = [...rawDataHeader, ...rawData];

      // Add summary statistics at the end
      allRawData.push(
        [""],
        ["SUMMARY STATISTICS"],
        ["Total Records in Export", rawData.length],
        ["Won Grants", overall_performance.total_won],
        ["Applied Grants", overall_performance.total_applied],
        [
          "Available Opportunities (Sample)",
          rawData.filter((row) => row[6] === "Available").length,
        ]
      );

      const rawWs = XLSX.utils.aoa_to_sheet(allRawData);
      rawWs["!cols"] = [
        { wch: 20 },
        { wch: 40 },
        { wch: 25 },
        { wch: 20 },
        { wch: 20 },
        { wch: 15 },
        { wch: 15 },
        { wch: 8 },
        { wch: 15 },
      ];

      XLSX.utils.book_append_sheet(wb, rawWs, "Raw Data");

      // Save the comprehensive workbook
      XLSX.writeFile(
        wb,
        `Comprehensive_Grant_Performance_Report_${report_period.start_date}_to_${report_period.end_date}.xlsx`
      );
    };

    const generateSubcategoryData = (category) => {
      // Find the category data
      const categoryData = reportData.category_breakdown.find(
        (cat) => cat.category === category
      );
      if (!categoryData) return null;

      // Check if the category has subcategory data
      if (
        !categoryData.subcategory_breakdown ||
        categoryData.subcategory_breakdown.length === 0
      ) {
        // If no subcategory data exists, create a message indicating this
        return [
          {
            subcategory: "No subcategory data available",
            stats: {
              scraped: categoryData.stats.scraped,
              applied: categoryData.stats.applied,
              won: categoryData.stats.won,
              application_rate: categoryData.stats.application_rate,
              win_rate: categoryData.stats.win_rate,
            },
          },
        ];
      }

      // Return actual subcategory data from backend
      return categoryData.subcategory_breakdown.map((subcat) => ({
        subcategory:
          subcat.subcategory || subcat.sub_category || "Unknown Subcategory",
        stats: {
          scraped: subcat.stats.scraped || subcat.scraped || 0,
          applied: subcat.stats.applied || subcat.applied || 0,
          won: subcat.stats.won || subcat.won || 0,
          rejected: subcat.stats.rejected || subcat.rejected || 0,
          application_rate:
            subcat.stats.application_rate ||
            (subcat.stats.scraped > 0
              ? (subcat.stats.applied / subcat.stats.scraped) * 100
              : 0),
          win_rate:
            subcat.stats.win_rate ||
            (subcat.stats.applied > 0
              ? (subcat.stats.won / subcat.stats.applied) * 100
              : 0),
        },
      }));
    };

    const handleCategoryClick = (event, elements) => {
      if (elements && elements.length > 0) {
        const elementIndex = elements[0].index;

        // Make sure we're using the correct data source
        const dataSource = drilldownCategory
          ? subcategoryData
          : category_breakdown;

        if (!dataSource || elementIndex >= dataSource.length) {
          console.warn("Invalid category click index:", elementIndex);
          return;
        }

        if (!drilldownCategory) {
          // Drilling down from main categories
          const clickedCategory = category_breakdown[elementIndex].category;
          console.log("Drilling down into category:", clickedCategory);

          const subcatData = generateSubcategoryData(clickedCategory);
          setDrilldownCategory(clickedCategory);
          setSubcategoryData(subcatData);
        }
        // Don't allow further drilling from subcategories
      }
    };

    const handleBackToCategories = () => {
      setDrilldownCategory(null);
      setSubcategoryData(null);
    };

    if (!reportData) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      );
    }

    const {
      overall_performance,
      category_breakdown,
      report_period,
      patterns_analysis,
    } = reportData;

    // Enhanced chart configurations with data labels
    const categoryApplicationsChart = {
      labels: category_breakdown.map((cat) => cat.category),
      datasets: [
        {
          label: "Opportunities Identified",
          data: category_breakdown.map((cat) => cat.stats.scraped),
          backgroundColor: "rgba(245, 158, 11, 0.8)",
          borderColor: "rgb(245, 158, 11)",
          borderWidth: 1,
        },
        {
          label: "Applications Submitted",
          data: category_breakdown.map((cat) => cat.stats.applied),
          backgroundColor: "rgba(59, 130, 246, 0.8)",
          borderColor: "rgb(59, 130, 246)",
          borderWidth: 1,
        },
        {
          label: "Grants Won",
          data: category_breakdown.map((cat) => cat.stats.won),
          backgroundColor: "rgba(16, 185, 129, 0.8)",
          borderColor: "rgb(16, 185, 129)",
          borderWidth: 1,
        },
      ],
    };

    const winRateChart = {
      labels: category_breakdown
        .filter((cat) => cat.stats.applied > 0)
        .map((cat) => cat.category),
      datasets: [
        {
          label: "Success Rate (%)",
          data: category_breakdown
            .filter((cat) => cat.stats.applied > 0)
            .map((cat) => cat.stats.win_rate),
          backgroundColor: [
            "rgba(239, 68, 68, 0.8)",
            "rgba(245, 158, 11, 0.8)",
            "rgba(34, 197, 94, 0.8)",
            "rgba(168, 85, 247, 0.8)",
            "rgba(59, 130, 246, 0.8)",
          ],
          borderWidth: 2,
          borderColor: "#fff",
        },
      ],
    };

    const performanceOverviewChart = {
      labels: [
        "Not Applied",
        "Applied",
        "Under Review",
        "Accepted",
        "Rejected",
        "Waitlisted",
        "Withdrawn",
        "Not Applicable",
      ],
      datasets: [
        {
          data: [
            overall_performance.not_applied,
            overall_performance.applied_exclusive,
            overall_performance.under_review,
            overall_performance.total_won,
            overall_performance.total_rejected,
            overall_performance.waitlisted,
            overall_performance.withdrawn,
            overall_performance.not_applicable,
          ],
          backgroundColor: [
            "rgba(142, 144, 146, 0.8)", // Gray - Not Applied
            "rgba(59, 130, 246, 0.8)", // Blue - Applied
            "rgba(255, 242, 60, 0.8)", // Yellow - Under Review
            "rgba(34, 197, 94, 0.8)", // Green - Accepted
            "rgba(239, 68, 68, 0.8)", // Red - Rejected
            "rgba(147, 51, 234, 0.8)", // Purple - Waitlisted
            "rgba(249, 115, 22, 0.8)", // Orange - Withdrawn
            "rgba(255, 143, 143, 0.8)", // Gray-Red mix - Not Applicable
          ],
          borderWidth: 0,
        },
      ],
    };

    // New chart for funder analysis
    const funderChart = {
      labels: patterns_analysis.funder_analysis.top_funders.map((f) => f[0]),
      datasets: [
        {
          label: "Grants Won",
          data: patterns_analysis.funder_analysis.top_funders.map((f) => f[1]),
          backgroundColor: "rgba(168, 85, 247, 0.8)",
          borderColor: "rgb(168, 85, 247)",
          borderWidth: 1,
        },
      ],
    };

    // Enhanced chart options for BAR CHARTS (categoryApplicationsChart, funderChart, subcategoryChart)
    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
        },
        datalabels: {
          anchor: "end",
          align: "top",
          color: "#374151",
          font: {
            weight: "bold",
            size: 11,
          },
          formatter: (value) => {
            return value > 0 ? value : "";
          },
          offset: 4,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          // Add some padding at the top to accommodate labels
          grace: "10%",
        },
      },
      onClick: (event, elements) => {
        if (!drilldownCategory) {
          // Only allow drilling down from main categories
          handleCategoryClick(event, elements);
        }
      },
    };

    // Enhanced doughnut options for DOUGHNUT CHARTS (performanceOverviewChart)
    const doughnutOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
        },
        datalabels: {
          color: "#fff",
          font: {
            weight: "bold",
            size: 12,
          },
          formatter: (value, context) => {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(0);
            return value > 0 ? `${value}\n(${percentage}%)` : "";
          },
          textAlign: "center",
        },
      },
    };

    const subcategoryChart = subcategoryData
      ? {
          labels: subcategoryData.map((sub) => sub.subcategory),
          datasets: [
            {
              label: "Opportunities Identified",
              data: subcategoryData.map((sub) => sub.stats.scraped),
              backgroundColor: "rgba(245, 158, 11, 0.8)",
              borderColor: "rgb(245, 158, 11)",
              borderWidth: 1,
            },
            {
              label: "Applications Submitted",
              data: subcategoryData.map((sub) => sub.stats.applied),
              backgroundColor: "rgba(59, 130, 246, 0.8)",
              borderColor: "rgb(59, 130, 246)",
              borderWidth: 1,
            },
            {
              label: "Grants Won",
              data: subcategoryData.map((sub) => sub.stats.won),
              backgroundColor: "rgba(16, 185, 129, 0.8)",
              borderColor: "rgb(16, 185, 129)",
              borderWidth: 1,
            },
          ],
        }
      : null;

    return (
      <>
        {isOpen ? (
          <div
            className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm ${
              isOpen ? "block" : "hidden"
            }`}
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[70%] max-h-[95%] mx-4 overflow-hidden">
              {/* Enhanced Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h1 className="text-3xl font-bold">
                      Grant Performance Dashboard
                    </h1>
                    <p className="opacity-90">
                      {reportData?.report_period
                        ? `${reportData.report_period.start_date} to ${reportData.report_period.end_date}`
                        : `${dateRange.startDate} to ${dateRange.endDate}`}
                      <span className="ml-2 bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                        {reportData?.report_period?.duration_days ||
                          Math.ceil(
                            (new Date(dateRange.endDate) -
                              new Date(dateRange.startDate)) /
                              (1000 * 60 * 60 * 24)
                          ) + 1}{" "}
                        days
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* Export buttons - existing code stays the same */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={exportToPDF}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        Export PDF
                      </button>
                      <button
                        onClick={exportToExcel}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        Export Excel
                      </button>
                    </div>
                    <button
                      onClick={() => loadReport()} // Default quarterly refresh - no custom dates
                      disabled={loading}
                      className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      {loading ? "Refreshing..." : "Refresh"}
                    </button>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="text-white hover:text-gray-200 text-2xl font-bold p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
                    >
                      ×
                    </button>
                  </div>
                </div>

                {/* NEW: Date Range Picker - Only show if report data exists */}
                {reportData && (
                  <div className="mb-4 p-4 bg-white bg-opacity-10 rounded-lg">
                    <h3 className="text-lg font-semibold mb-3">
                      Customize Date Range
                    </h3>
                    <div className="flex flex-wrap gap-4 items-end">
                      <div>
                        <label
                          htmlFor="startDate"
                          className="block text-sm font-medium mb-1"
                        >
                          Start Date
                        </label>
                        <input
                          type="date"
                          id="startDate"
                          value={dateRange.startDate}
                          onChange={(e) =>
                            setDateRange((prev) => ({
                              ...prev,
                              startDate: e.target.value,
                            }))
                          }
                          className="px-3 py-2 border border-white border-opacity-30 rounded-md bg-white bg-opacity-20 text-white placeholder-white placeholder-opacity-70 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="endDate"
                          className="block text-sm font-medium mb-1"
                        >
                          End Date
                        </label>
                        <input
                          type="date"
                          id="endDate"
                          value={dateRange.endDate}
                          onChange={(e) =>
                            setDateRange((prev) => ({
                              ...prev,
                              endDate: e.target.value,
                            }))
                          }
                          className="px-3 py-2 border border-white border-opacity-30 rounded-md bg-white bg-opacity-20 text-white placeholder-white placeholder-opacity-70 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                        />
                      </div>
                      <button
                        onClick={loadReportWithCustomDates}
                        disabled={
                          loading || !dateRange.startDate || !dateRange.endDate
                        }
                        className="px-6 py-2 bg-white text-blue-600 hover:bg-opacity-90 rounded-md font-medium transition-colors disabled:opacity-50"
                      >
                        {loading ? "Loading..." : "Apply Custom Range"}
                      </button>
                      <button
                        onClick={() => loadReport()} // Reset to default quarterly
                        disabled={loading}
                        className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-md font-medium transition-colors"
                      >
                        Reset to Quarterly
                      </button>
                    </div>
                  </div>
                )}

                {/* Enhanced tabs - existing code */}
                <div className="flex space-x-1 bg-white bg-opacity-10 p-1 rounded-lg">
                  {["overview", "categories", "insights", "funders"].map(
                    (tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-md font-medium capitalize transition-colors ${
                          activeTab === tab
                            ? "bg-white text-blue-600 shadow-sm"
                            : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                      >
                        {tab === "funders" ? "Funders & Geography" : tab}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Overview Tab - Enhanced */}
              {activeTab === "overview" && (
                <div className="space-y-6 p-6 max-h-[60vh] overflow-y-auto">
                  {/* Enhanced Key Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl shadow-lg border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            Opportunities Identified
                          </p>
                          <p className="text-2xl font-bold text-gray-900">
                            {overall_performance.total_scraped}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Total opportunities found
                          </p>
                        </div>
                        <div className="p-3 bg-gray-200 rounded-full">
                          <svg
                            className="w-6 h-6 text-gray-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-lg border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-700">
                            Applications Submitted
                          </p>
                          <p className="text-2xl font-bold text-blue-800">
                            {overall_performance.total_applied}
                          </p>
                          <p className="text-xs text-blue-600 mt-1">
                            {overall_performance.application_rate.toFixed(1)}%
                            of opportunities
                          </p>
                        </div>
                        <div className="p-3 bg-blue-200 rounded-full">
                          <svg
                            className="w-6 h-6 text-blue-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-lg border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-700">
                            Successful Awards
                          </p>
                          <p className="text-2xl font-bold text-green-800">
                            {overall_performance.total_won}
                          </p>
                          <p className="text-xs text-green-600 mt-1">
                            {overall_performance.win_rate.toFixed(1)}% success
                            rate
                          </p>
                        </div>
                        <div className="p-3 bg-green-200 rounded-full">
                          <svg
                            className="w-6 h-6 text-green-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-lg border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-purple-700">
                            Average Grant Value
                          </p>
                          <p className="text-2xl font-bold text-purple-800">
                            {patterns_analysis.amount_analysis.average_amount
                              ? `${patterns_analysis.amount_analysis.average_amount.toLocaleString()}`
                              : "N/A"}
                          </p>
                          <p className="text-xs text-purple-600 mt-1">
                            {
                              patterns_analysis.amount_analysis
                                .total_grants_with_amounts
                            }{" "}
                            grants with amounts
                          </p>
                        </div>
                        <div className="p-3 bg-purple-200 rounded-full">
                          <svg
                            className="w-6 h-6 text-purple-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Charts Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-lg border">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Performance Overview
                      </h3>
                      <div className="h-64">
                        <Doughnut
                          ref={overviewChartRef}
                          data={performanceOverviewChart}
                          options={doughnutOptions}
                        />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-lg border">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Success Rate by Category
                      </h3>
                      <div className="h-64">
                        {category_breakdown.filter(
                          (cat) => cat.stats.applied > 0
                        ).length > 0 ? (
                          <Doughnut
                            ref={winRateChartRef}
                            data={winRateChart}
                            options={doughnutOptions}
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-500">
                            No applications submitted yet
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* AI Insights Preview */}
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-200">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <svg
                        className="w-5 h-5 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                        />
                      </svg>
                      Quick Insights
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {patterns_analysis.insights
                        .slice(0, 4)
                        .map((insight, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-white rounded-lg"
                          >
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <p className="text-sm text-gray-700">{insight}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Categories Tab */}
              {/* Categories Tab */}
              {activeTab === "categories" && (
                <div className="space-y-6 p-6 max-h-[60vh] overflow-y-auto">
                  <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-4">
                        {drilldownCategory && (
                          <button
                            onClick={handleBackToCategories}
                            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M15 19l-7-7 7-7"
                              />
                            </svg>
                            Back to Categories
                          </button>
                        )}
                        <h3 className="text-lg font-semibold text-gray-800">
                          {drilldownCategory
                            ? `${drilldownCategory} - Subcategory Analysis`
                            : "Category Performance Analysis"}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 px-3 py-1 rounded-full">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        {drilldownCategory
                          ? "Subcategory breakdown"
                          : "Click bars to to view sub-categories"}
                      </div>
                    </div>
                    <div className="h-96">
                      <Bar
                        ref={categoryChartRef}
                        data={
                          drilldownCategory
                            ? subcategoryChart
                            : categoryApplicationsChart
                        }
                        options={chartOptions}
                      />
                    </div>
                  </div>

                  {/* Enhanced Category Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {(drilldownCategory
                      ? subcategoryData
                      : category_breakdown
                    ).map((item, index) => {
                      const isSubcategory = drilldownCategory;
                      const displayName = isSubcategory
                        ? item.subcategory
                        : item.category;
                      const stats = item.stats;

                      return (
                        <div
                          key={index}
                          className="bg-white p-6 rounded-xl shadow-lg border hover:shadow-xl transition-shadow"
                        >
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="text-lg font-semibold text-gray-800">
                              {displayName}
                            </h4>
                            <div
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                stats.win_rate > 50
                                  ? "bg-green-100 text-green-700"
                                  : stats.win_rate > 0
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {stats.applied > 0
                                ? `${stats.win_rate.toFixed(1)}%`
                                : "No Apps"}
                            </div>
                          </div>

                          {/* Progress bars for visual representation */}
                          <div className="space-y-3 mb-4">
                            <div>
                              <div className="flex justify-between text-sm text-gray-600 mb-1">
                                <span>Opportunities</span>
                                <span>{stats.scraped}</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-yellow-500 h-2 rounded-full"
                                  style={{ width: "100%" }}
                                ></div>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-sm text-gray-600 mb-1">
                                <span>Applied</span>
                                <span>{stats.applied}</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full"
                                  style={{
                                    width: `${
                                      (stats.applied / stats.scraped) * 100
                                    }%`,
                                  }}
                                ></div>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-sm text-gray-600 mb-1">
                                <span>Won</span>
                                <span>{stats.won}</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-green-500 h-2 rounded-full"
                                  style={{
                                    width:
                                      stats.applied > 0
                                        ? `${
                                            (stats.won / stats.applied) * 100
                                          }%`
                                        : "0%",
                                  }}
                                ></div>
                              </div>
                            </div>
                          </div>

                          {/* Only show won grants for main categories, not subcategories */}
                          {!isSubcategory &&
                            item.won_grants &&
                            item.won_grants.length > 0 && (
                              <div className="mt-4 pt-4 border-t border-gray-200">
                                <p className="text-sm font-medium text-gray-700 mb-2">
                                  Recent Wins ({item.won_grants.length}):
                                </p>
                                <div className="space-y-2 max-h-32 overflow-y-auto">
                                  {item.won_grants
                                    .slice(0, 3)
                                    .map((grant, gIndex) => (
                                      <div
                                        key={gIndex}
                                        className="text-xs p-2 bg-green-50 border border-green-200 rounded"
                                      >
                                        <div
                                          className="font-medium text-green-800 truncate"
                                          title={grant.title}
                                        >
                                          {grant.title}
                                        </div>
                                        <div className="text-green-600 flex items-center justify-between mt-1">
                                          <span>{grant.funder}</span>
                                          {grant.amount && (
                                            <span className="font-medium">
                                              {grant.amount}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  {item.won_grants.length > 3 && (
                                    <div className="text-xs text-gray-500 text-center">
                                      +{item.won_grants.length - 3} more grants
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* New Funders & Geography Tab */}
              {activeTab === "funders" && (
                <div className="space-y-6 p-6 max-h-[60vh] overflow-y-auto">
                  {/* Funder Analysis */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-lg border">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Top Performing Funders
                      </h3>
                      <div className="h-64">
                        <Bar
                          ref={amountChartRef}
                          data={funderChart}
                          options={chartOptions}
                        />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-lg border">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Funder Performance Details
                      </h3>
                      <div className="space-y-4">
                        {patterns_analysis.funder_analysis.top_funders.map(
                          ([funder, count], index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border"
                            >
                              <div>
                                <h4 className="font-semibold text-gray-800">
                                  {funder}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  {count} successful grants
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-purple-600">
                                  {count}
                                </div>
                                <div className="text-xs text-gray-500">
                                  grants won
                                </div>
                              </div>
                            </div>
                          )
                        )}
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                          <div className="text-sm font-medium text-gray-700">
                            Total Unique Funders:{" "}
                            {
                              patterns_analysis.funder_analysis
                                .total_unique_funders
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Geographic Analysis */}
                  <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Geographic Distribution
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {patterns_analysis.geography_analysis.regional_distribution.map(
                        ([region, count], index) =>
                          region && (
                            <div
                              key={index}
                              className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-semibold text-gray-800">
                                    {region}
                                  </h4>
                                  <p className="text-sm text-gray-600">
                                    {count} grants
                                  </p>
                                </div>
                                <div
                                  className={`p-2 rounded-full ${
                                    region ===
                                    patterns_analysis.geography_analysis
                                      .most_successful_region
                                      ? "bg-green-200"
                                      : "bg-blue-200"
                                  }`}
                                >
                                  <svg
                                    className="w-4 h-4 text-gray-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                    />
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          )
                      )}
                    </div>
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <svg
                          className="w-5 h-5 text-green-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span className="font-medium text-green-800">
                          Most Successful Region:{" "}
                          {
                            patterns_analysis.geography_analysis
                              .most_successful_region
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Enhanced Insights Tab */}
              {activeTab === "insights" && (
                <div className="space-y-6 p-6 max-h-[60vh] overflow-y-auto">
                  {/* AI Generated Insights */}
                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-xl shadow-lg border border-purple-200">
                    <div className="flex items-center gap-2 mb-4">
                      <svg
                        className="w-6 h-6 text-purple-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                        />
                      </svg>
                      <h3 className="text-lg font-semibold text-gray-800">
                        AI-Generated Strategic Insights
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {patterns_analysis.insights.map((insight, index) => (
                        <div
                          key={index}
                          className="p-4 bg-white rounded-lg border border-purple-200 shadow-sm"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                            <p className="text-gray-700">{insight}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Performance Analytics */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-lg border">
                      <h4 className="text-lg font-semibold text-gray-800 mb-4">
                        Category Performance Ranking
                      </h4>
                      <div className="space-y-3">
                        {category_breakdown
                          .filter((cat) => cat.stats.applied > 0)
                          .sort((a, b) => b.stats.win_rate - a.stats.win_rate)
                          .map((cat, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 rounded-lg border"
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                    index === 0
                                      ? "bg-yellow-100 text-yellow-800"
                                      : index === 1
                                      ? "bg-gray-100 text-gray-600"
                                      : index === 2
                                      ? "bg-orange-100 text-orange-600"
                                      : "bg-blue-100 text-blue-600"
                                  }`}
                                >
                                  {index + 1}
                                </div>
                                <div>
                                  <div className="font-medium">
                                    {cat.category}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {cat.stats.won}/{cat.stats.applied}{" "}
                                    applications
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-lg text-green-600">
                                  {cat.stats.win_rate.toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-500">
                                  success rate
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-lg border">
                      <h4 className="text-lg font-semibold text-gray-800 mb-4">
                        Optimization Opportunities
                      </h4>
                      <div className="space-y-4">
                        {category_breakdown
                          .filter(
                            (cat) =>
                              cat.stats.scraped > 0 &&
                              cat.stats.application_rate < 30
                          )
                          .sort((a, b) => b.stats.scraped - a.stats.scraped)
                          .slice(0, 4)
                          .map((cat, index) => (
                            <div
                              key={index}
                              className="p-4 border border-orange-200 rounded-lg bg-orange-50"
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <h5 className="font-medium text-gray-800">
                                    {cat.category}
                                  </h5>
                                  <p className="text-sm text-gray-600">
                                    {cat.stats.scraped} opportunities, only{" "}
                                    {cat.stats.applied} applications
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="text-orange-600 font-bold">
                                    {cat.stats.application_rate.toFixed(1)}%
                                  </div>
                                  <div className="text-xs text-orange-500">
                                    app rate
                                  </div>
                                </div>
                              </div>
                              <div className="mt-2 text-xs text-orange-700 bg-orange-100 px-2 py-1 rounded">
                                💡 Potential for{" "}
                                {cat.stats.scraped - cat.stats.applied} more
                                applications
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>

                  {/* Success Stories Enhanced */}
                  <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">
                      Success Portfolio
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {category_breakdown
                        .filter((cat) => cat.won_grants.length > 0)
                        .map((cat, index) => (
                          <div
                            key={index}
                            className="border-2 border-green-200 rounded-lg p-4 bg-gradient-to-br from-green-50 to-emerald-50"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <h5 className="font-semibold text-gray-800">
                                {cat.category}
                              </h5>
                              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                {cat.won_grants.length} wins
                              </span>
                            </div>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                              {cat.won_grants.map((grant, gIndex) => (
                                <div
                                  key={gIndex}
                                  className="bg-white p-3 rounded border"
                                >
                                  <div
                                    className="font-medium text-sm text-gray-800 mb-1"
                                    title={grant.title}
                                  >
                                    {grant.title.length > 60
                                      ? `${grant.title.substring(0, 60)}...`
                                      : grant.title}
                                  </div>
                                  <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-600">
                                      {grant.funder}
                                    </span>
                                    {grant.amount && (
                                      <span className="font-medium text-green-600 bg-green-100 px-2 py-1 rounded">
                                        {grant.amount}
                                      </span>
                                    )}
                                  </div>
                                  {grant.geography && (
                                    <div className="mt-1 text-xs text-blue-600 flex items-center gap-1">
                                      <svg
                                        className="w-3 h-3"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                        />
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                        />
                                      </svg>
                                      {grant.geography}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </>
    );
  }
};

export default PerformanceReport;
