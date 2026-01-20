const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const port = process.env.PORT || 3001; // Use process.env.PORT if available, otherwise default to 3001

app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, "./data"); // Adjusted path as data is copied inside backend

// Serve static files (built frontend)
app.use(express.static(path.join(__dirname, "public")));

// Endpoint to list CSV files
app.get("/api/files", (req, res) => {
  // Changed to /api/files
  fs.readdir(dataDir, (err, files) => {
    if (err) {
      console.error("Error reading data directory:", err);
      return res.status(500).json({ error: "Unable to scan files" });
    }
    const csvFiles = files.filter(
      (file) => path.extname(file).toLowerCase() === ".csv",
    );
    res.json(csvFiles);
  });
});

// Endpoint to serve a specific CSV file
app.get("/api/file/:filename", (req, res) => {
  // Changed to /api/file/:filename
  const filename = req.params.filename;
  const filePath = path.join(dataDir, filename);

  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      console.error(`File not found: ${filePath}`, err);
      return res.status(404).json({ error: "File not found" });
    }

    res.sendFile(filePath, (err) => {
      if (err && !res.headersSent) {
        console.error(`Error sending file: ${filePath}`, err);
        res.status(500).json({ error: "Error sending file" });
      }
    });
  });
});

// For any other requests, serve the index.html from the frontend build
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
