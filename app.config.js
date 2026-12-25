const { expo } = require('./app.json');

// In EAS builds, GOOGLE_SERVICES_JSON is a file environment variable and holds
// the path to the uploaded google-services.json. Locally, the file next to this
// config is used (it is git-ignored).
module.exports = () => ({
  ...expo,
  android: {
    ...expo.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
  },
});