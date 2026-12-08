const { EventEmitter } = require('events');

class ParcelEvents extends EventEmitter {}

// one shared instance for the whole app
const parcelEvents = new ParcelEvents();

module.exports = parcelEvents;
