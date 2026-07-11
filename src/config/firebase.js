const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

let db;

function initFirebase() {
  if (admin.apps.length === 0) {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    const resolvedPath = serviceAccountPath ? path.resolve(serviceAccountPath) : null;

    if (resolvedPath && fs.existsSync(resolvedPath)) {
      // Gunakan service account JSON file (cara paling umum untuk development)
      const serviceAccount = require(resolvedPath);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.FIREBASE_PROJECT_ID,
      });
      console.log('✅ Firebase Admin SDK initialized (service account)');
    } else if (resolvedPath && !fs.existsSync(resolvedPath)) {
      // File service account tidak ditemukan — tampilkan pesan jelas
      console.error('\n❌ ERROR: File serviceAccountKey.json tidak ditemukan!');
      console.error('   Path yang dicari:', resolvedPath);
      console.error('\n📋 Cara mendapatkan file ini:');
      console.error('   1. Buka Firebase Console → https://console.firebase.google.com/');
      console.error('   2. Pilih project kamu');
      console.error('   3. Klik ikon ⚙️ (Project Settings)');
      console.error('   4. Tab "Service accounts" → "Generate new private key"');
      console.error('   5. Simpan file JSON sebagai: backend/serviceAccountKey.json');
      console.error('   6. Restart server ini\n');
      process.exit(1); // Keluar dengan pesan yang jelas
    } else {
      // Gunakan Application Default Credentials
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID,
      });
      console.log('✅ Firebase Admin SDK initialized (Application Default Credentials)');
    }
  }

  db = admin.firestore();
  return db;
}

function getDb() {
  if (!db) {
    return initFirebase();
  }
  return db;
}

module.exports = { initFirebase, getDb };
