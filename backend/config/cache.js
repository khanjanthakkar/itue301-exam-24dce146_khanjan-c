const NodeCache = require('node-cache');

// single shared in-memory cache, entries live for 60 seconds
const cache = new NodeCache({ stdTTL: 60 });

const HUBS_KEY = 'hubs:all';

module.exports = { cache, HUBS_KEY };
