# 🌤️ WeatherJournal — Backend API

REST API server untuk aplikasi WeatherJournal. Dibangun dengan **Node.js + Express** dan menggunakan **Firebase Firestore** sebagai database server.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Firebase Firestore
- **External API**: OpenWeather API
- **Bahasa**: JavaScript (CommonJS)

## Prasyarat

- Node.js v16+
- Akun Firebase (gratis di firebase.google.com)
- OpenWeather API Key (gratis di openweathermap.org)

## Setup

### 1. Clone & Install Dependencies

```bash
cd backend
npm install
```

### 2. Konfigurasi Firebase

1. Buka [Firebase Console](https://console.firebase.google.com/)
2. Pilih project **tempuraa** (atau buat project baru)
3. Aktifkan **Firestore Database** (pilih mode Production atau Test)
4. Pergi ke **Project Settings → Service Accounts**
5. Klik **Generate new private key** → unduh file JSON
6. Simpan file JSON tersebut di folder `backend/` dengan nama `serviceAccountKey.json`

### 3. Konfigurasi Environment Variables

```bash
cp .env.example .env
```

Edit file `.env`:

```env
PORT=3000
OPENWEATHER_API_KEY=isi_dengan_api_key_openweather_kamu
FIREBASE_PROJECT_ID=tempuraa
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
```

### 4. Jalankan Server

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Server akan berjalan di: `http://localhost:3000`

---

## REST API Endpoints

### Base URL: `http://localhost:3000/api`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/weather/current?city=Jakarta` | Ambil data cuaca dari OpenWeather API |
| `GET` | `/journals` | Ambil semua jurnal (SELECT) |
| `GET` | `/journals/:id` | Ambil satu jurnal by ID (SELECT) |
| `POST` | `/journals` | Buat jurnal baru (INSERT) |
| `PUT` | `/journals/:id` | Update catatan jurnal (UPDATE) |
| `DELETE` | `/journals/:id` | Hapus jurnal (DELETE) |

### Contoh Request

#### GET Cuaca
```
GET http://localhost:3000/api/weather/current?city=Jakarta
```

#### POST Simpan Jurnal
```json
POST http://localhost:3000/api/journals
Content-Type: application/json

{
  "city": "Jakarta",
  "country": "ID",
  "temperature": 32,
  "feels_like": 38,
  "humidity": 78,
  "description": "berawan",
  "icon": "04d",
  "icon_url": "https://openweathermap.org/img/wn/04d@2x.png",
  "wind_speed": 3.5,
  "pressure": 1008,
  "notes": "Hari ini sangat panas!"
}
```

#### PUT Update Catatan
```json
PUT http://localhost:3000/api/journals/:id
Content-Type: application/json

{
  "notes": "Catatan yang diupdate"
}
```

#### DELETE Hapus Jurnal
```
DELETE http://localhost:3000/api/journals/:id
```
