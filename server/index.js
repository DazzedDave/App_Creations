const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'therapist-secret-key-change-in-prod';

app.use(cors());
app.use(express.json());

// Auth middleware
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// --- Auth ---
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, username: user.username });
});

// --- Clients ---
app.get('/api/clients', auth, (req, res) => {
  const clients = db.prepare('SELECT * FROM clients ORDER BY name').all();
  res.json(clients);
});

app.post('/api/clients', auth, (req, res) => {
  const { name, email, phone, dob, notes } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const result = db.prepare(
    'INSERT INTO clients (name, email, phone, dob, notes) VALUES (?, ?, ?, ?, ?)'
  ).run(name, email || null, phone || null, dob || null, notes || null);
  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(client);
});

app.get('/api/clients/:id', auth, (req, res) => {
  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  res.json(client);
});

app.put('/api/clients/:id', auth, (req, res) => {
  const { name, email, phone, dob, notes } = req.body;
  const client = db.prepare('SELECT id FROM clients WHERE id = ?').get(req.params.id);
  if (!client) return res.status(404).json({ error: 'Client not found' });
  db.prepare(
    'UPDATE clients SET name=?, email=?, phone=?, dob=?, notes=? WHERE id=?'
  ).run(name, email || null, phone || null, dob || null, notes || null, req.params.id);
  res.json(db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id));
});

app.delete('/api/clients/:id', auth, (req, res) => {
  db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Sessions ---
app.get('/api/clients/:id/sessions', auth, (req, res) => {
  const sessions = db.prepare(
    'SELECT * FROM sessions WHERE client_id = ? ORDER BY date DESC'
  ).all(req.params.id);
  res.json(sessions);
});

app.post('/api/clients/:id/sessions', auth, (req, res) => {
  const { date, type, notes, mood_rating } = req.body;
  if (!date) return res.status(400).json({ error: 'Date is required' });
  const result = db.prepare(
    'INSERT INTO sessions (client_id, date, type, notes, mood_rating) VALUES (?, ?, ?, ?, ?)'
  ).run(req.params.id, date, type || null, notes || null, mood_rating || null);
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(session);
});

app.delete('/api/sessions/:id', auth, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Appointments ---
app.get('/api/appointments', auth, (req, res) => {
  const appointments = db.prepare(`
    SELECT a.*, c.name as client_name
    FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.id
    ORDER BY a.date ASC, a.time ASC
  `).all();
  res.json(appointments);
});

app.post('/api/appointments', auth, (req, res) => {
  const { client_id, title, date, time, duration_mins, status } = req.body;
  if (!title || !date || !time) return res.status(400).json({ error: 'Title, date, and time are required' });
  const result = db.prepare(
    'INSERT INTO appointments (client_id, title, date, time, duration_mins, status) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(client_id || null, title, date, time, duration_mins || 50, status || 'scheduled');
  const appt = db.prepare(`
    SELECT a.*, c.name as client_name FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.id WHERE a.id = ?
  `).get(result.lastInsertRowid);
  res.status(201).json(appt);
});

app.put('/api/appointments/:id', auth, (req, res) => {
  const { client_id, title, date, time, duration_mins, status } = req.body;
  db.prepare(
    'UPDATE appointments SET client_id=?, title=?, date=?, time=?, duration_mins=?, status=? WHERE id=?'
  ).run(client_id || null, title, date, time, duration_mins || 50, status || 'scheduled', req.params.id);
  const appt = db.prepare(`
    SELECT a.*, c.name as client_name FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.id WHERE a.id = ?
  `).get(req.params.id);
  res.json(appt);
});

app.delete('/api/appointments/:id', auth, (req, res) => {
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Dashboard stats ---
app.get('/api/dashboard', auth, (req, res) => {
  const totalClients = db.prepare('SELECT COUNT(*) as count FROM clients').get().count;
  const today = new Date().toISOString().split('T')[0];
  const upcomingAppointments = db.prepare(
    "SELECT COUNT(*) as count FROM appointments WHERE date >= ? AND status != 'cancelled'"
  ).get(today).count;
  const recentSessions = db.prepare(`
    SELECT s.*, c.name as client_name FROM sessions s
    JOIN clients c ON s.client_id = c.id
    ORDER BY s.created_at DESC LIMIT 5
  `).all();
  const todayAppointments = db.prepare(`
    SELECT a.*, c.name as client_name FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.id
    WHERE a.date = ? ORDER BY a.time ASC
  `).all(today);
  res.json({ totalClients, upcomingAppointments, recentSessions, todayAppointments });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
