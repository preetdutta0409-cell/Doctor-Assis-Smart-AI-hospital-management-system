const admin = require('firebase-admin');
require('dotenv').config();

// Initialize Firebase Admin SDK
let db;

try {
  // Path to your service account key JSON file
  const serviceAccount = require('./serviceAccountKey.json');

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

  db = admin.firestore();
  console.log('✅ Firestore connected successfully');
} catch (error) {
  console.error('❌ Error connecting to Firestore:', error.message);
  console.log('\n⚠️  SETUP REQUIRED:');
  console.log('1. Create a Google Cloud project');
  console.log('2. Enable Firestore Database');
  console.log('3. Create a service account');
  console.log('4. Download the JSON key file');
  console.log('5. Save it as: backend/config/serviceAccountKey.json');
  console.log('\nFor detailed instructions, see SETUP_GUIDE.md\n');
  process.exit(1);
}

module.exports = { db, admin };
