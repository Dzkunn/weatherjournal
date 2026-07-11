const axios = require('axios');
require('dotenv').config();

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID;
// Endpoint Realtime Database region US (us-central1) - pakai firebaseio.com
const RTDB_BASE = `https://${PROJECT_ID}-default-rtdb.firebaseio.com`;

// ── SELECT — GET ALL JOURNALS ───────────────────────────────────────────────
const getAllJournals = async (req, res) => {
  try {
    const response = await axios.get(`${RTDB_BASE}/journals.json`);
    const data = response.data || {};
    
    // Ubah format key-value JSON dari Realtime Database menjadi array of objects
    const journals = Object.entries(data).map(([id, val]) => ({
      id,
      ...val,
    }));

    // Urutkan berdasarkan tanggal dibuat (terbaru dahulu)
    journals.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({ success: true, data: journals, count: journals.length });
  } catch (error) {
    console.error('getAllJournals error:', error.message);
    res.status(500).json({ success: false, message: 'Gagal mengambil data jurnal' });
  }
};

// ── SELECT — GET SINGLE JOURNAL ─────────────────────────────────────────────
const getJournalById = async (req, res) => {
  try {
    const response = await axios.get(`${RTDB_BASE}/journals/${req.params.id}.json`);
    const data = response.data;

    if (!data) {
      return res.status(404).json({ success: false, message: 'Jurnal tidak ditemukan' });
    }

    res.json({ success: true, data: { id: req.params.id, ...data } });
  } catch (error) {
    console.error('getJournalById error:', error.message);
    res.status(500).json({ success: false, message: 'Gagal mengambil data jurnal' });
  }
};

// ── INSERT — CREATE NEW JOURNAL ─────────────────────────────────────────────
const createJournal = async (req, res) => {
  const {
    city,
    country,
    temperature,
    feels_like,
    humidity,
    description,
    icon,
    icon_url,
    wind_speed,
    pressure,
    notes,
  } = req.body;

  if (!city || temperature === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Field "city" dan "temperature" wajib diisi',
    });
  }

  try {
    // Ambil semua jurnal untuk generate ID sequential (JRN001, JRN002, dst)
    const allResponse = await axios.get(`${RTDB_BASE}/journals.json`);
    const existing = allResponse.data || {};
    const count = Object.keys(existing).length;
    const newId = `JRN${String(count + 1).padStart(3, '0')}`;

    const journalData = {
      id_jurnal: newId,
      city: city || '',
      country: country || '',
      temperature: temperature ?? 0,
      feels_like: feels_like ?? 0,
      humidity: humidity ?? 0,
      description: description || '',
      icon: icon || '',
      icon_url: icon_url || '',
      wind_speed: wind_speed ?? 0,
      pressure: pressure ?? 0,
      notes: notes || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // PUT ke Realtime Database dengan ID explicit seperti JRN001
    await axios.put(`${RTDB_BASE}/journals/${newId}.json`, journalData);

    res.status(201).json({
      success: true,
      message: 'Jurnal berhasil disimpan',
      data: { id: newId, ...journalData },
    });
  } catch (error) {
    console.error('createJournal error:', error.message);
    res.status(500).json({ success: false, message: 'Gagal menyimpan jurnal' });
  }
};

// ── UPDATE — UPDATE JOURNAL NOTES ───────────────────────────────────────────
const updateJournal = async (req, res) => {
  const { notes } = req.body;

  if (notes === undefined) {
    return res.status(400).json({ success: false, message: 'Field "notes" wajib diisi' });
  }

  try {
    // Cek apakah data ada
    const checkResponse = await axios.get(`${RTDB_BASE}/journals/${req.params.id}.json`);
    if (!checkResponse.data) {
      return res.status(404).json({ success: false, message: 'Jurnal tidak ditemukan' });
    }

    // PATCH untuk update field notes & updated_at
    const updateData = {
      notes,
      updated_at: new Date().toISOString(),
    };
    await axios.patch(`${RTDB_BASE}/journals/${req.params.id}.json`, updateData);

    // Ambil data terbaru setelah diupdate
    const updatedResponse = await axios.get(`${RTDB_BASE}/journals/${req.params.id}.json`);
    res.json({
      success: true,
      message: 'Jurnal berhasil diupdate',
      data: { id: req.params.id, ...updatedResponse.data },
    });
  } catch (error) {
    console.error('updateJournal error:', error.message);
    res.status(500).json({ success: false, message: 'Gagal mengupdate jurnal' });
  }
};

// ── DELETE — DELETE JOURNAL ─────────────────────────────────────────────────
const deleteJournal = async (req, res) => {
  try {
    // Cek apakah data ada
    const checkResponse = await axios.get(`${RTDB_BASE}/journals/${req.params.id}.json`);
    if (!checkResponse.data) {
      return res.status(404).json({ success: false, message: 'Jurnal tidak ditemukan' });
    }

    // DELETE request
    await axios.delete(`${RTDB_BASE}/journals/${req.params.id}.json`);
    res.json({ success: true, message: 'Jurnal berhasil dihapus', id: req.params.id });
  } catch (error) {
    console.error('deleteJournal error:', error.message);
    res.status(500).json({ success: false, message: 'Gagal menghapus jurnal' });
  }
};

// ── GET WEATHER FROM OPENWEATHER API ────────────────────────────────────────
const getCurrentWeather = async (req, res) => {
  const { city } = req.query;

  if (!city) {
    return res.status(400).json({ success: false, message: 'Parameter "city" diperlukan' });
  }

  const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        q: city,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        lang: 'id',
      },
    });

    const data = response.data;
    const processedWeather = {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feels_like: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      icon_url: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      wind_speed: data.wind.speed,
      visibility: data.visibility ? Math.round(data.visibility / 1000) : null,
      pressure: data.main.pressure,
      timestamp: new Date().toISOString(),
    };

    res.json({ success: true, data: processedWeather });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ success: false, message: `Kota "${city}" tidak ditemukan` });
    }
    if (error.response?.status === 401) {
      return res.status(401).json({ success: false, message: 'API Key OpenWeather tidak valid' });
    }
    console.error('getCurrentWeather error:', error.message);
    res.status(500).json({ success: false, message: 'Gagal mengambil data cuaca' });
  }
};

module.exports = {
  getCurrentWeather,
  getAllJournals,
  getJournalById,
  createJournal,
  updateJournal,
  deleteJournal,
};
