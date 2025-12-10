const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

function generateTestFrame(text) {
  const canvas = require('canvas');
  const { createCanvas } = canvas;

  const width = 640;
  const height = 480;
  const canvasObj = createCanvas(width, height);
  const ctx = canvasObj.getContext('2d');

  const hue = (Date.now() / 10) % 360;
  ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'white';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = '24px Arial';
  ctx.fillText(new Date().toLocaleTimeString(), width / 2, height / 2 + 60);

  return canvasObj.toBuffer('image/jpeg', { quality: 0.8 });
}

function streamMJPEG(req, res, eyeName) {
  res.writeHead(200, {
    'Content-Type': 'multipart/x-mixed-replace; boundary=frame',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Pragma': 'no-cache'
  });

  const sendFrame = () => {
    try {
      const frameBuffer = generateTestFrame(eyeName.toUpperCase());

      res.write('--frame\r\n');
      res.write('Content-Type: image/jpeg\r\n');
      res.write(`Content-Length: ${frameBuffer.length}\r\n\r\n`);
      res.write(frameBuffer);
      res.write('\r\n');
    } catch (error) {
      console.error(`Error generating frame for ${eyeName}:`, error);
    }
  };

  const intervalId = setInterval(sendFrame, 33);

  req.on('close', () => {
    clearInterval(intervalId);
    console.log(`${eyeName} stream closed`);
  });

  sendFrame();
}

app.get('/left', (req, res) => {
  console.log('Left eye stream requested');
  streamMJPEG(req, res, 'LEFT EYE');
});

app.get('/right', (req, res) => {
  console.log('Right eye stream requested');
  streamMJPEG(req, res, 'RIGHT EYE');
});

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>双目MJPEG流测试</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 1400px;
          margin: 50px auto;
          padding: 20px;
          background: #f0f0f0;
        }
        h1 { text-align: center; color: #333; }
        .container {
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .stream-box {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .stream-box h2 {
          margin-top: 0;
          color: #555;
        }
        img {
          display: block;
          border: 2px solid #ddd;
          border-radius: 4px;
        }
        .info {
          background: white;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 20px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        code {
          background: #f4f4f4;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: 'Courier New', monospace;
        }
      </style>
    </head>
    <body>
      <h1>双目MJPEG图片流服务器</h1>
      <div class="info">
        <h3>API端点:</h3>
        <p><strong>左眼:</strong> <code>http://localhost:${PORT}/left</code></p>
        <p><strong>右眼:</strong> <code>http://localhost:${PORT}/right</code></p>
      </div>
      <div class="container">
        <div class="stream-box">
          <h2>左眼流</h2>
          <img src="/left" alt="Left Eye Stream" width="640" height="480">
        </div>
        <div class="stream-box">
          <h2>右眼流</h2>
          <img src="/right" alt="Right Eye Stream" width="640" height="480">
        </div>
      </div>
    </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`MJPEG流服务器运行在 http://localhost:${PORT}`);
  console.log(`左眼流: http://localhost:${PORT}/left`);
  console.log(`右眼流: http://localhost:${PORT}/right`);
  console.log(`测试页面: http://localhost:${PORT}`);
});
