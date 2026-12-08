require('dotenv').config({ quiet: true });
const app = require('./app');
const connectDB = require('./config/db');

// register event listeners once at start-up
require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`SwiftParcel API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
