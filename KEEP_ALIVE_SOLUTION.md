// Add this to your server/src/app.js

// Health check endpoint (already exists)
// Add a simple keep-alive mechanism

// Optional: Log when server wakes up
let lastPing = Date.now();

app.get('/api/health', (req, res) => {
  const now = Date.now();
  const timeSinceLastPing = Math.floor((now - lastPing) / 1000);
  lastPing = now;
  
  res.json({ 
    status: 'ok',
    uptime: process.uptime(),
    timeSinceLastPing: `${timeSinceLastPing}s`
  });
});
