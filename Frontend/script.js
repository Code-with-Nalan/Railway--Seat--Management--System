const API = "http://127.0.0.1:3000/api";

// 🔐 LOGIN SYSTEM
function login() {
    const name = prompt("Enter your name:");
    if (name) {
        localStorage.setItem("user", name);
        const userEl = document.getElementById("user");
        if (userEl) userEl.innerText = "Welcome " + name;
    }
}

window.onload = () => {
    const user = localStorage.getItem("user");
    const userEl = document.getElementById("user");
    if (user && userEl) {
        userEl.innerText = "Welcome " + user;
    }
};

// 🔄 LOAD TRAINS
function loadTrains() {
    fetch(`${API}/trains`)
    .then(res => {
        if (!res.ok) throw new Error("Server not responding");
        return res.json();
    })
    .then(data => {

        console.log("DATA:", data);

        const container = document.getElementById('trains');
        container.innerHTML = "";

        if (!data || data.length === 0) {
            container.innerHTML = "<p>No trains available</p>";
            return;
        }

        let totalBooked = 0;

        data.forEach(train => {
            totalBooked += train.bookings.length;

            const div = document.createElement('div');
            div.className = "card";

            div.innerHTML = `
                <h2>${train.trainName}</h2>
                <p>Date: ${train.date}</p>

                <p style="color: ${
                    train.availableSeats === 0 ? 'red' :
                    train.availableSeats < 3 ? 'orange' : 'lightgreen'
                }">
                Available Seats: ${train.availableSeats}/${train.totalSeats}
                </p>

                <input id="name-${train.trainId}" placeholder="Passenger Name">
                <button onclick="book(${train.trainId})">Book</button>

                <h4>Seat Layout:</h4>
                <div class="seats">
                    ${Array.from({length: train.totalSeats}, (_, i) => {
                        const seatNo = i + 1;
                        const isBooked = i < (train.totalSeats - train.availableSeats);

                        return `
                            <span 
                                class="seat ${isBooked ? 'booked' : 'available'}"
                                onclick="${!isBooked ? `quickBook(${train.trainId})` : ''}"
                            >
                                ${seatNo}
                            </span>
                        `;
                    }).join("")}
                </div>

                <h4>Bookings:</h4>
                ${
                    train.bookings.length === 0
                    ? "<p>No bookings yet</p>"
                    : train.bookings.map(b => `
                        <p>${b.name} 
                        <button onclick="cancel(${train.trainId}, ${b.id})">Cancel</button>
                        </p>
                    `).join("")
                }
            `;

            container.appendChild(div);
        });

        // ✅ SAFE ADMIN STATS (FIXED)
        const stats = document.getElementById("stats");
        if (stats) {
            stats.innerText = "Total Bookings: " + totalBooked;
        }

    })
    .catch(err => {
        console.error("FULL ERROR:", err);

        document.getElementById('trains').innerHTML = `
            <p style="color:red;">⚠️ Backend not connected</p>
            <p>${err.message}</p>
        `;
    });
}

// ➕ BOOK
function book(trainId) {
    const input = document.getElementById(`name-${trainId}`);
    const name = input.value.trim();

    if (!name) {
        alert("Enter passenger name");
        return;
    }

    if (!confirm("Proceed to payment?")) return;

    fetch(`${API}/book`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ trainId, passengerName: name })
    })
    .then(res => res.json())
    .then(() => {
        alert(`🎟 Ticket Confirmed!\nPassenger: ${name}`);
        input.value = "";
        loadTrains();
    })
    .catch(err => console.error("BOOK ERROR:", err));
}

// ⚡ QUICK BOOK
function quickBook(trainId) {
    const name = prompt("Enter passenger name:");
    if (!name) return;

    if (!confirm("Proceed to payment?")) return;

    fetch(`${API}/book`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ trainId, passengerName: name })
    }).then(() => loadTrains());
}

// ❌ CANCEL
function cancel(trainId, bookingId) {
    fetch(`${API}/cancel`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ trainId, bookingId })
    })
    .then(res => res.json())
    .then(() => loadTrains())
    .catch(err => console.error("CANCEL ERROR:", err));
}

// 🔍 SEARCH
function searchTrain() {
    const searchEl = document.getElementById("search");
    if (!searchEl) return;

    const value = searchEl.value.toLowerCase();

    document.querySelectorAll(".card").forEach(card => {
        card.style.display = card.innerText.toLowerCase().includes(value)
            ? "block" : "none";
    });
}

// 🚀 INITIAL LOAD
loadTrains();