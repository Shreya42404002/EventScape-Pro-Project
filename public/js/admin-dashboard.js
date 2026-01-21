import socket from "./socket.js";

const token = localStorage.getItem("token");
let cachedEvents = [];

if (!token) {
  alert("Please login as admin first");
  window.location.href = "login.html";
}

/* ================= TOAST ================= */
function showToast(message, type = "info") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "fadeOut 0.4s forwards";
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* ================= SOCKET JOIN ================= */
socket.on("connect", () => {
  console.log("Admin connected:", socket.id);
  socket.emit("join-admin");

socket.on("adminActive", (event) => {
  console.log("Admin received event:", event);

  cachedEvents.push(event);

  showToast(`📢 New event submitted: ${event.title}`, "info");
  renderStats();
  loadRecentActivity(cachedEvents);
});
});

/* ================= INITIAL LOAD (ONCE) ================= */
async function loadStatsOnce() {
  try {
    const res = await fetch("/api/events/admin/events", {
      headers: { Authorization: `Bearer ${token}` }
    });

    cachedEvents = await res.json();

    renderStats();
    loadRecentActivity(cachedEvents);

  } catch (err) {
    console.error("Failed to load stats", err);
  }
}

loadStatsOnce();

/* ================= UI HELPERS ================= */
function renderStats() {
  document.getElementById("totalCount").textContent = cachedEvents.length;
  document.getElementById("pendingCount").textContent =
    cachedEvents.filter(e => e.status === "pending").length;
  document.getElementById("approvedCount").textContent =
    cachedEvents.filter(e => e.status === "approved").length;
  document.getElementById("rejectedCount").textContent =
    cachedEvents.filter(e => e.status === "rejected").length;
}

function loadRecentActivity(events) {
  const activity = document.getElementById("activityList");
  activity.innerHTML = "";

  const recent = events.slice(-5).reverse();

  recent.forEach(e => {
    let icon = "🎉";
    if (e.status === "approved") icon = "✅";
    if (e.status === "rejected") icon = "❌";
    if (e.status === "pending") icon = "⏳";

    activity.innerHTML += `
      <div class="activity-item">
        ${icon} ${e.title} – ${e.status.toUpperCase()}
      </div>
    `;
  });

  if (!recent.length) {
    activity.innerHTML = `<div class="activity-item">No recent activity</div>`;
  }
}

/* ================= SOCKET EVENTS ================= */

// Organizer → Admin (NEW EVENT)
      const rooms = io.sockets.adapter.rooms;
console.log("Organiser->admin",rooms);

socket.on("test1",()=>{
  console.log("yes");
});

socket.on("admin:new-event", (event) => {
  console.log("Admin received event:", event);

  cachedEvents.push(event);

  showToast(`📢 New event submitted: ${event.title}`, "info");
  renderStats();
  loadRecentActivity(cachedEvents);
});

// Admin approves / rejects
socket.on("eventStatusChanged", ({ eventId, status }) => {
  const e = cachedEvents.find(ev => ev._id === eventId);
  if (e) e.status = status;

  showToast(`🔔 Event ${status.toUpperCase()}`, "success");
  renderStats();
  loadRecentActivity(cachedEvents);
});
socket.onAny((eventName, ...args) => {
  console.log("test")
  console.log(eventName, args);
});

// Ticket booking (optional stat)
socket.on("ticketBooked", (data) => {
  const current = document.getElementById("totalBookings");
  if (current) {
    current.textContent = parseInt(current.textContent || 0) + 1;
  }
});
socket.on("admin:sync", () => {
  console.log("🔄 Admin sync triggered");
  loadStats();
});

/* ================= CHARTS (UNCHANGED) ================= */
new Chart(document.getElementById("eventsChart"), {
  type: "line",
  data: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [{
      label: "Events Created",
      data: [5, 8, 12, 9, 14, 10],
      borderColor: "#4f46e5",
      fill: true,
      backgroundColor: "rgba(79,70,229,0.1)"
    }]
  }
});

new Chart(document.getElementById("categoryChart"), {
  type: "doughnut",
  data: {
    labels: ["Tech", "Music", "Sports", "Education"],
    datasets: [{
      data: [12, 7, 5, 9],
      backgroundColor: ["#4f46e5", "#10b981", "#f59e0b", "#ef4444"]
    }]
  },
  options: { plugins: { legend: { position: "bottom" } } }
});
