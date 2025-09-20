# Hogwarts Frontend

This is the frontend application for the Hogwarts table assessment for Astrome. It features a minimal UI with the required inputs for togglign live updates and setting a time frame for the data displayed. The application communicates via a websocket to the backend. 

## Tech Stack 

- Framework: React 18+

- Build Tool: Vite for a fast development experience.

- Styling: Tailwind CSS for a utility-first styling workflow.

- Communication: Native Browser WebSocket API for real-time communication with the backend.

## Basic operation and Data Flow

1. Initial Connection: When the application loads, it immediately establishes a WebSocket connection to the backend server.

2. Initial Data Fetch: Once connected, it sends a message requesting the default "All Time" leaderboard data.

3. Listening for Updates: The application continuously listens for messages from the WebSocket.

4. Handling Notifications: When it receives a simple "update" string message via a broadcast, it sends a message back to the server, containing the currently selected time window (e.g., "5m").

5. UI Update: The server responds with a JSON object containing the latest leaderboard scores. The frontend parses this data and updates the UI

## Local setup and Deployment

1. Download and extract the complete code base (Backend + Frontend)

2. Navigate to the frontend directory

    ```
    cd path/to/your/project/hogwarts_leaderboard/frontend/
    ```

3. Install the required dependencies using npm

    ```
    npm install
    ```

4. Run the Development server 

    ```
    npm run dev
    ```

This should start a development server on port 5173. The application should now be accessible on the url provided by vite (default url http://localhost:5173/)

Make sure to start the backend server as well, and set the same url in the .env file.
