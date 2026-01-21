const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// SERVE FRONTEND FILES
app.use(express.static(path.join(__dirname, "../public")));

// SERVE IMAGES
app.use("/images", express.static(path.join(__dirname, "../public/images")));

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));

// Default page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/audience-dashboard.html"));
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

// MAKE IO AVAILABLE IN CONTROLLERS
app.locals.io = io;

// SOCKET LOGIC
io.on("connection", (socket) => {
  console.log("🔌 Socket connected:", socket.id);

  socket.on("join-admin", () => {
    socket.join("admins");

    const rooms = io.sockets.adapter.rooms;
console.log("all rooms when admin joins",rooms);

    console.log("Admin joined real-time room:", socket.id);
  });

  socket.emit("test1");

  socket.on("join-audience", () => {
    socket.join("audience");
  });

  socket.on("join-organizer", (organizerId) => {
    socket.join(`organizer-${organizerId}`);
    console.log("Organizer joined room:", organizerId);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
