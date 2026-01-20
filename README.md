# Transaction Telescope

A web-based CSV viewer with filtering, sorting, and column selection.

## TODO

- [x] Setup project structure
- [x] Frontend: Initialize React/Vite project
- [x] Backend: Create a Node.js/Express server to serve CSV data
- [x] Frontend: Develop UI components (file selector, data table, toolbar)
- [x] Frontend: Implement filtering, sorting, and column selection
- [x] Frontend: Add persistence with local storage
- [x] Frontend: Apply custom CSS for styling and printing
- [x] Containerize the application with Docker
- [x] Update README with build/run instructions

## How to Run

1.  **Build the Docker image:**
    ```bash
    docker build -t transaction-telescope .
    ```

2.  **Run the Docker container:**
    ```bash
    docker run -p 4444:4444 transaction-telescope
    ```

3.  **Access the application:**
    Open your web browser and navigate to `http://localhost:4444`.

## Development Notes

### Frontend
-   To run the frontend in development mode (with hot-reloading), navigate to the `frontend` directory and run `pnpm dev`. This will typically run on port 5173.
-   The frontend is configured to proxy API requests from `/api` to the backend running on `http://localhost:3001` (or `http://localhost:4444` if using the Docker container).

### Backend
-   To run the backend in development mode (with nodemon for auto-restarts), navigate to the `backend` directory and run `pnpm dev`. This will run on port 3001 by default.
-   The backend serves CSV files from the `data` directory. You can add more `.csv` files to this directory, and they will appear in the file selector.
