const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const organizerOnly = require("../middleware/organizerMiddleware");

const {
  getEvents,
  createEvent,
  bookTicket,
  getMyBookings,
  getEventById,
  getPendingEvents,
  approveEvent,
  rejectEvent,
  getAudienceStats,

  getEventsByStatus,
  getOrganizers,
  updateOrganizerTrust,

  getMyEvents   // 👈 NEW
} = require("../controllers/eventController");


const multer = require("multer");
const path = require("path");


// ---------- MULTER CONFIG FOR IMAGE UPLOAD ----------

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../public/images"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });


// ===================== ADMIN ROUTES =====================

// OLD EXISTING ADMIN ROUTES (kept as it is)
router.get("/admin/pending-events", verifyToken, adminOnly, getPendingEvents);
router.put("/admin/approve/:id", verifyToken, adminOnly, approveEvent);
router.put("/admin/reject/:id", verifyToken, adminOnly, rejectEvent);


// --------- NEW HYBRID ADMIN ROUTES ---------

// Get events by any status (approved / pending / rejected)
router.get("/admin/events", verifyToken, adminOnly, getEventsByStatus);

// Get all organizers list
router.get("/admin/organizers", verifyToken, adminOnly, getOrganizers);

// Mark organizer as trusted / untrusted
router.put(
  "/admin/organizers/:id/trust",
  verifyToken,
  adminOnly,
  updateOrganizerTrust
);


// ===================== PUBLIC / USER ROUTES =====================

// Organizer: get all events created by logged-in user
router.get("/my", verifyToken, organizerOnly, getMyEvents);


router.get("/", getEvents);


// Organizer creates event (with authentication)
router.post(
  "/",
  verifyToken,
  organizerOnly,
  upload.single("image"),
  createEvent
);


// Ticket booking
router.post("/book/:eventId", verifyToken, bookTicket);


// Audience routes
router.get("/my-bookings", getMyBookings);


// Audience dashboard stats
router.get("/audience/stats", verifyToken, getAudienceStats);


// Get event by ID (MUST stay last)
router.get("/:id", getEventById);


module.exports = router;
