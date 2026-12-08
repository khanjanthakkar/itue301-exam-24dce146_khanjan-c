const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// charge = (50 + 20 x weightKg), x1.5 for express, rounded to nearest rupee
const calculateCharge = (weightKg, serviceType) =>
  Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));

const generateTrackingId = () => `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

// :id may be the Mongo _id or the trackingId
const findQuery = (id) => (mongoose.isValidObjectId(id) ? { _id: id } : { trackingId: id });

// POST /api/v1/parcels
async function bookParcel(req, res) {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
  }

  // charge is always computed on the server; any client-sent charge is ignored
  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge: calculateCharge(weightKg, serviceType),
  });

  // fire-and-forget: the 201 below does not wait for the notification
  const customer = await Customer.findById(req.user.id).select('email').lean();
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer ? customer.email : 'unknown',
  });

  res.status(201).json({ success: true, parcel });
}

// GET /api/v1/parcels/my
async function myParcels(req, res) {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');

  res.status(200).json({ success: true, count: parcels.length, parcels });
}

// GET /api/v1/parcels  (agent) -> every parcel, newest first
async function allParcels(req, res) {
  const parcels = await Parcel.find()
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')
    .populate('customerId', 'name phone');

  res.status(200).json({ success: true, count: parcels.length, parcels });
}

// PATCH /api/v1/parcels/:id/cancel  (owner only, only while 'booked')
async function cancelParcel(req, res) {
  const parcel = await Parcel.findOne(findQuery(req.params.id));
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: `Cannot cancel a parcel that is ${parcel.status}` });
  }

  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city');

  res.status(200).json({ success: true, parcel });
}

// PATCH /api/v1/parcels/:id/status  (agent) body: { status }
async function updateStatus(req, res) {
  const { status } = req.body || {};
  const parcel = await Parcel.findOne(findQuery(req.params.id));
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }

  const current = FLOW.indexOf(parcel.status);
  const next = FLOW.indexOf(status);

  // only a single step forward is allowed
  if (current === -1 || next !== current + 1) {
    return res.status(400).json({
      success: false,
      message: `Invalid status move: ${parcel.status} -> ${status}`,
    });
  }

  parcel.status = status;
  await parcel.save();

  res.status(200).json({ success: true, parcel });
}

module.exports = { bookParcel, myParcels, allParcels, cancelParcel, updateStatus, calculateCharge };
