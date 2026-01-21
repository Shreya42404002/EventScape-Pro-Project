import socket from "./socket.js";

const token = localStorage.getItem("token");

if (!token) {
  alert("Please login first");
  window.location.href = "login.html";
}

/* ================= SOCKET JOIN ================= */
socket.on("connect", () => {
  socket.emit("join-audience");
});

/* ================= REAL-TIME EVENT ================= */
socket.on("audience:new-event", (event) => {
  console.log("Audience received event:", event);
  showToast(`🎉 New Event Live: ${event.title}`, "success");
  prependUpcomingEvent(event);
});

/* ================= UI HELPERS ================= */
function prependUpcomingEvent(event) {
  const box = document.getElementById("upcomingEventsList");

  const div = document.createElement("div");
  div.className = "preview-card";
  div.innerHTML = `
    <h4>${event.title}</h4>
    <p>📍 ${event.location}</p>
    <small>📅 ${new Date(event.date).toDateString()}</small>
  `;

  box.prepend(div);
}

/* ================= STATS ================= */
async function loadAudienceStats() {
  try {
    const res = await fetch("/api/events/audience/stats", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();

    document.getElementById("ticketsBooked").textContent = data.totalBooked;
    document.getElementById("upcomingEvents").textContent = data.upcoming;
    document.getElementById("eventsAttended").textContent = data.attended;

  } catch (err) {
    console.error("Failed to load audience stats", err);
  }
}

/* ================= INITIAL PREVIEW ================= */
async function loadUpcomingPreview() {
  try {
    const res = await fetch("/api/events");
    const events = await res.json();

    const box = document.getElementById("upcomingEventsList");
    box.innerHTML = "";

    events.slice(0, 3).forEach(e => prependUpcomingEvent(e));

  } catch (err) {
    console.error("Failed to load upcoming preview", err);
  }
}

loadAudienceStats();
loadUpcomingPreview();
