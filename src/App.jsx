import { useState, useEffect, useRef } from "react";
import bg from "./assets/bg.png";
import "./App.css";
import CustomChart from "./components/CustomChart";

// Config
const WEBSOCKET_URL = import.meta.env.VITE_WS_URL;

const TIME_WINDOWS = [
  { value: "all", label: "All Time" },
  { value: "1h", label: "Last Hour" },
  { value: "5m", label: "Last 5 Mins" },
];

function App() {
  const [leaderboardData, setLeaderboardData] = useState({}); // stores the total points for each house
  const [timeWindow, setTimeWindow] = useState("all"); // stores the active time window
  const [isLive, setIsLive] = useState(false); // live mode flag, stores whether live updates are enabled
  const [connectionLoading, setConnectionLoading] = useState(true); // flag to check if websocket connection is currently being established
  const [isConnected, setIsConnected] = useState(false); // stores if an active websocket connection is established
  const ws = useRef(null); // ref to hold the WebSocket instance

  // Refs - used to avoid unnecessary state updates
  const isLiveRef = useRef(isLive);
  useEffect(() => {
    isLiveRef.current = isLive;
  }, [isLive]);

  const timeWindowRef = useRef(timeWindow);
  useEffect(() => {
    timeWindowRef.current = timeWindow;
  }, [timeWindow]);

  // WebSocket management
  useEffect(() => {
    const connectWebSocket = () => {
      ws.current = new WebSocket(WEBSOCKET_URL);

      ws.current.onopen = () => {
        console.log("WebSocket connected");
        setIsConnected(true);
        setConnectionLoading(false);
        setIsLive(true);
        // On new connection, immediately request the initial leaderboard data
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
          ws.current.send(timeWindowRef.current);
        }
      };

      ws.current.onclose = () => {
        // to handle unexpected closure of connection
        console.log("WebSocket disconnected");
        setIsConnected(false);
        // Attempt to reconnect after a delay
        setConnectionLoading(true);
        setTimeout(connectWebSocket, 3000);
      };

      ws.current.onerror = (error) => {
        console.error("WebSocket error:", error);
        setIsLive(false);
        setConnectionLoading(true);
        ws.current.close(); // Triggers the reconnection in the close block, hence resstarting on error
      };

      ws.current.onmessage = (event) => {
        if (event.data === "update") {
          // Sent by backend when there's an update.
          if (isLiveRef.current && ws.current && ws.current.readyState === WebSocket.OPEN) {
            // If live mode is on
            ws.current.send(timeWindowRef.current);
          }
        } else {
          // only other event is reciving the leaderboard data so parsing and updating the same
          try {
            const data = JSON.parse(event.data);
            setLeaderboardData(data);
          } catch (error) {
            console.error("Failed to parse leaderboard data:", error);
          }
        }
      };
    };

    connectWebSocket();

    // Cleanup
    return () => {
      if (ws.current) {
        // Prevent reconnection attempts when the component is intentionally unmounted
        ws.current.onclose = null;
        ws.current.close();
      }
    };
  }, []);

  // To request new data immediately when the time frame is changed
  const handleTimeWindowChange = (newTimeWindow) => {
    if (connectionLoading) return;
    setTimeWindow(newTimeWindow);
    // Request new data immediately when the time window changes
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(newTimeWindow);
    }
  };
  
    // To toggle between live and fixed modes
    const toggleLiveUpdates = () => {
      if (connectionLoading) return;
      setIsLive(!isLive);
    };

  return (
    <div className="text-white min-h-screen p-4 sm:p-8" style={{ backgroundImage: `url(${bg})`, backgroundSize: "cover", backgroundPositionY: "bottom" }}>
      <div className="absolute inset-0 bg-gray-900/80"></div>
      <div className="relative z-10 p-4 sm:p-8">
        <div className="max-w-4xl mx-auto text-yellow-600">
          {/* Header */}
          <header className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold font-serif">The Hogwarts Leaderboard</h1>
            <p className={`mt-2 text-lg ${isConnected ? "text-green-400" : "text-red-400"}`}>{isConnected ? "● Live" : "● Disconnected"}</p>
          </header>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8 p-4 bg-gray-800/80 rounded-lg shadow-lg">
            <button
              onClick={toggleLiveUpdates}
              className={`px-6 py-2 rounded-md font-semibold transition-all duration-300 w-full sm:w-auto
              ${isLive ? "bg-yellow-600 hover:bg-yellow-700 text-gray-900" : "bg-gray-600 hover:bg-gray-700 text-white"}`}
            >
              {connectionLoading ? "Connecting..." : isLive ? "❚❚ Pause Updates" : "► Resume Updates"}
            </button>
            <div className="bg-gray-700 rounded-md p-1 flex flex-col sm:flex-row">
              {TIME_WINDOWS.map((tw) => (
                <button
                  key={tw.value}
                  onClick={() => handleTimeWindowChange(tw.value)}
                  className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors duration-200 w-full sm:w-auto
                  ${timeWindow === tw.value ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-600"}`}
                >
                  {tw.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chart component with smooth transitions for dynamic updates */}
          <CustomChart leaderboardData={leaderboardData} />
          
        </div>
      </div>
    </div>
  );
}

export default App;
