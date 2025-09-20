import { useMemo, useState } from "react";

const HOUSES = {
  Gryff: { color: "bg-red-700", crest: "🦁" },
  Slyth: { color: "bg-green-800", crest: "🐍" },
  Raven: { color: "bg-blue-800", crest: "🦅" },
  Huff: { color: "bg-yellow-600", crest: "🦡" },
};

function CustomChart({leaderboardData}) {
  const [activeTooltip, setActiveTooltip] = useState(null); // State for mobile tooltip

  const handleTooltip = (e, house) => {
    e.stopPropagation(); // Prevent the main container's click from firing
    setActiveTooltip((prev) => (prev === house ? null : house));
    setTimeout(() => setActiveTooltip(null), 2000);
  };

  // Variables needed to render the graphs
  const maxScore = Math.max(...Object.values(leaderboardData), 1); // Maximum score by a house
  // Create a stable, alphabetically sorted list of houses. This is crucial for animations,
  // as it ensures React doesn't re-order the actual DOM elements.
  const stableHouseOrder = useMemo(() => Object.keys(HOUSES).sort(), []);

  // Determine the current visual ranking based on points.
  const houseRankings = useMemo(
    () =>
      Object.entries(leaderboardData)
        .sort(([, a], [, b]) => b - a)
        .map(([house]) => house),
    [leaderboardData]
  );

  return (
    <>
      {/*Horizontal bar chart for larger screens */}
      <div className="hidden sm:block relative h-[16rem]">
        {stableHouseOrder.map((house) => {
          const points = leaderboardData[house] || 0;
          const rank = houseRankings.indexOf(house);
          const topPosition = rank !== -1 ? rank * 4 : stableHouseOrder.length; // 4rem = h-12 (3rem) + gap (1rem)

          return (
            <div key={house} className="absolute w-full flex items-center gap-4 transition-transform duration-500 ease-in-out" style={{ transform: `translateY(${topPosition}rem)` }}>
              <div className="w-28 text-right font-bold text-lg pr-4">{house}</div>
              <div className="flex-1 bg-gray-700 rounded-l-md rounded-r-2xl h-12 shadow-inner overflow-hidden">
                <div
                  className={`${HOUSES[house]?.color || "bg-gray-500"} h-full rounded-l-md rounded-r-2xl flex items-center justify-end pr-4 transition-all duration-500 ease-out`}
                  style={{ width: `${(points / maxScore) * 100}%` }}
                >
                  <span className="font-bold text-lg text-white shadow-text">{points}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Vertical bar chart for smaller screens */}
      <div className="sm:hidden relative h-80 rounded-lg">
        {stableHouseOrder.map((house) => {
          const points = leaderboardData[house] || 0;
          const rank = houseRankings.indexOf(house);
          const leftPosition = rank !== -1 ? rank * 25 : -100; // Position in 25% width increments

          return (
            <div
              key={house}
              className="absolute bottom-0 flex flex-col-reverse items-center w-1/4 h-full pb-4 transition-all duration-500 ease-in-out cursor-pointer"
              style={{ left: `${leftPosition}%` }}
              onClick={(e) => handleTooltip(e, house)}
            >
              {activeTooltip === house && (
                <div className="absolute -top-2 bg-gray-900/80 text-white text-xs font-bold rounded py-1 px-3 z-20 pointer-events-none">
                  {house}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-[-4px] w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-gray-900/80"></div>
                </div>
              )}
              <div className="text-2xl mt-2">{HOUSES[house]?.crest || "❓"}</div>
              <div className="w-10/12 h-full flex flex-col-reverse rounded-t-md overflow-hidden bg-gray-700 shadow-inner">
                <div
                  className={`${HOUSES[house]?.color || "bg-gray-500"} w-full flex items-center justify-center transition-all duration-500 ease-out`}
                  style={{ height: `${(points / maxScore) * 100}%` }}
                >
                  <span className="font-bold text-lg text-white shadow-text -rotate-90 whitespace-nowrap">{points}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default CustomChart;
