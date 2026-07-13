const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const sa = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../firebasePrivateConfig.json'), 'utf8'),
);

admin.initializeApp({
  credential: admin.credential.cert(sa),
  projectId: sa.project_id,
});

async function main() {
  // Verify Firestore connectivity
  await admin.firestore().collection('_health').doc('ping').set({
    ok: true,
    at: new Date().toISOString(),
  });
  console.log('Firestore OK');

  // List auth providers hint
  console.log('Ensure Email/Password is enabled in Firebase Console → Authentication → Sign-in method');
}

main().catch((e) => {
  console.error('Firebase check failed:', e.message);
  process.exit(1);
});
