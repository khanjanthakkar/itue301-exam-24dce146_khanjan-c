const Hub = require('../models/Hub');

// GET /api/v1/hubs
async function listHubs(req, res) {
  const hubs = await Hub.find().sort({ name: 1 });
  res.status(200).json({ success: true, count: hubs.length, hubs });
}

// PATCH /api/v1/hubs/:id  -> toggles isOperational
async function toggleHub(req, res) {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  res.status(200).json({ success: true, hub });
}

module.exports = { listHubs, toggleHub };
