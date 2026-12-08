const parcelEvents = require('../events/parcelEvents');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending an SMS after a parcel is booked (takes ~2 seconds)
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`${new Date().toISOString()} [NOTIFY] start  ${trackingId} -> ${email} (to ${destinationCity})`);
    await wait(2000);
    console.log(`${new Date().toISOString()} [NOTIFY] done   ${trackingId}`);
  } catch (err) {
    // never let a notification failure crash the server
    console.error(`${new Date().toISOString()} [NOTIFY] failed ${trackingId}: ${err.message}`);
  }
});
