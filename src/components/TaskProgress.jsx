{isActiveCapture && (
            <div className="lg:col-span-1">
              <div className="bg-white/70 backdrop-blur-md rounded-xl p-4 shadow-sm border-2 border-indigo-200">
                <div className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <svg
                    className="w-4 h-4 text-indigo-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                    />
                  </svg>
                  Task Progress
                </div>
                <div className="space-y-1">
                  {[
                    { key: "research", label: "Research" },
                    { key: "proposal", label: "Proposal" },
                    { key: "proposal_review", label: "Proposal Review" },
                  ].map(({ key, label }) => {
                    const status = todoStatus[key];
                    const isDone = status === "Done";
                    const isOngoing = status === "Ongoing";
                    const isNotDone = status === "Not done";

                    return (
                      <div
                        key={key}
                        className="flex items-center gap-3 transition-all"
                      >
                        <div
                          className={`w-3 h-3 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                            isDone
                              ? "bg-green-500 border-green-500"
                              : isOngoing
                              ? "bg-yellow-400 border-yellow-400"
                              : isNotDone
                              ? "bg-red-400 border-red-400"
                              : "bg-gray-200 border-gray-300"
                          }`}
                        >
                          {isDone && (
                            <svg
                              className="w-2 h-2 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="3"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                          {isOngoing && (
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                          )}
                          {isNotDone && (
                            <svg
                              className="w-3.5 h-3.5 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="3"
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          )}
                        </div>
                        <div className="">
                          <div
                            className={`text-xs font-semibold ${
                              isDone
                                ? "text-green-700"
                                : isOngoing
                                ? "text-yellow-700"
                                : isNotDone
                                ? "text-red-700"
                                : "text-gray-600"
                            }`}
                          >
                            {label}
                          </div>
                          {/* <div className="text-[10px] text-gray-500 font-medium">
                            {status}
                          </div> */}
                        </div>
                      </div>
                    );
                  })}