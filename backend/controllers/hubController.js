const Hub = require('../models/Hub');
const { cache, HUBS_KEY } = require('../config/cache');

// GET /api/v1/hubs  (cached for 60s, X-Cache: HIT | MISS)
async function listHubs(req, res) {
  const cached = cache.get(HUBS_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, count: cached.length, hubs: cached });
  }

  const hubs = await Hub.find().sort({ name: 1 }).lean();
  cache.set(HUBS_KEY, hubs);

  res.set('X-Cache', 'MISS');
  res.status(200).json({ success: true, count: hubs.length, hubs });
}

// PATCH /api/v1/hubs/:id  -> toggles isOperational and invalidates the cache
async function toggleHub(req, res) {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  cache.del(HUBS_KEY); // next GET /hubs is a MISS and shows the updated hub

  res.status(200).json({ success: true, hub });
}

module.exports = { listHubs, toggleHub };
