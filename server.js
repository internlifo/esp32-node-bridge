const express = require('express');
const app = express();

// Increase the payload parsing limit to handle large image text strings smoothly
app.use(express.json({ limit: '50mb' }));

// A global placeholder variable to store the image in temporary server RAM memory
let latestImageBase64 = "";
let lastUploadTime = "No images received yet";

// 📥 1. The API endpoint where your ESP32 pushes the data string
app.post('/upload', (req, res) => {
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ error: "Missing image string" });
  }

  // Save the Base64 image data inside the server memory layer
  latestImageBase64 = image;
  lastUploadTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }) + " (IST)";
  
  console.log(`📸 Image packet caught successfully at ${lastUploadTime}!`);
  return res.status(200).json({ status: "SUCCESS", message: "Image cached in memory!" });
});

// 🖥️ 2. The web page URL you can open in your browser to view the image
app.get('/view', (req, res) => {
  if (!latestImageBase64) {
    return res.send(`
      <style>body{font-family:sans-serif; background:#121212; color:#fff; text-align:center; padding-top:100px;}</style>
      <h1>📡 Image Receiver Hub</h1>
      <p>Standing by... Send an image from your PC/ESP32 pipeline to see it display here!</p>
    `);
  }

  // Render a clean webpage using the cached image data stream string
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>ESP32 Cloud Viewer</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #f8fafc; text-align: center; padding: 20px; }
        .card { background: #1e293b; max-width: 600px; margin: 30px auto; padding: 20px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.3); }
        img { max-width: 100%; border-radius: 8px; border: 3px solid #38bdf8; margin-top: 15px; }
        .timestamp { color: #38bdf8; font-weight: bold; }
      </style>
    </head>
    <body>
      <h1>📡 Live Cloud Dashboard</h1>
      <div class="card">
        <h3>Latest Received Image Asset:</h3>
        <p>Uploaded on: <span class="timestamp">${lastUploadTime}</span></p>
        <img src="data:image/jpeg;base64,${latestImageBase64}" alt="ESP32 Uploaded Visual" />
      </div>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🌐 Koyeb Receiver Bridge active on port ${PORT}`);
});