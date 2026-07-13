const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const sa = JSON.parse(
  fs.readFileSync(path.join(root, 'firebasePrivateConfig.json'), 'utf8'),
);

const lanIp = process.argv[2] || '192.168.63.105';

const serverEnv = `NODE_ENV=development
PORT=3000
FIREBASE_PROJECT_ID=${sa.project_id}
FIREBASE_CLIENT_EMAIL=${sa.client_email}
FIREBASE_PRIVATE_KEY="${sa.private_key.replace(/\n/g, '\\n')}"
FIREBASE_STORAGE_BUCKET=ting-65d2b.firebasestorage.app
CORS_ORIGINS=http://localhost:8081,http://localhost:19006,exp://localhost:8081,http://${lanIp}:8081,exp://${lanIp}:8081,http://${lanIp}:19006
LOG_LEVEL=info
`;

const mobileEnv = `EXPO_PUBLIC_API_URL=http://${lanIp}:3000
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyC4AUl39iPHeyC-EaW1zxvZZeV6c5VGgq8
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=ting-65d2b.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=ting-65d2b
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=ting-65d2b.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=493065303783
EXPO_PUBLIC_FIREBASE_APP_ID=1:493065303783:web:137704e1c12ff4233d9442
`;

fs.writeFileSync(path.join(root, 'apps/server/.env'), serverEnv);
fs.writeFileSync(path.join(root, 'apps/mobile/.env'), mobileEnv);
console.log('Created apps/server/.env and apps/mobile/.env');
console.log('API URL for mobile:', `http://${lanIp}:3000`);
