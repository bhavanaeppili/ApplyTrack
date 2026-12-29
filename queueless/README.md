# QueueLess – Smart Digital Queue Management System

QueueLess is a full-stack, real-time digital queue management platform built for clinics and patients. Patients can discover clinics, book digital tokens, monitor their exact queue position and estimated waiting time via **Socket.IO**, and manage bookings from anywhere. Clinic administrators get a dedicated command console to control live queues, manage doctors/services, configure operating hours, and analyze performance metrics with interactive charts.

---

## Key Features

### Patient Experience
- **Authentication & Profile**: Secure registration, login/logout (JWT + `bcryptjs`), and profile editing.
- **Find Clinics**: Search clinics by name, city, address, or specialty; filter by *Accepting Tokens Only*; view operating hours, doctors, services, and real-time wait summaries.
- **Digital Token Booking**: Choose a doctor or service, enter patient details, receive an automatically generated unique token number (e.g., `HVF-010`), and prevent duplicate active bookings for the same clinic on the same day.
- **Live Queue Tracking**: Real-time Socket.IO tracking page showing your token number, currently serving token, people ahead, dynamic ETA, queue progress bar, pause alerts, and turn-called notifications.
- **My Bookings**: View active and historical tokens (completed, skipped, cancelled) and cancel eligible bookings with instant queue position recalculation.

### Clinic Administrator Console
- **Admin Dashboard**: KPI overview (total patients today, currently waiting, patients served, average wait time), currently serving spotlight, and quick queue actions.
- **Live Queue Management**: View all tokens in sequence; **Call Next**, **Call**, **Mark Serving**, **Mark Completed**, **Skip**, **Cancel**, **Restore**, **Pause/Resume Queue** (with patient-facing reason), and toggle **Accepting Tokens**.
- **Clinic & Doctors Management**: Update clinic profile, address, contact info, operating hours/days, and average consultation time; full CRUD for doctors and diagnostic services.
- **Analytics & Reports**: Interactive Recharts dashboards displaying 7-day patient statistics, average wait time trends, completed/cancelled/skipped outcome breakdown, hourly load distribution, and today's demand by doctor/service.

### Clearly Labelled Demo Mode
If `MONGODB_URI` is not configured (or `DEMO_MODE=true`), QueueLess automatically starts in **Demo Mode** powered by an in-memory data store with realistic sample clinics, doctors, active queue tokens, and 7-day historical records. A prominent amber **Demo Mode Active** banner is displayed across the UI, clarifying that demo bookings live in memory only and reset when the server restarts. Real JWT auth, validation, duplicate prevention, ETA calculation, and Socket.IO broadcasts operate identically in both modes.

---

## Tech Stack
- **Frontend**: React 18 (JavaScript), Vite, Tailwind CSS, React Router, Lucide Icons, Recharts, Socket.IO Client
- **Backend**: Node.js, Express, Socket.IO, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`
- **Database**: MongoDB (with Mongoose schemas for `User`, `Clinic`, `Service`, `Token`, and `QueueRecord`)

---

## Project Architecture

```text
queueless/
├── package.json              # Root scripts to run client & server concurrently
├── server/                   # Node.js + Express + MongoDB + Socket.IO API
│   ├── config/db.js          # MongoDB connector with clean Demo Mode fallback
│   ├── models/               # Mongoose models (User, Clinic, Service, Token, QueueRecord)
│   ├── data/
│   │   ├── seedData.js       # Realistic sample data builder
│   │   └── demoStore.js      # In-memory repository for Demo Mode
│   ├── services/
│   │   ├── dataService.js    # Unified abstraction over MongoDB / DemoStore
│   │   ├── queueService.js   # Queue positions, ETA engine, record sync & broadcasts
│   │   └── socketService.js  # Socket.IO room management (clinic, token, admin)
│   ├── middleware/           # JWT auth, role guard, validation, error handler
│   ├── controllers/          # auth, clinic, token, admin controllers
│   ├── routes/               # REST API routes
│   ├── seed.js               # CLI seed script for MongoDB
│   └── server.js             # Express + Socket.IO server entry point
└── client/                   # React + JavaScript + Vite + Tailwind CSS app
    └── src/
        ├── context/          # AuthContext, SocketContext, ToastContext
        ├── services/api.js   # Fetch client with JWT injection & demoMode listener
        ├── utils/            # Time, wait ETA, currency, status metadata helpers
        ├── components/       # Common UI, Navbar/AdminLayout, Clinic & Admin components
        └── pages/            # Patient views + Admin Console pages
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** 18+ (tested with v20.x)
- **npm** 9+
- **MongoDB** (optional — leave `MONGODB_URI` empty to run in Demo Mode)

