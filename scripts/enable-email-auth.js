const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const sa = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../firebasePrivateConfig.json'), 'utf8'),
);

async function main() {
  const auth = new google.auth.JWT({
    email: sa.client_email,
    key: sa.private_key,
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
  });
  await auth.authorize();

  const identity = google.identitytoolkit({
    version: 'v2',
    auth,
  });

  const projectId = sa.project_id;

  try {
    const current = await identity.projects.getConfig({
      name: `projects/${projectId}`,
    });

    const signIn = current.data.signIn ?? {};
    await identity.projects.updateConfig({
      name: `projects/${projectId}`,
      updateMask: 'signIn.email.enabled,signIn.allowDuplicateEmails',
      requestBody: {
        signIn: {
          ...signIn,
          email: { enabled: true, passwordRequired: true },
          allowDuplicateEmails: false,
        },
      },
    });
    console.log('Email/Password auth enabled');
  } catch (error) {
    console.warn('Could not auto-enable Email auth:', error.message);
    console.warn('Enable manually: Firebase Console → Authentication → Sign-in method → Email/Password');
  }
}

main();
