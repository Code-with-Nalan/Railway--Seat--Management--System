const express = require('express');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors()); // allow frontend
app.use(express.json());

const FILE = 'data.json';

// Read & Write helpers
function readData() {
    return JSON.parse(fs.readFileSync(FILE));
}

function writeData(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// 🔹 Get all trains
app.get('/api/trains', (req, res) => {
    res.json(readData());
});

// 🔹 Book seat
app.post('/api/book', (req, res) => {
    const { trainId, passengerName } = req.body;
    let data = readData();

    let train = data.find(t => t.trainId == trainId);

    if (!train || train.availableSeats <= 0) {
        return res.json({ message: "No seats available" });
    }

    const booking = {
        id: Date.now(),
        name: passengerName
    };

    train.bookings.push(booking);
    train.availableSeats--;

    writeData(data);

    res.json({ message: "Booked", booking });
});

// 🔹 Cancel seat
app.post('/api/cancel', (req, res) => {
    const { trainId, bookingId } = req.body;
    let data = readData();

    let train = data.find(t => t.trainId == trainId);

    const index = train.bookings.findIndex(b => b.id == bookingId);

    if (index === -1) {
        return res.json({ message: "Booking not found" });
    }

    train.bookings.splice(index, 1);
    train.availableSeats++;

    writeData(data);

    res.json({ message: "Cancelled" });
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));