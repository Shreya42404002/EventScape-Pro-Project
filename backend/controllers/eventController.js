const Event = require("../models/Event");
const crypto = require("crypto");
const Booking = require("../models/Booking");
const User = require("../models/User");
const validateEvent = require("../middleware/eventValidator");


// -------------------- GET EVENTS (Public/Audience) --------------------

exports.getEvents = async (req, res) => {
  try {
    const { category, maxPrice, days, search, status } = req.query;
    let filter = {};

    if (status) filter.status = status;

    if (category) filter.category = category;

    if (maxPrice) filter.price = { $lte: Number(maxPrice) };

    if (days) {
      const today = new Date();
      const future = new Date();
      future.setDate(today.getDate() + Number(days));
      filter.date = { $gte: today, $lte: future };
    }

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch events" });
  }
};


// -------------------- CREATE EVENT (HYBRID APPROVAL LOGIC WITH SOCKETS) --------------------

exports.createEvent = async (req, res) => {
  try {

    
    const {
      title,
      category,
      date,
      time,
      location,
      price,
      description,
      ticketName,
      quantity
    } = req.body;

    const validationResult = validateEvent(req.body);

    if (!validationResult.isValid) {
      return res.status(400).json({
        success: false,
        message: validationResult.errors.join(", ")
      });
    }

    const organizer = await User.findById(req.user.id);

    let eventStatus = "pending";

    if (organizer.trusted) {
      eventStatus = "approved";
    }

    const newEvent = await Event.create({
      title,
      category,
      date,
      time,
      location,
      price: Number(price),
      description,
      ticketName,
      quantity: Number(quantity),
      image: req.file ? req.file.filename : "",
      status: eventStatus,
      organizerId: req.user.id
    });

    const io = req.app.locals.io;

    // REAL TIME LOGIC
// ALWAYS notify admin
  // ALWAYS notify admin

 
const rooms = io.sockets.adapter.rooms;
console.log("event cr",rooms);

io.emit("adminActive", {
  title: newEvent.title
});

// 🔁 FORCE SYNC (THIS IS THE FIX)
io.to("admins").emit("admin:sync");




console.log("🚨 EMITTING admin:new-event", newEvent.title);

// If trusted organizer → notify audience
if (eventStatus === "approved") {
  io.to("audience").emit("audience:new-event", newEvent);
}



    res.json({
      success: true,
      status: eventStatus,
      message:
        eventStatus === "approved"
          ? "Event published successfully"
          : "Event submitted for admin approval"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create event" });
  }
};


// -------------------- TICKET BOOKING --------------------

exports.bookTicket = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { eventId } = req.params;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket quantity"
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }

    if (event.ticketsSold + quantity > event.quantity) {
      return res.status(400).json({
        success: false,
        message: "Not enough tickets available"
      });
    }

    event.ticketsSold += quantity;
    await event.save();

    const io = req.app.locals.io;

    io.to("audience").emit("ticketBooked", {
      eventId: event._id,
      title: event.title,
      newTicketsSold: event.ticketsSold,
      remaining: event.quantity - event.ticketsSold
    });

    const ticketId = crypto.randomBytes(8).toString("hex");

    const booking = await Booking.create({
      userId: req.user._id,
      eventId: event._id,
      quantity,
      ticketId
    });

    io.to(`organizer-${event.organizerId}`).emit("ticketUpdate", {
      eventId: event._id,
      ticketsSold: event.ticketsSold,
      totalTickets: event.quantity
    });

    res.json({
      success: true,
      message: "Tickets booked successfully",
      bookingId: booking._id,
      ticketId
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Booking failed due to server error"
    });
  }
};


// -------------------- GET MY BOOKINGS --------------------

exports.getMyBookings = async (req, res) => {
  try {
    const userId = req.user.id;

    const bookings = await Booking.find({ userId }).populate("eventId");

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Failed to load bookings" });
  }
};


// -------------------- GET EVENT BY ID --------------------

exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    res.json(event);
  } catch {
    res.status(404).json({ message: "Event not found" });
  }
};


// -------------------- ADMIN: GET PENDING EVENTS --------------------

exports.getPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "pending" })
      .populate("organizerId", "name email");

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// -------------------- ADMIN: APPROVE EVENT --------------------

exports.approveEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        status: "approved",
        reviewedBy: req.user.id,
        reviewedAt: new Date()
      },
      { new: true }
    );

    const io = req.app.locals.io;

  //const io = req.app.locals.io;

    // Notify Admin dashboard
    io.to("admins").emit("eventStatusChanged", {
      eventId: event._id,
      status: "approved"
    });

    // Notify Organizer Dashboard
    io.to(`organizer-${event.organizerId}`).emit("eventApproved", {
      eventId: event._id,
      title: event.title,
      status: "approved"
    });

    // Notify Audience Dashboard
    io.to("audience").emit("newApprovedEvent", event);


    res.json({ message: "Event approved" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// -------------------- ADMIN: REJECT EVENT --------------------

exports.rejectEvent = async (req, res) => {
  try {
    const { reason } = req.body;

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        status: "rejected",
        rejectionReason: reason || "",
        reviewedBy: req.user.id,
        reviewedAt: new Date()
      },
      { new: true }
    );

    const io = req.app.locals.io;

    io.to("admins").emit("eventStatusChanged", {
      eventId: event._id,
      status: "rejected"
    });

    res.json({ message: "Event rejected" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// -------------------- ADMIN: GET EVENTS BY STATUS --------------------

exports.getEventsByStatus = async (req, res) => {
  try {
    const { status } = req.query;

    let filter = {};
    if (status) filter.status = status;

    const events = await Event.find(filter)
      .populate("organizerId", "name email");

    res.json(events);

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// -------------------- ADMIN: ORGANIZER MANAGEMENT --------------------

exports.getOrganizers = async (req, res) => {
  try {
    const organizers = await User.find({ role: "organizer" })
      .select("name email trusted");

    res.json(organizers);

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


exports.updateOrganizerTrust = async (req, res) => {
  try {
    const { trusted } = req.body;

    await User.findByIdAndUpdate(req.params.id, { trusted });

    res.json({ message: "Organizer trust updated" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// -------------------- AUDIENCE DASHBOARD STATS --------------------

exports.getAudienceStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const bookings = await Booking.find({ userId }).populate("eventId");

    const totalBooked = bookings.length;

    const today = new Date();

    const upcoming = bookings.filter(
      b => new Date(b.eventId.date) >= today
    ).length;

    const attended = bookings.filter(
      b => new Date(b.eventId.date) < today
    ).length;

    res.json({
      totalBooked,
      upcoming,
      attended
    });

  } catch (err) {
    res.status(500).json({ message: "Failed to load audience stats" });
  }
};


// -------------------- GET MY EVENTS (ORGANIZER) --------------------

exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organizerId: req.user.id
    }).sort({ date: -1 });

    res.json(events);

  } catch (err) {
    res.status(500).json({ message: "Failed to load your events" });
  }
};