### 2. Install Dependencies
From inside the `queueless/` directory:
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy the example environment files:

**Backend (`server/.env`)**:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Leave empty to run in clearly labelled Demo Mode
MONGODB_URI=mongodb://127.0.0.1:27017/queueless
DEMO_MODE=false

# Use a strong random string (min 32 characters) in production
JWT_SECRET=your_secure_random_jwt_secret_key
JWT_EXPIRES_IN=7d
```

**Frontend (`client/.env`)** *(optional for local dev — Vite proxies `/api` and `/socket.io` automatically)*:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Seed MongoDB *(only when using a real MongoDB instance)*
```bash
npm run seed
```

### 5. Run the Application (Development)
Starts both the Express + Socket.IO backend (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`):
```bash
npm run dev
```

Or run them separately:
```bash
npm run dev:server
npm run dev:client
```

### Demo Credentials (Pre-seeded in Demo Mode & `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Patient** | `patient@queueless.demo` | `Patient@123` |
| **Clinic Admin** | `admin@queueless.demo` | `Admin@123` |

*(You can also click **Demo Patient** or **Demo Admin** on the Login page to auto-fill these credentials, or register brand-new Patient and Clinic Admin accounts.)*

---

## Core API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check & active `demoMode` flag |
| `POST` | `/api/auth/register` | Public | Register a patient or clinic admin account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT token |
| `GET` | `/api/auth/me` | Auth | Get current user profile |
| `PUT` | `/api/auth/profile` | Auth | Update profile details |
| `GET` | `/api/clinics` | Public | Search & filter clinics with live queue summaries |
| `GET` | `/api/clinics/:id` | Public | Clinic details, doctors/services, and active queue |
| `POST` | `/api/tokens` | Patient | Book a unique digital token (prevents duplicates) |
| `GET` | `/api/tokens/my` | Patient | List current user's active & past bookings |
| `GET` | `/api/tokens/:id` | Owner/Admin | Detailed live token tracking snapshot |
| `PATCH` | `/api/tokens/:id/cancel` | Owner/Admin | Cancel an eligible waiting/called token |
| `GET` | `/api/admin/dashboard` | Admin | KPI summary, clinic info & live queue |
| `GET` | `/api/admin/queue` | Admin | Full ordered queue list for today |
| `POST` | `/api/admin/queue/call-next` | Admin | Call next waiting patient in queue |
| `PATCH` | `/api/admin/queue/:tokenId/status` | Admin | Update token status (call/serve/complete/skip/cancel) |
| `PATCH` | `/api/admin/queue/pause` | Admin | Pause or resume live queue |
| `PUT` | `/api/admin/clinic` | Admin | Update clinic profile, hours, avg wait & token acceptance |
| `POST/PUT/DELETE` | `/api/admin/services` | Admin | Manage doctors and services |
| `GET` | `/api/admin/analytics` | Admin | 7-day charts, wait trends & hourly demand |

---

## Real-Time Socket.IO Events
- Clients join rooms: `join:clinic`, `join:token`, `join:admin`
- Server broadcasts:
  - `queue:updated` — Live public queue state for clinic details pages
  - `admin:queueUpdated` — Full admin queue table & KPI updates
  - `token:updated` — Personalized position, ETA, and status updates for tracked tokens
  - `clinics:summaryUpdated` — Lightweight card updates for the clinic directory & bookings list

---

## Production Deployment

1. **Database**: Create a MongoDB Atlas cluster and copy the connection string into `MONGODB_URI`. Run `npm run seed` once if you want sample clinics.
2. **Backend (`server/`)**:
   - Deploy to Render, Railway, Fly.io, or a Node.js VPS.
   - Set `NODE_ENV=production`, `MONGODB_URI`, `DEMO_MODE=false`, a strong `JWT_SECRET`, and `CLIENT_URL` to your deployed frontend origin (comma-separated for multiple origins).
   - Start command: `node server.js`
3. **Frontend (`client/`)**:
   - Deploy to Vercel, Netlify, or Cloudflare Pages.
   - Set `VITE_API_URL=https://your-backend-domain/api` and `VITE_SOCKET_URL=https://your-backend-domain`.
   - Build command: `npm run build` | Output directory: `dist`
