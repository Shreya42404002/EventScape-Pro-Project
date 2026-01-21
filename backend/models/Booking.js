const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  userId: String,

  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event"
  },

  ticketId: {
    type: String,
    unique: true
  },

  qrData: String,

  bookedAt: {
    type: Date,
    default: Date.now
  },

  tickets: {
    type: Number,
    default: 1
  }
});

module.exports = mongoose.model("Booking", bookingSchema);
