const params = new URLSearchParams(window.location.search);
const eventId = params.get("id");

fetch(`/api/events/${eventId}`)
  .then(res => {
    if (!res.ok) throw new Error("Event not found");
    return res.json();
  })
  .then(event => {
    if (!event || !event._id) throw new Error("Invalid event");

    document.getElementById("eventDetails").innerHTML = `
      <div class="event-poster">
        <img src="images/${event.image || "default.jpg"}" />
      </div>

      <div class="event-info-box">
        <h1>${event.title}</h1>

        <div class="event-meta">
          📍 ${event.location}<br>
          📅 ${new Date(event.date).toDateString()}<br>
          🕒 ${event.time || "TBA"}
        </div>

        <p>${event.description}</p>

        <div class="event-price">₹${event.price}</div>

        <div class="booking-box">
          <label>Select Quantity:</label>
          <input type="number" id="ticketQty" value="1" min="1" />

          <button class="book-btn"
            onclick="openBooking('${event._id}', ${event.price})">
            Book Tickets
          </button>
        </div>
      </div>
    `;
  })
  .catch(err => {
    document.getElementById("eventDetails").innerHTML =
      `<p style="color:red">Failed to load event</p>`;
    console.error(err);
  });


// ===== NEW REALISTIC BOOKING LOGIC =====

function openBooking(eventId, price) {

  const qtyInput = document.getElementById("ticketQty");

  const quantity = parseInt(qtyInput.value);

  if (!quantity || quantity <= 0) {
    alert("Please enter valid quantity");
    return;
  }

  const total = quantity * price;

  const confirmBook = confirm(
    `You are booking ${quantity} tickets.\nTotal amount: ₹${total}\nProceed with booking?`
  );

  if (confirmBook) {
    bookTickets(eventId, quantity);
  }
}

async function bookTickets(eventId, quantity) {

  const token = localStorage.getItem("token");

  if (!token) {
    alert("Please login to book tickets");
    window.location.href = "login.html";
    return;
  }

  try {
    const res = await fetch(`/api/events/book/${eventId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ quantity })
    });

    const data = await res.json();

    if (data.success) {
      alert(`Successfully booked ${quantity} tickets!`);
      window.location.href = "audience-dashboard.html";
    } else {
      alert(data.message || "Booking failed");
    }

  } catch (err) {
    console.error(err);
    alert("Error while booking tickets");
  }
}
