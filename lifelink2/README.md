# 🩸 LifeLink – Blood & Organ Donor Connect App

A full-stack MERN application connecting blood/organ donors with patients in need.

---

## 📁 Project Structure

```
lifelink/
├── backend/                  ← Node.js + Express API
│   ├── .env                  ← Environment variables (pre-configured)
│   ├── package.json
│   ├── server.js             ← Entry point
│   └── src/
│       ├── config/db.js      ← MongoDB connection
│       ├── controllers/      ← authController, donorController, etc.
│       ├── middleware/auth.js ← JWT protect + role authorize
│       ├── models/           ← User, Donor, Hospital, Request
│       ├── routes/           ← auth, donors, requests, hospitals
│       └── utils/            ← matching.js, notifications.js
├── frontend/                 ← React.js app
│   ├── .env                  ← API URL (pre-configured)
│   ├── package.json
│   └── src/
│       ├── App.js            ← Routes
│       ├── context/          ← AuthContext
│       ├── components/       ← Navbar, Footer, DonorCard, etc.
│       ├── hooks/            ← useGeolocation
│       ├── pages/            ← Home, Login, Register, Dashboard, etc.
│       └── utils/api.js      ← Axios instance
└── database/
    └── schema.sql            ← MySQL reference schema
```

---

## 🚀 Quick Start (Step-by-Step)

### Prerequisites
- **Node.js** v16+ → https://nodejs.org
- **MongoDB** (local or Atlas)
  - Local: Install MongoDB Community → https://www.mongodb.com/try/download/community
  - Cloud: Create free cluster at https://cloud.mongodb.com

---

### Step 1 — Start MongoDB (if running locally)
```bash
# macOS/Linux
mongod --dbpath /data/db

# Windows
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"
```

---

### Step 2 — Configure Backend
Open `backend/.env` and set your MongoDB URI:
```env
# For local MongoDB (default — works out of the box):
MONGO_URI=mongodb://127.0.0.1:27017/lifelink

# For MongoDB Atlas (cloud):
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/lifelink
```
> ⚠️ The JWT_SECRET is already set in .env for development. Change it for production.

---

### Step 3 — Install & Run Backend
```bash
cd backend
npm install
npm run dev
```
✅ Server starts at **http://localhost:5000**

Test it: http://localhost:5000/health → should return `{ "status": "OK" }`

---

### Step 4 — Install & Run Frontend
```bash
# Open a NEW terminal tab
cd frontend
npm install
npm start
```
✅ App opens at **http://localhost:3000**

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login with phone + password |
| POST | /api/auth/send-otp | Send OTP to phone |
| POST | /api/auth/verify-otp | Verify OTP |
| GET  | /api/auth/me | Get current user (auth required) |

### Donors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/donors/nearby?lat=&lng=&bloodGroup= | Find nearby donors |
| GET | /api/donors | Get all available donors |
| GET | /api/donors/history | Donation history (donor only) |
| PUT | /api/donors/availability | Toggle availability |
| PUT | /api/donors/profile | Update donor profile |

### Requests
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/requests | Create emergency request |
| GET  | /api/requests | Get open requests |
| GET  | /api/requests/my | Get my requests |
| PUT  | /api/requests/:id/respond | Donor responds |
| PUT  | /api/requests/:id/fulfill | Mark as fulfilled |

### Hospitals
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/hospitals/register | Register hospital |
| GET  | /api/hospitals/nearby | Find nearby hospitals |
| PUT  | /api/hospitals/inventory | Update blood inventory |
| GET  | /api/hospitals/dashboard | Hospital dashboard |

---

## 🔧 Common Issues & Fixes

**"Registration failed"**
→ Make sure MongoDB is running and MONGO_URI in `.env` is correct.
→ Check terminal for specific error message.

**"Cannot connect to API"**
→ Make sure backend is running on port 5000.
→ Check `frontend/.env` has `REACT_APP_API_URL=http://localhost:5000/api`.

**CORS errors in browser**
→ Make sure `CLIENT_URL=http://localhost:3000` is set in `backend/.env`.

**Location not working**
→ Allow location access in browser settings.
→ On localhost, Chrome allows GPS without HTTPS.
→ Use the manual lat/lng fields in Emergency Request as fallback.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Leaflet Maps |
| Backend | Node.js, Express 4, Socket.IO |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Real-time | Socket.IO for live alerts |
| Maps | OpenStreetMap + react-leaflet |

---

## 🔐 Default Test Accounts

After registering via the app, you can use any phone/password combination you register with.

---

## 📞 Emergency Helplines (India)
- National Blood Helpline: **1800-180-1104**
- Organ Donation: **1800-103-7100**
