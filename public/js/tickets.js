const tickets = [
  {
    name: "FutureFest 2024: Innovation Summit",
    date: "Oct 26, 2024 • 9:00 AM",
    venue: "San Francisco Convention Center",
    type: "VIP Pass",
    attendee: "John Doe",
    seat: "Section A, Row 5",
    order: "ES-123456789"
  },
  {
    name: "Global Tech Expo 2024",
    date: "Nov 15, 2024 • 10:00 AM",
    venue: "London Olympia",
    type: "General Admission",
    attendee: "Jane Smith",
    seat: "Entry Zone B",
    order: "ES-987654321"
  },
  {
    name: "Digital Marketing Conference",
    date: "Dec 05, 2024 • 8:30 AM",
    venue: "New York Midtown",
    type: "Early Bird",
    attendee: "Alice Johnson",
    seat: "Main Hall",
    order: "ES-555443333"
  }
];

const grid = document.getElementById("ticketGrid");

tickets.forEach(t => {
  grid.innerHTML += `
    <div class="ticket-card">
      <h3>${t.name}</h3>
      <div class="ticket-info">
        📅 ${t.date}<br>
        📍 ${t.venue}<br>
        🎟️ ${t.type}<br>
        👤 ${t.attendee}<br>
        🪑 ${t.seat}<br>
        🆔 ${t.order}
      </div>

      <div class="qr-box">
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${t.order}">
      </div>

      <div class="ticket-actions">
        <button class="download">Download</button>
        <button class="transfer">Transfer</button>
      </div>
    </div>
  `;
});
