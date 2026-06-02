# 🚀 DecodeLabs — Project 2: Backend API Development

**Batch 2026 | Powered by DecodeLabs**

---

## 📋 What This Project Does

This is a full Node.js + Express REST API connected to the Project 1 frontend.
It demonstrates all key requirements from the brief:

- ✅ GET and POST endpoints
- ✅ PUT (update) and DELETE endpoints  
- ✅ User input handling and JSON responses
- ✅ Syntactic + Semantic data validation
- ✅ Proper HTTP status codes (200, 201, 400, 404, 409, 500)
- ✅ RESTful naming conventions
- ✅ JSON as data format (the neurotransmitter)
- ✅ CORS enabled
- ✅ Frontend (Project 1) served from the same server

---

## ⚡ Setup & Run

### Prerequisites
- Node.js installed (v16 or higher)

### Steps

```bash
# 1. Go into the project folder
cd project2

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

Then open your browser at:
**http://localhost:3000**

---

## 🔗 API Endpoints

| Method | Endpoint              | Description              | Status Codes        |
|--------|-----------------------|--------------------------|---------------------|
| GET    | /api                  | Health check             | 200                 |
| GET    | /api/stats            | Dashboard statistics     | 200                 |
| GET    | /api/users            | Get all users            | 200                 |
| GET    | /api/users?role=admin | Filter by role           | 200                 |
| GET    | /api/users/:id        | Get single user          | 200, 404            |
| POST   | /api/users            | Create new user          | 201, 400, 409       |
| PUT    | /api/users/:id        | Update user              | 200, 400, 404, 409  |
| DELETE | /api/users/:id        | Delete user              | 200, 404            |
| POST   | /api/contact          | Submit contact form      | 201, 400            |
| GET    | /api/contacts         | Get all contact messages | 200                 |

---

## 📁 Project Structure

```
project2/
├── server.js          ← Express API (backend brain)
├── package.json       ← Dependencies & scripts
├── README.md          ← This file
└── public/
    └── index.html     ← Frontend (Project 1 + 2 connected)
```

---

## 🧠 Concepts Covered (from the brief)

| Brief Concept         | Implementation                          |
|-----------------------|-----------------------------------------|
| IPO Model             | Input (req.body) → Process (validate) → Output (res.json) |
| RESTful Naming        | /users not /getUsers, resources = nouns |
| HTTP Methods          | GET, POST, PUT, DELETE all implemented  |
| Status Codes          | 200, 201, 204, 400, 404, 409, 500       |
| JSON (Neurotransmitter)| All responses in consistent JSON format |
| Validation (Gatekeeper)| Syntactic + Semantic validation layers |
| Statelessness         | No sessions, each request is independent|
| CORS                  | Enabled for frontend-backend connection |

---

Built with ❤️ for **DecodeLabs Internship 2026**
