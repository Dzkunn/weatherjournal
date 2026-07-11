const express = require('express');
const router = express.Router();
const {
  getCurrentWeather,
  getAllJournals,
  getJournalById,
  createJournal,
  updateJournal,
  deleteJournal,
} = require('../controllers/weatherController');

// ── Weather API (External API Proxy) ─────────────────────────────────────────
// GET /api/weather/current?city=Jakarta
router.get('/weather/current', getCurrentWeather);

// ── Journals CRUD ─────────────────────────────────────────────────────────────
// SELECT — GET all journals
router.get('/journals', getAllJournals);

// SELECT — GET single journal by ID
router.get('/journals/:id', getJournalById);

// INSERT — POST create new journal
router.post('/journals', createJournal);

// UPDATE — PUT update journal notes
router.put('/journals/:id', updateJournal);

// DELETE — DELETE journal
router.delete('/journals/:id', deleteJournal);

module.exports = router;
