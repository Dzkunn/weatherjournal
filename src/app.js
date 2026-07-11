const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────
const weatherRoutes = require('./routes/weather');
app.use('/api', weatherRoutes);

// ── Root ──────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🌤️ WeatherJournal API is running!',
    version: '1.0.0',
    firebase_project: process.env.FIREBASE_PROJECT_ID,
    endpoints: {
      'GET /api/weather/current?city=Jakarta': 'Cuaca dari OpenWeather API',
      'GET /api/journals': 'SELECT semua jurnal',
      'GET /api/journals/:id': 'SELECT satu jurnal',
      'POST /api/journals': 'INSERT jurnal baru',
      'PUT /api/journals/:id': 'UPDATE catatan jurnal',
      'DELETE /api/journals/:id': 'DELETE jurnal',
    },
  });
});

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Endpoint ${req.method} ${req.path} tidak ditemukan` });
});

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 WeatherJournal Backend berjalan di http://localhost:${PORT}`);
  console.log(`🔥 Firebase Project: ${process.env.FIREBASE_PROJECT_ID}`);
  console.log(`\nEndpoints:`);
  console.log(`  GET    http://localhost:${PORT}/api/weather/current?city=Jakarta`);
  console.log(`  GET    http://localhost:${PORT}/api/journals`);
  console.log(`  POST   http://localhost:${PORT}/api/journals`);
  console.log(`  PUT    http://localhost:${PORT}/api/journals/:id`);
  console.log(`  DELETE http://localhost:${PORT}/api/journals/:id\n`);
});

module.exports = app;
