export const CATEGORIES = [
  'Health', 'Education', 'Finance', 'Agriculture', 'Others'
];

export const CONTINENTS = [
  'West Africa', 'East Africa', 'North Africa', 'South Africa', 'Central Africa', 'Pan Africa',
];

export const STATUS_OPTIONS =[
    { value: 'not-applied', label: '📝 Not Applied', color: 'bg-gray-100 text-gray-700' },
    { value: 'applied', label: '✅ Applied', color: 'bg-blue-100 text-blue-700' },
    { value: 'under-review', label: '👀 Under Review', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'accepted', label: '🎉 Accepted', color: 'bg-green-100 text-green-700' },
    { value: 'rejected', label: '❌ Rejected', color: 'bg-red-100 text-red-700' },
    { value: 'waitlisted', label: '⏳ Waitlisted', color: 'bg-orange-100 text-orange-700' },
    { value: 'withdrawn', label: '🔙 Withdrawn', color: 'bg-purple-100 text-purple-700' },
    { value: 'not-applicable', label: 'N/A Not Applicable', color: 'bg-grey-100 text-red-700' }
  ];

export const sampleData = {
      "category_breakdown": [
        {
          "category": "Education",
          "stats": {
            "application_rate": 20.0,
            "applied": 1,
            "rejected": 0,
            "scraped": 5,
            "win_rate": 100,
            "won": 1
          },
          "won_grants": ["Educational Innovation Grant"]
        },
        {
          "category": "Finance",
          "stats": {
            "application_rate": 11.1,
            "applied": 1,
            "rejected": 1,
            "scraped": 9,
            "win_rate": 0,
            "won": 0
          },
          "won_grants": []
        },
        {
          "category": "Health",
          "stats": {
            "application_rate": 25.0,
            "applied": 1,
            "rejected": 0,
            "scraped": 4,
            "win_rate": 100,
            "won": 1
          },
          "won_grants": ["Global Health Innovation"]
        },
        {
          "category": "Others",
          "stats": {
            "application_rate": 14.3,
            "applied": 4,
            "rejected": 2,
            "scraped": 28,
            "win_rate": 50,
            "won": 2
          },
          "won_grants": ["Climate Action Fund", "Innovation Hub Grant"]
        }
      ],
      "generated_at": "2025-09-14T01:56:57.945772",
      "overall_performance": {
        "application_rate": 14.6,
        "total_applied": 7,
        "total_rejected": 3,
        "total_scraped": 48,
        "total_won": 4,
        "win_rate": 57.1
      },
      "patterns_analysis": {
        "message": "Health and Education categories show highest win rates. Focus on these sectors for better ROI."
      },
      "report_period": {
        "duration_days": 90,
        "end_date": "2025-09-14",
        "start_date": "2025-06-16"
      }
    };
