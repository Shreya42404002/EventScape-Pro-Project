const token = localStorage.getItem("token");

if (!token) {
  alert("⚠️ Please login first");
  window.location.href = "login.html";
}

document.getElementById("eventForm").addEventListener("submit", async e => {
  e.preventDefault();

  const formData = new FormData();

  formData.append("title", document.getElementById("name").value);
  formData.append("category", document.getElementById("category").value);
  formData.append("date", document.getElementById("date").value);
  formData.append("time", document.getElementById("time").value);
  formData.append("location", document.getElementById("location").value);
  formData.append("price", document.getElementById("price").value || 0);
formData.append(
  "description",
  document.getElementById("description").value || "No description provided"
);

  formData.append("ticketName", document.getElementById("ticketName").value);
  formData.append("quantity", document.getElementById("quantity").value || 0);

  const banner = document.getElementById("banner").files[0];
  if (banner) {
    formData.append("image", banner);
  }

  try {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    const data = await res.json();

    const statusBox = document.getElementById("statusBox");
    const statusTitle = document.getElementById("statusTitle");
    const statusMessage = document.getElementById("statusMessage");

    if (data.success) {

      statusBox.style.display = "block";

      // HYBRID APPROVAL HANDLING
      if (data.status === "approved") {
        statusTitle.innerHTML = "🎉 Event Published Successfully!";
        statusMessage.innerHTML =
          "Great news! Your event passed all automated checks and is now LIVE on EventScape Pro.";
      }

      else if (data.status === "pending") {
        statusTitle.innerHTML = "⏳ Sent for Admin Approval";
        statusMessage.innerHTML =
          "Your event has been successfully submitted and is currently under admin review. You will be notified once it is approved.";
      }

      else if (data.status === "rejected") {
        statusTitle.innerHTML = "❌ Event Rejected";
        statusMessage.innerHTML =
          data.message || "Your event did not meet platform guidelines and could not be published.";
      }

      // Redirect after showing message
      setTimeout(() => {
        window.location.href = "my-events.html";
      }, 3000);

    } else {
  console.error("Validation Failed:", data);
  alert("Backend says: " + data.message);
}


  } catch (err) {
    console.error(err);
    alert("Server error while creating event");
  }
});
