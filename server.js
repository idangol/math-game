const express = require('express');
const path    = require('path');
const fs      = require('fs');

const app = express();
app.use(express.json());
app.use(express.static(__dirname)); // serve index.html

// ── JSON FILE DB ──────────────────────────────────────────────────
const DB_DIR      = path.join(__dirname, 'db');
const USERS_FILE  = path.join(DB_DIR, 'users.json');
const SESSION_FILE = path.join(DB_DIR, 'sessions.json');

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR);

function readUsers() {
  try { return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); }
  catch { return {}; }
}

function writeUsers(data) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
}

function readSessions() {
  try { return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8')); }
  catch { return []; }
}

function writeSessions(data) {
  fs.writeFileSync(SESSION_FILE, JSON.stringify(data, null, 2));
}

// ── USERS ─────────────────────────────────────────────────────────

// GET /api/users/:name  — look up a user (case-insensitive)
app.get('/api/users/:name', (req, res) => {
  const users = readUsers();
  const user  = users[req.params.name.toLowerCase()];
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// POST /api/users  — create a new user
app.post('/api/users', (req, res) => {
  const { name, age, animal } = req.body;
  if (!name || age == null || !animal)
    return res.status(400).json({ error: 'Missing fields: name, age, animal' });

  const users = readUsers();
  const key   = name.toLowerCase();

  if (users[key])
    return res.status(409).json({ error: 'User already exists' });

  users[key] = { name, age, animal, createdAt: new Date().toISOString() };
  writeUsers(users);
  res.status(201).json(users[key]);
});

// PATCH /api/users/:name  — update user fields (e.g. totalCorrect)
app.patch('/api/users/:name', (req, res) => {
  const users = readUsers();
  const key   = req.params.name.toLowerCase();
  if (!users[key]) return res.status(404).json({ error: 'User not found' });
  if (req.body.totalCorrect != null) users[key].totalCorrect = req.body.totalCorrect;
  writeUsers(users);
  res.json(users[key]);
});

// ── SESSIONS ──────────────────────────────────────────────────────

// POST /api/users/:name/sessions  — save a completed round
app.post('/api/users/:name/sessions', (req, res) => {
  const { mode, score, total } = req.body;
  if (!mode || score == null || total == null)
    return res.status(400).json({ error: 'Missing fields: mode, score, total' });

  const sessions = readSessions();
  sessions.push({
    userName: req.params.name,
    mode,
    score,
    total,
    playedAt: new Date().toISOString(),
  });
  writeSessions(sessions);
  res.status(201).json({ ok: true });
});

// GET /api/users/:name/sessions  — fetch all sessions for a user
app.get('/api/users/:name/sessions', (req, res) => {
  const sessions = readSessions();
  const name     = req.params.name.toLowerCase();
  res.json(
    sessions
      .filter(s => s.userName.toLowerCase() === name)
      .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1))
  );
});

// ── START ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Math Game server running at http://localhost:${PORT}`);
});
