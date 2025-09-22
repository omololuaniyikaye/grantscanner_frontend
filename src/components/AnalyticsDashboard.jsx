import React, { useMemo } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    ChartDataLabels
);

const AnalyticsDashboard = ({ grants }) => {
    const financialInsights = useMemo(() => {
        const extractAmount = (amountStr) => {
            if (!amountStr || typeof amountStr !== 'string') return 0;

            if (amountStr.includes(' - ') || amountStr.includes(' to ')) {
                const parts = amountStr.split(/ - | to /);
                if (parts.length === 2) {
                    const min = extractSingleAmount(parts[0]);
                    const max = extractSingleAmount(parts[1]);
                    return min > 0 && max > 0 ? (min + max) / 2 : Math.max(min, max);
                }
            }

            return extractSingleAmount(amountStr);
        };

        const extractSingleAmount = (str) => {
            if (!str || typeof str !== 'string') return 0;

            const original = str.trim();
            const cleanStr = str.toLowerCase().trim();

            const rangeMatch = cleanStr.match(/(\$?[\d,]+(?:\.\d+)?(?:\s*(?:million|thousand|billion|k|m|b))?)\s*to\s*(\$?[\d,]+(?:\.\d+)?(?:\s*(?:million|thousand|billion|k|m|b))?)/);
            if (rangeMatch) {
                const min = extractSingleValue(rangeMatch[1]);
                const max = extractSingleValue(rangeMatch[2]);
                return Math.max(min, max);
            }

            return extractSingleValue(original);
        };

        const extractSingleValue = (str) => {
            if (!str || typeof str !== 'string') return 0;

            const cleanStr = str.toLowerCase().trim();

            const upToMatch = cleanStr.match(/up\s+to\s+\$?([\d,]+(?:\.\d+)?)\s*(million|thousand|billion|k|m|b)?/);
            if (upToMatch) {
                return processNumberWithMultiplier(upToMatch[1], upToMatch[2]);
            }

            const numberMatch = cleanStr.match(/\$?([\d,]+(?:\.\d+)?)\s*(million|thousand|billion|k|m|b)?/);
            if (numberMatch) {
                return processNumberWithMultiplier(numberMatch[1], numberMatch[2]);
            }

            return 0;
        };

        const processNumberWithMultiplier = (numberStr, multiplier) => {
            if (!numberStr) return 0;

            const num = parseFloat(numberStr.replace(/,/g, ''));
            if (isNaN(num)) return 0;

            const multipliers = {
                'k': 1000,
                'thousand': 1000,
                'm': 1000000,
                'million': 1000000,
                'b': 1000000000,
                'billion': 1000000000
            };

            const mult = multipliers[multiplier?.toLowerCase()] || 1;
            return num * mult;
        };

        const categoryFunding = {};
        const regionFunding = {};
        let totalFunding = 0;
        let validAmountCount = 0;

        grants.forEach(grant => {
            const amount = extractAmount(grant.amount);

            if (amount > 0) {
                if (!categoryFunding[grant.category]) {
                    categoryFunding[grant.category] = { total: 0, count: 0 };
                }
                categoryFunding[grant.category].total += amount;
                categoryFunding[grant.category].count += 1;

                const region = grant.geography || grant.continent || 'Unknown';
                if (!regionFunding[region]) {
                    regionFunding[region] = { total: 0, count: 0 };
                }
                regionFunding[region].total += amount;
                regionFunding[region].count += 1;

                totalFunding += amount;
                validAmountCount++;
            }
        });

        const avgFunding = validAmountCount > 0 ? totalFunding / validAmountCount : 0;

        const topCategories = Object.entries(categoryFunding)
            .sort(([, a], [, b]) => b.total - a.total)
            .slice(0, 2);

        const topRegions = Object.entries(regionFunding)
            .sort(([, a], [, b]) => b.total - a.total)
            .slice(0, 2);

        return {
            totalFunding,
            avgFunding,
            topCategories,
            topRegions
        };
    }, [grants]);

    const formatCurrency = (amount) => {
        if (amount >= 1000000000) {
            return `$${(amount / 1000000000).toFixed(1)}B`;
        } else if (amount >= 1000000) {
            return `$${(amount / 1000000).toFixed(1)}M`;
        } else if (amount >= 1000) {
            return `$${(amount / 1000).toFixed(0)}K`;
        } else {
            return `$${Math.round(amount).toLocaleString()}`;
        }
    };

    const truncateText = (text, maxLength) => {
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    };

    const nextDeadline = useMemo(() => {
        const upcoming = grants
            .filter(grant => {
                const deadline = new Date(grant.deadline);
                const today = new Date();
                const validStatuses = ["not-applied", "not-applicable"];
                return deadline > today && validStatuses.includes(grant.status);
            })
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

        return upcoming.length > 0 ? upcoming[0] : null;
    }, [grants]);

    const getDeadlineInfo = (deadline) => {
        if (!deadline) return { daysUntil: null, deadlineClass: '' };

        const deadlineDate = new Date(deadline);
        const today = new Date();
        const daysUntil = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

        let deadlineClass = 'text-green-600';
        if (daysUntil <= 7) deadlineClass = 'text-red-600';
        else if (daysUntil <= 30) deadlineClass = 'text-yellow-600';

        return { daysUntil, deadlineClass };
    };

    // Category chart data with improved configuration
    const categoryData = useMemo(() => {
        const categoryCounts = {};
        grants.forEach(grant => {
            categoryCounts[grant.category] = (categoryCounts[grant.category] || 0) + 1;
        });

        return {
            labels: Object.keys(categoryCounts),
            datasets: [{
                data: Object.values(categoryCounts),
                backgroundColor: [
                    '#3B82F6', // Blue
                    '#10B981', // Green
                    '#F59E0B', // Amber
                    '#EF4444', // Red
                    '#8B5CF6', // Purple
                    '#06B6D4', // Cyan
                ],
                borderWidth: 0.5,
                borderColor: '#ffffff'
            }]
        };
    }, [grants]);

    // Enhanced doughnut chart options to show numbers
    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    boxWidth: 12,
                    font: {
                        size: 11
                    },
                    padding: 10,
                    generateLabels: function (chart) {
                        const data = chart.data;
                        if (data.labels.length && data.datasets.length) {
                            return data.labels.map((label, i) => {
                                const value = data.datasets[0].data[i];
                                return {
                                    text: `${label}: ${value}`,
                                    fillStyle: data.datasets[0].backgroundColor[i],
                                    strokeStyle: data.datasets[0].borderColor || '#fff',
                                    lineWidth: 2,
                                    hidden: false,
                                    index: i
                                };
                            });
                        }
                        return [];
                    }
                }
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: ${value} (${percentage}%)`;
                    }
                }
            },
            datalabels: {
                color: '#fff',
                font: {
                    weight: 'bold',
                    size: 14
                },
                formatter: (value, context) => {
                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                    const percentage = ((value / total) * 100).toFixed(0);
                    return value > 0 ? `${value}\n(${percentage}%)` : '';
                },
                textAlign: 'center'
            }
        }
    };

    // Status data with improved configuration
    const statusData = useMemo(() => {
        const { applied, notApplicable, notApplied } = grants.reduce(
            (acc, g) => {
                if (g.status === 'not-applicable') acc.notApplicable++;
                else if (g.status === 'not-applied') acc.notApplied++;
                else acc.applied++;
                return acc;
            },
            { applied: 0, notApplicable: 0, notApplied: 0 }
        );

        return {
            labels: ['Applied', 'Not Applied', 'Not Applicable'],
            datasets: [{
                label: 'Grant Status',
                data: [applied, notApplied, notApplicable],
                backgroundColor: ['#10B981', '#EF4444', '#F59E0B'],
                borderColor: ['#059669', '#DC2626', '#D97706'],
                borderWidth: 2
            }]
        };
    }, [grants]);

    // Enhanced bar chart options to show numbers
    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        return `${context.label}: ${context.parsed.y} grants`;
                    }
                }
            },
            datalabels: {
                anchor: 'end',
                align: 'top',
                color: '#374151',
                font: {
                    weight: 'bold',
                    size: 12
                },
                formatter: (value) => {
                    return value > 0 ? value : '';
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    stepSize: 1,
                    font: {
                        size: 11
                    }
                },
                grid: {
                    color: '#e5e7eb'
                },
                grace: '10%'
            },
            x: {
                ticks: {
                    font: {
                        size: 11
                    }
                },
                grid: {
                    display: false
                }
            }
        }
    };

    return (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 mb-5 shadow-xl">
            <h2 className="text-xl font-bold text-gray-800 mb-5">📊 Analytics Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">

                {/* Category Chart */}
                <div className="bg-gray-50 rounded-2xl p-5 min-h-80">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">📂 Grant Categories</h3>
                    <div className="flex items-center justify-center h-64">
                        <div className="h-64 w-full">
                            <Doughnut data={categoryData} options={doughnutOptions} />
                        </div>
                    </div>
                </div>

                {/* Financial Insights */}
                <div className="bg-gray-50 rounded-2xl p-5">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">💰 Financial Insights</h3>
                    <div className="space-y-4">
                        {/* Total Stats Row */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                                <span className="block text-lg font-bold text-blue-600">
                                    {financialInsights.totalFunding > 0 ? formatCurrency(financialInsights.totalFunding) : 'N/A'}
                                </span>
                                <span className="block text-xs text-gray-600 uppercase tracking-wide">Total Available</span>
                            </div>
                            <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                                <span className="block text-lg font-bold text-blue-600">
                                    {financialInsights.avgFunding > 0 ? formatCurrency(financialInsights.avgFunding) : 'N/A'}
                                </span>
                                <span className="block text-xs text-gray-600 uppercase tracking-wide">Avg Grant</span>
                            </div>
                        </div>

                        {/* Top Insights */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h4 className="text-sm font-semibold text-blue-600 mb-2 text-center uppercase tracking-wide">📂 Top Categories</h4>
                                <div className="space-y-1">
                                    {financialInsights.topCategories.length > 0 ? (
                                        financialInsights.topCategories.map(([name, data], index) => (
                                            <div key={index} className="flex justify-between items-center p-2 bg-white rounded-lg shadow-sm">
                                                <span className="text-xs text-gray-700 font-medium">
                                                    {truncateText(name, 6)} ({data.count})
                                                </span>
                                                <span className="text-xs font-bold text-green-600">
                                                    {formatCurrency(data.total)}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-2 bg-white rounded-lg shadow-sm">
                                            <span className="text-xs text-gray-500">No data</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-blue-600 mb-2 text-center uppercase tracking-wide">🌍 Top Regions</h4>
                                <div className="space-y-1">
                                    {financialInsights.topRegions.length > 0 ? (
                                        financialInsights.topRegions.map(([name, data], index) => (
                                            <div key={index} className="flex justify-between items-center p-2 bg-white rounded-lg shadow-sm">
                                                <span className="text-xs text-gray-700 font-medium">
                                                    {truncateText(name, 6)} ({data.count})
                                                </span>
                                                <span className="text-xs font-bold text-green-600">
                                                    {formatCurrency(data.total)}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-2 bg-white rounded-lg shadow-sm">
                                            <span className="text-xs text-gray-500">No data</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status Chart */}
                <div className="bg-gray-50 rounded-2xl p-5 min-h-80">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">📈 Application Status</h3>
                    <div className="flex items-center justify-center h-64">
                        <div className="h-64 w-full">
                            <Bar data={statusData} options={barOptions} />
                        </div>
                    </div>
                </div>

                {/* Next Deadline */}
                <div className="bg-gray-50 rounded-2xl p-5">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">⏰ Next Deadline</h3>
                    <div className="text-center">
                        {nextDeadline ? (
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-3 text-sm">{nextDeadline.title}</h4>
                                <div className={`text-xl font-bold mb-2 ${getDeadlineInfo(nextDeadline.deadline).deadlineClass}`}>
                                    {getDeadlineInfo(nextDeadline.deadline).daysUntil} days remaining
                                </div>
                                <p className="text-gray-600 text-sm">Deadline: {nextDeadline.deadline}</p>
                                <p className="text-gray-600 text-sm">{nextDeadline.funder}</p>
                                <p className="text-gray-500 text-xs mt-2">
                                    Status: {nextDeadline.applied ? '✅ Applied' : '📝 Not Applied'}
                                </p>
                            </div>
                        ) : (
                            <p className="text-gray-600">No upcoming deadlines for unapplied grants</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;