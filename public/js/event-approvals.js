const token = localStorage.getItem("token");

if (!token) {
  alert("Please login as admin first");
  window.location.href = "login.html";
}

function showStatus(title, message) {
  const box = document.getElementById("actionStatus");
  document.getElementById("actionTitle").innerHTML = title;
  document.getElementById("actionMessage").innerHTML = message;
  box.style.display = "block";

  setTimeout(() => {
    box.style.display = "none";
  }, 3000);
}

async function loadPendingEvents() {
  try {
    const res = await fetch("/api/events/admin/events?status=pending", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const events = await res.json();

    const tbody = document.getElementById("pendingEventsTable");
    tbody.innerHTML = "";

    if (events.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">No pending events for approval 🎉</td>
        </tr>
      `;
      return;
    }

    events.forEach(e => {
      tbody.innerHTML += `
        <tr>
          <td>${e.title}</td>
          <td>${e.category}</td>
          <td>${new Date(e.date).toDateString()}</td>
          <td>${e.location}</td>
          <td>
            <button class="approve" onclick="approveEvent('${e._id}')">Approve</button>
            <button class="reject" onclick="rejectEvent('${e._id}')">Reject</button>
          </td>
        </tr>
      `;
    });

  } catch (err) {
    console.error("Failed to load events", err);
  }
}

async function approveEvent(id) {
  if (!confirm("Are you sure you want to APPROVE this event?")) return;

  try {
    await fetch(`/api/events/admin/approve/${id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` }
    });

    showStatus(
      "✅ Event Approved",
      "The event has been successfully approved and is now live."
    );

    loadPendingEvents();

  } catch (err) {
    alert("Failed to approve event");
  }
}

async function rejectEvent(id) {
  const reason = prompt("Enter reason for rejection:");

  if (!reason) {
    alert("Rejection reason is required");
    return;
  }

  try {
    await fetch(`/api/events/admin/reject/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ reason })
    });

    showStatus(
      "❌ Event Rejected",
      "The event has been rejected and organizer has been notified."
    );

    loadPendingEvents();

  } catch (err) {
    alert("Failed to reject event");
  }
}

// INITIAL LOAD
loadPendingEvents();
