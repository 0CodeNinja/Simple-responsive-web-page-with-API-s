/**
 * DecodeLabs — Project 2: Backend API
 * Node.js + Express REST API
 * Connected to Project 1 Frontend
 */

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Project 1 frontend (static files)
app.use(express.static(path.join(__dirname, 'public')));

// ── In-Memory Data Store (acts as our "database") ────────
let users = [
  { id: 1, name: 'Sara Raza',   email: 'sara@buildflow.com',  role: 'admin',  createdAt: new Date().toISOString() },
  { id: 2, name: 'Ahmed Khan',  email: 'ahmed@buildflow.com', role: 'editor', createdAt: new Date().toISOString() },
  { id: 3, name: 'Maria José',  email: 'maria@buildflow.com', role: 'viewer', createdAt: new Date().toISOString() },
];

let contacts = [];
let nextId = 4;

// ── Helper: standard JSON response ────────────────────────
const sendResponse = (res, statusCode, success, message, data = null) => {
  const response = { success, message, timestamp: new Date().toISOString() };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

// ── Validation helpers ────────────────────────────────────
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidName  = (name)  => name && name.trim().length >= 2 && name.trim().length <= 50;

// ─────────────────────────────────────────────────────────
//  API ROUTES
// ─────────────────────────────────────────────────────────

// ── GET /api ── Health check
app.get('/api', (req, res) => {
  sendResponse(res, 200, true, 'BuildFlow API is running 🚀', {
    version: '1.0.0',
    endpoints: [
      'GET    /api/users',
      'GET    /api/users/:id',
      'POST   /api/users',
      'PUT    /api/users/:id',
      'DELETE /api/users/:id',
      'POST   /api/contact',
      'GET    /api/contacts',
      'GET    /api/stats',
    ]
  });
});

// ── GET /api/stats ── Dashboard stats
app.get('/api/stats', (req, res) => {
  sendResponse(res, 200, true, 'Stats fetched successfully', {
    totalUsers:    users.length,
    totalContacts: contacts.length,
    roles: {
      admin:  users.filter(u => u.role === 'admin').length,
      editor: users.filter(u => u.role === 'editor').length,
      viewer: users.filter(u => u.role === 'viewer').length,
    }
  });
});

// ── GET /api/users ── Get all users
app.get('/api/users', (req, res) => {
  const { role, search } = req.query;
  let result = [...users];

  // Filter by role
  if (role) {
    result = result.filter(u => u.role === role);
  }

  // Search by name or email
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(u =>
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  sendResponse(res, 200, true, `${result.length} user(s) found`, result);
});

// ── GET /api/users/:id ── Get single user
app.get('/api/users/:id', (req, res) => {
  const id   = parseInt(req.params.id);
  const user = users.find(u => u.id === id);

  if (!user) {
    return sendResponse(res, 404, false, `User with id ${id} not found`);
  }

  sendResponse(res, 200, true, 'User fetched successfully', user);
});

// ── POST /api/users ── Create new user
app.post('/api/users', (req, res) => {
  const { name, email, role } = req.body;

  // ── Syntactic Validation (format correct?) ──
  if (!name || !email) {
    return sendResponse(res, 400, false, 'name and email are required fields');
  }
  if (!isValidName(name)) {
    return sendResponse(res, 400, false, 'name must be between 2 and 50 characters');
  }
  if (!isValidEmail(email)) {
    return sendResponse(res, 400, false, 'Please provide a valid email address');
  }

  // ── Semantic Validation (logic valid?) ──
  const validRoles = ['admin', 'editor', 'viewer'];
  if (role && !validRoles.includes(role)) {
    return sendResponse(res, 400, false, `role must be one of: ${validRoles.join(', ')}`);
  }

  // Check duplicate email
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return sendResponse(res, 409, false, 'A user with this email already exists');
  }

  const newUser = {
    id:        nextId++,
    name:      name.trim(),
    email:     email.toLowerCase().trim(),
    role:      role || 'viewer',
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  sendResponse(res, 201, true, 'User created successfully', newUser);
});

// ── PUT /api/users/:id ── Update user
app.put('/api/users/:id', (req, res) => {
  const id    = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);

  if (index === -1) {
    return sendResponse(res, 404, false, `User with id ${id} not found`);
  }

  const { name, email, role } = req.body;

  if (name && !isValidName(name)) {
    return sendResponse(res, 400, false, 'name must be between 2 and 50 characters');
  }
  if (email && !isValidEmail(email)) {
    return sendResponse(res, 400, false, 'Please provide a valid email address');
  }

  const validRoles = ['admin', 'editor', 'viewer'];
  if (role && !validRoles.includes(role)) {
    return sendResponse(res, 400, false, `role must be one of: ${validRoles.join(', ')}`);
  }

  // Check duplicate email (exclude current user)
  if (email && users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== id)) {
    return sendResponse(res, 409, false, 'A user with this email already exists');
  }

  users[index] = {
    ...users[index],
    ...(name  && { name: name.trim() }),
    ...(email && { email: email.toLowerCase().trim() }),
    ...(role  && { role }),
    updatedAt: new Date().toISOString(),
  };

  sendResponse(res, 200, true, 'User updated successfully', users[index]);
});

// ── DELETE /api/users/:id ── Delete user
app.delete('/api/users/:id', (req, res) => {
  const id    = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);

  if (index === -1) {
    return sendResponse(res, 404, false, `User with id ${id} not found`);
  }

  const deleted = users.splice(index, 1)[0];
  sendResponse(res, 200, true, 'User deleted successfully', deleted);
});

// ── POST /api/contact ── Contact form submission
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return sendResponse(res, 400, false, 'name, email, and message are all required');
  }
  if (!isValidName(name)) {
    return sendResponse(res, 400, false, 'name must be between 2 and 50 characters');
  }
  if (!isValidEmail(email)) {
    return sendResponse(res, 400, false, 'Please provide a valid email address');
  }
  if (message.trim().length < 10) {
    return sendResponse(res, 400, false, 'message must be at least 10 characters long');
  }

  const entry = {
    id:        contacts.length + 1,
    name:      name.trim(),
    email:     email.toLowerCase().trim(),
    message:   message.trim(),
    createdAt: new Date().toISOString(),
  };

  contacts.push(entry);
  sendResponse(res, 201, true, 'Message received! We will get back to you soon.', entry);
});

// ── GET /api/contacts ── Get all contacts (admin use)
app.get('/api/contacts', (req, res) => {
  sendResponse(res, 200, true, `${contacts.length} contact(s) found`, contacts);
});

// ── 404 for unknown API routes ─────────────────────────────
app.all(/^\/api\//, (req, res) => {
  sendResponse(res, 404, false, `Route ${req.method} ${req.path} not found`);
});

// ── Serve frontend for all non-API routes (SPA support) ──
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Global Error Handler ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  sendResponse(res, 500, false, 'Internal Server Error — something went wrong on our end');
});

// ── Start Server ──────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 BuildFlow API running at http://localhost:${PORT}`);
  console.log(`📋 API Explorer:    http://localhost:${PORT}/api`);
  console.log(`🖥️  Frontend:       http://localhost:${PORT}\n`);
});

module.exports = app;
