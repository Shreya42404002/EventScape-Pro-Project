fetch("http://localhost:3000/api/events/my-bookings")
  .then(res => res.json())
  .then(bookings => {
    const tbody = document.getElementById("bookingList");
    tbody.innerHTML = "";

    bookings.forEach(b => {
      const event = b.eventId;

      tbody.innerHTML += `
        <tr>
          <td>${event.title}</td>
          <td>${new Date(event.date).toLocaleString()}</td>
          <td><span class="status confirmed">Confirmed</span></td>
          <td>${b.tickets}</td>
          <td>
            <button
              class="action-btn view"
              onclick='showTicket(
                ${JSON.stringify(event.title)},
                ${JSON.stringify(event.location)},
                ${JSON.stringify(new Date(event.date).toDateString())},
                ${JSON.stringify(b.ticketId)},
                ${JSON.stringify(b.qrData)}
              )'>
              View Ticket
            </button>
          </td>
        </tr>
      `;
    });
  })
  .catch(err => {
    console.error(err);
    alert("Failed to load bookings");
  });

/* ================= TICKET FUNCTIONS ================= */

/* ================= TICKET FUNCTIONS ================= */

function showTicket(title, location, date, ticketId, qrData) {
  document.getElementById("ticketEvent").innerText = title;
  document.getElementById("ticketLocation").innerText = location;
  document.getElementById("ticketDate").innerText = date;
  document.getElementById("ticketId").innerText = ticketId;

  const modal = document.getElementById("qrModal");
  modal.style.display = "flex";

  QRCode.toCanvas(
    document.getElementById("qrCanvas"),
    qrData,
    { width: 160 }
  );
}

function closeQR() {
  const modal = document.getElementById("qrModal");
  modal.style.display = "none";

  const canvas = document.getElementById("qrCanvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/* ===== SAFE EVENT BINDING ===== */

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("qrModal");
  const card = modal.querySelector(".ticket-card");
  const closeBtn = document.getElementById("closeTicketBtn");

  closeBtn.addEventListener("click", closeQR);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeQR();
    }
  });

  card.addEventListener("click", e => e.stopPropagation());
});


