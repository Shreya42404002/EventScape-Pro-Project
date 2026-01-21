// // ================= SOCKET.IO SETUP =================
// const socket = io("http://localhost:3000");

// // join audience room for live updates
// socket.emit("join-audience");

// // listen for newly approved events in real-time
// socket.on("new-event-live", event => {
//   console.log("📢 New event received live:", event.title);
//   addEventToGrid(event);
// });

// // ================= LOAD APPROVED EVENTS =================
// fetch("/api/events?status=approved")
//   .then(res => res.json())
//   .then(events => {
//     const grid = document.getElementById("eventsGrid");
//     grid.innerHTML = "";

//     events.forEach(addEventToGrid);
//   })
//   .catch(() => {
//     alert("❌ Failed to load events");
//   });

// // ================= ADD EVENT CARD =================
// function addEventToGrid(event) {
//   const grid = document.getElementById("eventsGrid");

//   const card = document.createElement("div");
//   card.className = "event-card";

//   card.innerHTML = `
//     <img src="/images/${event.image}" alt="${event.title}" />
//     <div class="event-content">
//       <h4>${event.title}</h4>
//       <div class="event-meta">
//         📍 ${event.location}<br>
//         📅 ${new Date(event.date).toDateString()}
//       </div>
//       <div class="event-actions">
//         <button onclick="viewEvent('${event._id}')">View Details</button>
//         <button class="primary" onclick="bookEvent('${event._id}')">Book Now</button>
//       </div>
//     </div>
//   `;

//   // add new events at the top
//   grid.prepend(card);
// }

// // ================= BOOK EVENT =================
// function bookEvent(eventId) {
//   fetch(`http://localhost:3000/api/events/book/${eventId}`, {
//     method: "POST"
//   })
//     .then(res => res.json())
//     .then(data => {
//       if (data.success) {
//         alert("🎟️ Ticket booked successfully!");
//       } else {
//         alert(data.message);
//       }
//     })
//     .catch(() => {
//       alert("❌ Booking failed");
//     });
// }

// // ================= VIEW EVENT =================
// function viewEvent(id) {
//   window.location.href = `event-details.html?id=${id}`;
// }
// ================= LOAD APPROVED EVENTS =================
function loadEvents() {
  fetch("/api/events?status=approved")
    .then(res => res.json())
    .then(events => {
      const grid = document.getElementById("eventsGrid");
      grid.innerHTML = "";

      events.forEach(addEventToGrid);
    })
    .catch(() => {
      alert("❌ Failed to load events");
    });
}

// ================= ADD EVENT CARD =================
function addEventToGrid(event) {
  const grid = document.getElementById("eventsGrid");

  const card = document.createElement("div");
  card.className = "event-card";

  card.innerHTML = `
    <img src="/images/${event.image}" alt="${event.title}" />
    <div class="event-content">
      <h4>${event.title}</h4>
      <div class="event-meta">
        📍 ${event.location}<br>
        📅 ${new Date(event.date).toDateString()}
      </div>
      <div class="event-actions">
        <button onclick="viewEvent('${event._id}')">View Details</button>
        <button class="primary" onclick="bookEvent('${event._id}')">Book Now</button>
      </div>
    </div>
  `;

  grid.appendChild(card);
}

// ================= BOOK EVENT =================
function bookEvent(eventId) {
  fetch(`/api/events/book/${eventId}`, {
    method: "POST"
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert("🎟️ Ticket booked successfully!");
      } else {
        alert(data.message);
      }
    })
    .catch(() => {
      alert("❌ Booking failed");
    });
}

// ================= VIEW EVENT =================
function viewEvent(id) {
  window.location.href = `event-details.html?id=${id}`;
}

// initial load
loadEvents();
const socket = io();

socket.on("eventStatusChanged", (data) => {
  if (data.status === "approved") {
    alert("🎉 A new event is now available!");

    // Reload event list automatically
    loadEvents();
  }
});
