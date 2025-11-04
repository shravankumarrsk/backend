// ✅ Use CommonJS syntax for Node.js
const express = require('express');
const path = require('path');

const server = express();
server.use(express.json());

// In-memory data
let Events = [];
let Bookings = [];

// ✅ Serve frontend directly
server.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Event & Booking Manager</title>
<style>
  body { font-family: Arial, sans-serif; background: #f9f9f9; color: #333; margin: 0; padding: 20px; }
  h1 { text-align: center; }
  .container { display: flex; justify-content: space-around; margin: 30px 0; flex-wrap: wrap; }
  .form-section, .list-section { width: 45%; background: white; padding: 20px; margin: 10px; border-radius: 12px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
  input { display: block; margin: 10px 0; width: 90%; padding: 8px; border: 1px solid #ccc; border-radius: 8px; }
  button { background: #007bff; color: white; border: none; padding: 10px 15px; border-radius: 8px; cursor: pointer; }
  button:hover { background: #0056b3; }
  ul { list-style-type: none; padding: 0; }
  li { background: #f1f1f1; margin: 6px 0; padding: 8px; border-radius: 6px; }
</style>
</head>
<body>
  <h1>🎉 Event & Booking Manager</h1>

  <section class="container">
    <div class="form-section">
      <h2>Add Event</h2>
      <input id="eid" placeholder="Event ID" />
      <input id="ename" placeholder="Event Name" />
      <input id="datetime" placeholder="Date & Time" />
      <input id="venue" placeholder="Venue" />
      <input id="type" placeholder="Type" />
      <button onclick="addEvent()">Add Event</button>
    </div>

    <div class="list-section">
      <h2>All Events</h2>
      <button onclick="getEvents()">Refresh Events</button>
      <ul id="eventList"></ul>
    </div>
  </section>

  <hr>

  <section class="container">
    <div class="form-section">
      <h2>Create Booking</h2>
      <input id="bid" placeholder="Booking ID" />
      <input id="beventId" placeholder="Event ID" />
      <input id="participantName" placeholder="Participant Name" />
      <input id="teamName" placeholder="Team Name" />
      <input id="teamMembers" placeholder="Team Members (comma-separated)" />
      <button onclick="addBooking()">Add Booking</button>
    </div>

    <div class="list-section">
      <h2>All Bookings</h2>
      <button onclick="getBookings()">Refresh Bookings</button>
      <ul id="bookingList"></ul>
    </div>
  </section>

<script>
async function getEvents() {
  const res = await fetch('/events');
  const data = await res.json();
  const list = document.getElementById('eventList');
  list.innerHTML = '';
  data.forEach(event => {
    const li = document.createElement('li');
    li.textContent = \`\${event.id} | \${event.ename} | \${event.datetime} | \${event.venue} | \${event.type}\`;
    list.appendChild(li);
  });
}

async function addEvent() {
  const event = {
    id: document.getElementById('eid').value,
    ename: document.getElementById('ename').value,
    datetime: document.getElementById('datetime').value,
    venue: document.getElementById('venue').value,
    type: document.getElementById('type').value,
  };
  const res = await fetch('/events/add', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(event)
  });
  alert(await res.text());
  getEvents();
}

async function getBookings() {
  const res = await fetch('/api/bookings');
  const data = await res.json();
  const list = document.getElementById('bookingList');
  list.innerHTML = '';
  data.forEach(b => {
    const li = document.createElement('li');
    li.textContent = \`\${b.id} | Event: \${b.eventId} | \${b.participantName} | \${b.teamName} | Members: \${b.teamMembers}\`;
    list.appendChild(li);
  });
}

async function addBooking() {
  const booking = {
    id: document.getElementById('bid').value,
    eventId: document.getElementById('beventId').value,
    participantName: document.getElementById('participantName').value,
    teamName: document.getElementById('teamName').value,
    teamMembers: document.getElementById('teamMembers').value
  };
  const res = await fetch('/api/bookings/create', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(booking)
  });
  alert(await res.text());
  getBookings();
}

getEvents();
getBookings();
</script>
</body>
</html>
  `);
});

// ----------- Event APIs -----------
server.get('/events', (req, res) => res.json(Events));

server.post('/events/add', (req, res) => {
  const { id, ename, datetime, venue, type } = req.body;
  if (!id || !ename) return res.status(400).send("Missing required fields");
  Events.push({ id, ename, datetime, venue, type });
  res.send("Event Added Successfully");
});

server.get('/events/:id', (req, res) => {
  const event = Events.find(ev => ev.id == req.params.id);
  if (!event) return res.status(404).send("Event not found");
  res.json(event);
});

server.put('/events/:id', (req, res) => {
  const event = Events.find(ev => ev.id == req.params.id);
  if (!event) return res.status(404).send("Event not found");

  const { uename, udatetime, uvenue, utype } = req.body;
  if (uename) event.ename = uename;
  if (udatetime) event.datetime = udatetime;
  if (uvenue) event.venue = uvenue;
  if (utype) event.type = utype;
  res.send("Event updated successfully");
});

server.delete('/events/:id', (req, res) => {
  const before = Events.length;
  Events = Events.filter(ev => ev.id != req.params.id);
  res.send(Events.length < before ? "Event deleted successfully" : "Event not found");
});

// ----------- Booking APIs -----------
server.get('/api/bookings', (req, res) => res.json(Bookings));

server.post('/api/bookings/create', (req, res) => {
  const { id, eventId, participantName, teamName, teamMembers } = req.body;
  const event = Events.find(ev => ev.id == eventId);
  if (!event) return res.status(404).send("Event not found");
  if (!id || !participantName) return res.status(400).send("Missing required fields");

  Bookings.push({ id, eventId, participantName, teamName, teamMembers });
  res.send("Booking Added Successfully");
});

server.get('/api/bookings/:id', (req, res) => {
  const booking = Bookings.find(b => b.id == req.params.id);
  if (!booking) return res.status(404).send("Booking not found");
  res.json(booking);
});

server.put('/api/bookings/:id', (req, res) => {
  const booking = Bookings.find(b => b.id == req.params.id);
  if (!booking) return res.status(404).send("Booking not found");

  const { ueventId, uparticipantName, uteamName, uteamMembers } = req.body;
  if (ueventId) booking.eventId = ueventId;
  if (uparticipantName) booking.participantName = uparticipantName;
  if (uteamName) booking.teamName = uteamName;
  if (uteamMembers) booking.teamMembers = uteamMembers;
  res.send("Booking updated successfully");
});

server.delete('/api/bookings/:id', (req, res) => {
  const before = Bookings.length;
  Bookings = Bookings.filter(b => b.id != req.params.id);
  res.send(Bookings.length < before ? "Booking deleted successfully" : "Booking not found");
});

// ✅ Start server
server.listen(3000, () => console.log("✅ Server running at: http://localhost:3000"));