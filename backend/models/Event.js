const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: String,
  category: String,
  date: Date,
  time: String,
  location: String,
  price: Number,
  image: String,
  description: String,

  ticketName: String,
  quantity: Number,

  ticketsSold: {
    type: Number,
    default: 0
  },

  organizerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  // -------- NEW ADMIN REVIEW FIELDS --------

  rejectionReason: {
    type: String,
    default: ""
  },

  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  reviewedAt: {
    type: Date
  }

});

module.exports = mongoose.model("Event", eventSchema);
