// Organizer Dashboard Real-Time Logic

//const socket = io();

import socket from "./socket.js";

// Get organizer id from token/localStorage
const organizerId = localStorage.getItem("userId");

if (!organizerId) {
  console.warn("Organizer ID not found in localStorage");
}

// Join organizer room after socket connects
socket.on("connect", () => {
  console.log("Organizer connected to socket:", socket.id);

  if (organizerId) {
    socket.emit("join-organizer", organizerId);
    console.log("Joined organizer room:", organizerId);
  }
});

// Debug all socket events
socket.onAny((event, data) => {
  console.log("Organizer SOCKET EVENT:", event, data);
});

// ========== REAL TIME LISTENERS ==========

// When admin approves an event
socket.on("eventApproved", (data) => {
  alert("🎉 Your event has been approved: " + data.title);
  console.log(" event approved by admin");
  // If you later add a function to load events, call it here
  if (typeof loadMyEvents === "function") {
    loadMyEvents();
  }
});

// When tickets are booked for organizer events
socket.on("ticketUpdate", (data) => {
  console.log("Live ticket update:", data);

  // You can update ticket sales UI here dynamically
  const salesBox = document.getElementById("liveTicketSales");

  if (salesBox) {
    salesBox.innerHTML = `
      Tickets Sold: ${data.ticketsSold} / ${data.totalTickets}
    `;
  }
});
