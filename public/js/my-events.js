console.log("LOADED MY-EVENTS.JS – NO ALERT VERSION");


const token = localStorage.getItem("token");
// const socket = io();
import socket from "./socket.js";


// Get organizer ID
const organizerId = localStorage.getItem("userId");

// ================= TOAST SYSTEM =================


function showToast(message, type = "info") {
  let container = document.getElementById("toastContainer");

  // Create container dynamically if missing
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

// ================= SOCKET CONNECTION =================

socket.on("connect", () => {
  console.log("Connected to socket:", socket.id);

  if (organizerId) {
    socket.emit("join-organizer", organizerId);
    console.log("Joined organizer room:", organizerId);
  }
});

// ================= AUTH CHECK =================

if (!token) {
  showToast("Please login first", "error");
  setTimeout(() => {
    window.location.href = "login.html";
  }, 1500);
}

// ================= EVENT LOADING =================

let allEvents = [];

async function loadEvents() {
  try {
    const res = await fetch("/api/events/my", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();

    console.log("API Response:", data);

    const events = Array.isArray(data) ? data : data.events;

    if (!events) {
      console.error("Events array not found in response:", data);
      showToast("Invalid response from server", "error");
      return;
    }

    allEvents = events;
    renderEvents(allEvents);

  } catch (err) {
    console.error(err);
    showToast("Failed to load events", "error");
  }
}

// ================= STATUS BADGE =================

function getStatusBadge(status) {
  if (status === "approved") return "🟢 Approved";
  if (status === "pending") return "🟡 Pending";
  if (status === "rejected") return "🔴 Rejected";
  return status;
}

// ================= RENDER EVENTS =================

function renderEvents(events) {
  const grid = document.getElementById("eventsGrid");
  const tableBody = document.getElementById("eventsTableBody");

  grid.innerHTML = "";
  tableBody.innerHTML = "";

  events.forEach(e => {

    // GRID VIEW
    grid.innerHTML += `
      <div class="poster-card" id="event-${e._id}">

        <img src="images/${e.image || "default.jpg"}" alt="${e.title}" />

        <div class="poster-info">
          <h3>${e.title}</h3>
          <p>${e.location} • ${new Date(e.date).toDateString()}</p>
          <span>₹${e.price}</span>
          <p id="status-${e._id}">${getStatusBadge(e.status)}</p>
        </div>

        <div class="poster-overlay">
          <button onclick="viewEvent('${e._id}')">View</button>
          <button onclick="editEvent('${e._id}')">Edit</button>
          <button class="danger" onclick="deleteEvent('${e._id}')">Delete</button>
        </div>

      </div>
    `;

    // TABLE VIEW
    tableBody.innerHTML += `
      <tr id="row-${e._id}">
        <td>${e.title}</td>
        <td id="status-row-${e._id}">${getStatusBadge(e.status)}</td>
        <td>${new Date(e.date).toDateString()}</td>
        <td>${e.location}</td>
        <td>₹${e.price}</td>
        <td>
          <span onclick="viewEvent('${e._id}')">View</span> •
          <span onclick="editEvent('${e._id}')">Edit</span> •
          <span onclick="deleteEvent('${e._id}')">Delete</span>
        </td>
      </tr>
    `;
  });
}

// ================= SEARCH + FILTER =================

document.getElementById("searchBox").addEventListener("input", applyFilters);
document.getElementById("statusFilter").addEventListener("change", applyFilters);

function applyFilters() {
  const search = document.getElementById("searchBox").value.toLowerCase();
  const status = document.getElementById("statusFilter").value;

  let filtered = allEvents;

  if (search) {
    filtered = filtered.filter(e =>
      e.title.toLowerCase().includes(search)
    );
  }

  if (status) {
    filtered = filtered.filter(e => e.status === status);
  }

  renderEvents(filtered);
}

// ================= ACTION FUNCTIONS =================

function viewEvent(id) {
  window.location.href = `event-details.html?id=${id}`;
}

function editEvent(id) {
  window.location.href = `edit-event.html?id=${id}`;
}

async function deleteEvent(id) {
  if (!confirm("Are you sure you want to delete this event?")) return;

  try {
    await fetch(`/api/events/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    showToast("Event deleted successfully", "success");
    loadEvents();

  } catch (err) {
    showToast("Failed to delete event", "error");
  }
}

// Initial Load
loadEvents();

// ================= REAL TIME UPDATES =================

// Admin status change (fallback event)
socket.on("eventStatusChanged", (data) => {

  const event = allEvents.find(e => e._id === data.eventId);

  if (event) {
    event.status = data.status;
    renderEvents(allEvents);

    showToast(`Event status updated: ${data.status}`, "info");
  }
});


// MAIN REAL-TIME APPROVAL EVENT
socket.on("eventApproved", (data) => {

  showToast(`🎉 Event Approved: ${data.title}`, "success");

  const event = allEvents.find(e => e._id === data.eventId);

  if (event) {
    event.status = "approved";
  }

  // Update grid instantly
  const gridStatus = document.getElementById(`status-${data.eventId}`);
  if (gridStatus) {
    gridStatus.innerText = "🟢 Approved";
  }

  // Update table instantly
  const tableStatus = document.getElementById(`status-row-${data.eventId}`);
  if (tableStatus) {
    tableStatus.innerText = "🟢 Approved";
  }
});

// Ticket related real-time updates
socket.on("ticketBooked", () => {
  loadEvents();
});

socket.on("ticketUpdate", data => {

  const gridElement = document.getElementById(`sold-${data.eventId}`);
  if (gridElement) {
    gridElement.innerText = `Tickets Sold: ${data.ticketsSold} / ${data.totalTickets}`;
  }

  const tableElement = document.getElementById(`sold-row-${data.eventId}`);
  if (tableElement) {
    tableElement.innerText = `${data.ticketsSold} / ${data.totalTickets}`;
  }

});
