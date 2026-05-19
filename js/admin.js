import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://wubhvuggvxzhiugighsd.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1Ymh2dWdndnh6aGl1Z2lnaHNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxNDM3NjQsImV4cCI6MjA5NDcxOTc2NH0.H55iSMTpZhSdIOgT56yL-4YSP-CklHWVWVj3Ig2un_U";
const ADMIN_PASSWORD = "password@123";

const db = createClient(SUPABASE_URL, SUPABASE_KEY);

let allBookings = [];


window.handleLogin = function () {
  const input = document.getElementById("password-input").value;
  const error = document.getElementById("login-error");
  if (input === ADMIN_PASSWORD) {
    sessionStorage.setItem("admin_auth", "true");
    document.getElementById("login-screen").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
    loadBookings();
  } else {
    error.textContent = "Incorrect password. Try again.";
  }
};

document.getElementById("password-input")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") handleLogin();
  });

window.handleLogout = function () {
  sessionStorage.removeItem("admin_auth");
  location.reload();
};

window.addEventListener("load", () => {
  if (sessionStorage.getItem("admin_auth") === "true") {
    document.getElementById("login-screen").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
    loadBookings();
  }
});

async function loadBookings() {
  const { data, error } = await db
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading bookings:", error.message);
    return;
  }

  allBookings = data;
  document.getElementById("loading").style.display = "none";
  updateStats(data);
  renderTable(data);
}

function updateStats(data) {
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("stat-total").textContent = data.length;
  document.getElementById("stat-pending").textContent =
    data.filter(b => (b.status || "pending") === "pending").length;
  document.getElementById("stat-confirmed").textContent =
    data.filter(b => b.status === "confirmed").length;
  document.getElementById("stat-cancelled").textContent =
    data.filter(b => b.status === "cancelled").length;
  document.getElementById("stat-today").textContent =
    data.filter(b => b.created_at?.startsWith(today)).length;
  document.getElementById("booking-count").textContent =
    `${data.length} booking${data.length !== 1 ? "s" : ""}`;
}

function renderTable(data) {
  const tbody = document.getElementById("bookings-body");
  const empty = document.getElementById("empty-state");
  const table = document.getElementById("bookings-table");

  tbody.innerHTML = "";

  if (data.length === 0) {
    table.style.display = "none";
    empty.style.display = "flex";
    return;
  }

  table.style.display = "table";
  empty.style.display = "none";

  data.forEach((b, index) => {
    const status = b.status || "pending";
    const bookedOn = new Date(b.created_at)
      .toLocaleDateString("en-KE", {
        day: "2-digit", month: "short", year: "numeric"
      });

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td class="name-cell">${b.name || "—"}</td>
      <td>
        <a href="mailto:${b.email}">${b.email || "—"}</a>
        <span class="phone">${b.phone || "—"}</span>
      </td>
      <td>${b.vehicle || "—"}</td>
      <td><span class="service-tag">${b.service || "—"}</span></td>
      <td>
        <strong>${b.date || "—"}</strong>
        <span class="time-tag">${b.time || "—"}</span>
      </td>
      <td class="message-cell">${b.message || "—"}</td>
      <td>${bookedOn}</td>
      <td><span class="status-badge ${status}">${status}</span></td>
      <td>
        <select onchange="updateStatus(${b.id}, this.value)"
                class="status-select">
          <option value="pending"
            ${status === "pending" ? "selected" : ""}>Pending</option>
          <option value="confirmed"
            ${status === "confirmed" ? "selected" : ""}>Confirmed</option>
          <option value="cancelled"
            ${status === "cancelled" ? "selected" : ""}>Cancelled</option>
        </select>
      </td>
    `;
    tbody.appendChild(row);
  });
}

window.filterBookings = function () {
  const service = document.getElementById("site-filter").value;
  const status = document.getElementById("status-filter").value;

  let filtered = allBookings;

  if (service !== "all") {
    filtered = filtered.filter(b => b.service === service);
  }
  if (status !== "all") {
    filtered = filtered.filter(b => (b.status || "pending") === status);
  }

  renderTable(filtered);
  updateStats(filtered);
};

// ── UPDATE STATUS ──
window.updateStatus = async function (id, newStatus) {
  const { error } = await db
    .from("bookings_salon")
    .update({ status: newStatus })
    .eq("id", id);

  if (!error) {
    const booking = allBookings.find(b => b.id === id);
    if (booking) booking.status = newStatus;
    updateStats(allBookings);
    renderTable(allBookings);
  } else {
    console.error("Update error:", error.message);
    alert("Failed to update status. Try again.");
  }
};

// ── EXPORT CSV ──
window.exportCSV = function () {
  const headers = ["#",  "Booked On","Name", "Email", "Phone", 
                   "Service", "Date", "Time", "Message",
                   "Status"];
  const rows = allBookings.map((b, i) => [
    i + 1,     new Date(b.created_at).toLocaleDateString("en-KE"),
    b.name, b.email, b.phone,
    b.service, b.date, b.time,
    (b.message || "").replace(/,/g, " "),
    b.status || "pending"

  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(v => `"${v || ""}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Salon-bookings.csv";
  a.click();
};