# MediSlot – Clinic Appointment Booking System

**Course:** ITUE301 – Advanced Web Development Frameworks  
**Stack:** React + Vite | Node.js + Express.js | MongoDB + Mongoose | JWT + bcrypt | `node-cache` | Node.js `EventEmitter`

MediSlot is a full-stack clinic appointment booking and consultation workflow system supporting role-based access (`patient` and `doctor`), dynamic in-person vs. video fee calculation, duplicate slot-clash prevention, server-side caching with invalidation, event-driven background SMS reminder processing, and code-split React routing.

---

## Features

- **JWT Authentication & Role-Based Access Control:** Password hashing with `bcrypt`, 1-hour JWT tokens containing `{ id, role }`, `authGuard` and `authorize` middleware, and React `ProtectedRoute`.
- **Appointment Booking & Slot Clash Prevention:** Controlled booking form with real-time payable fee calculation (100% for `in-person`, 80% rounded to the nearest rupee for `video`), server-side fee enforcement, unavailable doctor rejection, and HTTP `409 Conflict` for active duplicate bookings.
- **Appointment Lifecycle & Cancellation:** Patients can cancel only `booked` appointments (freeing the slot for re-booking). Doctors advance appointments strictly along `booked → checked-in → in-consultation → completed`.
- **Combined Client-Side Filtering & Formatting:** `MyAppointmentsPage` formats dates as `DD/MM/YYYY`, displays status badges, highlights `VIDEO` appointments, shows `Cancel` only for `booked` appointments, and filters simultaneously by status and visit type.
- **Route-Level Code Splitting:** `DoctorPanel` is lazy-loaded with `React.lazy` and `Suspense` so patient sessions do not download doctor-only bundle code.
- **Caching & Event-Driven Reminders:** `GET /api/v1/doctors` uses `node-cache` (60s TTL) with `X-Cache: HIT/MISS` headers and invalidation on doctor updates. Booking emits `appointment-booked` on a shared `AppointmentEmitter` instance, triggering a non-blocking 2-second async reminder listener.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, React Router (`react-router-dom`), Context API, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Security:** `bcrypt`, `jsonwebtoken`, CORS
- **Performance & Events:** `node-cache`, Node.js `events.EventEmitter`

---

## Project Structure

```text
MediSlot/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── cache/
│   │   └── doctorCache.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authMiddleware.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── seed/
│   │   ├── seedDoctors.js
│   │   └── seedUsers.js
│   └── utils/
│       └── dateUtils.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.css
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── services/
            └── api.js
```

---

## MongoDB Setup

1. Ensure MongoDB Community Server is installed and running locally on `127.0.0.1:27017` (for example using `mongod --dbpath D:\MediSlot\data`).
2. Configure `MONGO_URI=mongodb://127.0.0.1:27017/medislot` in `backend/.env`.
3. Seed the 3 initial doctors (including 1 unavailable doctor) and default login accounts:

```bash
cd backend
npm run seed:doctors
npm run seed:users
```

Seeded demo accounts (`seedUsers.js`):
- **Doctor:** `doctor@medislot.com` / `Doctor@123`
- **Patient:** `patient@medislot.com` / `Patient@123`

---

## Backend Installation & Run Instructions

```bash
cd backend
npm install
# Create backend/.env based on backend/.env.example
npm run dev   # or: npm start
```

Backend environment variables (`backend/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
```

---

## Frontend Installation & Run Instructions

```bash
cd frontend
npm install
# Create frontend/.env based on frontend/.env.example
npm run dev
```

Frontend environment variables (`frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000
```

To create and inspect the production bundle:

```bash
cd frontend
npm run build
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient account (`bcrypt` hash, returns `201`, no password hash) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT (`{ id, role }`) |
| `GET` | `/api/v1/doctors` | Public | List all doctors; cached for 60s (`X-Cache: MISS` / `HIT`) |
| `PATCH` | `/api/v1/doctors/:id` | `doctor`, `admin` | Update doctor details/availability and invalidate doctor cache |
| `POST` | `/api/v1/appointments` | `patient` | Book appointment (`201`), compute fee on server, reject unavailable doctor (`400`) or duplicate active slot (`409`), emit `appointment-booked` |
| `GET` | `/api/v1/appointments/my` | `patient` | Fetch logged-in patient's appointments with populated doctor info |
| `GET` | `/api/v1/appointments` | `doctor`, `admin` | Fetch all clinic appointments for Doctor Panel management |
| `PATCH` | `/api/v1/appointments/:id/cancel` | `patient` | Cancel a `booked` appointment owned by the patient |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor` | Advance status: `booked → checked-in → in-consultation → completed` |

---

## Richardson Maturity Model (RMM) Explanation

The Richardson Maturity Model classifies REST APIs across four levels:

- **Level 0 (The Swamp of POX):** Uses HTTP strictly as a transport tunnel with a single URI (e.g., `/api`) and `POST` RPC-style payloads.
- **Level 1 (Resources):** Splits endpoints into distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`), though actions may still rely on a single HTTP verb.
- **Level 2 (HTTP Verbs & Status Codes):** Uses proper HTTP methods (`GET`, `POST`, `PATCH`) mapped to resource actions and returns meaningful HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`).
- **Level 3 (Hypermedia Controls / HATEOAS):** Responses include hypermedia `_links` telling clients which state transitions or actions are currently valid (e.g., returning a `cancel` link only when `status === "booked"`).

**MediSlot's Maturity Level:** MediSlot implements **Level 2** across versioned resource URIs (`/api/v1/...`), appropriate HTTP verbs (`POST`, `GET`, `PATCH`), and semantic status codes (`201`, `400`, `401`, `403`, `404`, `409`). It can be extended to **Level 3** by embedding hypermedia transition links in appointment responses.

---

## Bundle Size Comparison Table

Measured from `npm run build` (`vite v6.3.5`) in `frontend/`:

### Before vs. After `React.lazy` Code Splitting

| Build Configuration | Main Initial JS Chunk | Lazy `DoctorPanel` Chunk | Initial JS Gzip | Separate Chunks |
| :--- | :--- | :--- | :--- | :--- |
| **Before `React.lazy`** (eager import) | `283.96 kB` (`index-XjfEilGU.js`) | `0 kB` (bundled in main) | `88.75 kB` | 1 JS chunk |
| **After `React.lazy` + `Suspense`** | `280.91 kB` (`index-DfuIa4Gq.js`) | `4.37 kB` (`DoctorPanel-DGUe6MQD.js`) | `88.36 kB` | 2 JS chunks |

### Production Chunk Breakdown (With `React.lazy`)

| Asset / Chunk | Purpose | Raw Size | Gzip Size | Loaded For |
| :--- | :--- | :--- | :--- | :--- |
| `dist/index.html` | App entry HTML | `0.50 kB` | `0.33 kB` | All users (initial load) |
| `dist/assets/index-DbaDRML3.css` | Application styles | `6.72 kB` | `1.93 kB` | All users (initial load) |
| `dist/assets/index-DfuIa4Gq.js` | Main bundle (`App`, Router, `AuthContext`, Patient pages) | `280.91 kB` | `88.36 kB` | All users (initial load) |
| `dist/assets/DoctorPanel-DGUe6MQD.js` | Lazy-loaded `DoctorPanel` chunk (`React.lazy` + `Suspense`) | `4.37 kB` | `1.56 kB` | Doctors only (on `/doctor` route) |

**Interpretation:** Code-splitting `DoctorPanel` via `React.lazy` and `Suspense` removes `3.05 kB` (`0.39 kB` gzip) from the initial JavaScript bundle and isolates `DoctorPanel` (`4.37 kB` raw / `1.56 kB` gzip) into its own chunk. Patients navigating `/login`, `/book`, and `/appointments` never download `DoctorPanel` over the network, reducing initial JavaScript download and parse cost (especially noticeable under Slow 3G throttling).

---

## Cache Performance Measurement Table

Measured against live `GET /api/v1/doctors` backed by local MongoDB (`node-cache` TTL = 60s, invalidated between runs with `PATCH /api/v1/doctors/:id`):

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| Run 1 | `19.63` | `3.47` |
| Run 2 | `9.59` | `2.51` |
| Run 3 | `6.32` | `1.56` |
| **Average** | **`11.85 ms`** | **`2.51 ms`** |

**Interpretation:** Cache hits averaged **`2.51 ms`** compared to **`11.85 ms`** for cache misses (~4.7x faster) because `HIT` responses serve the doctor list directly from in-memory `node-cache` without a MongoDB round-trip or BSON deserialization. After `PATCH /api/v1/doctors/:id` calls `doctorCache.del("doctors")`, the immediately following `GET /api/v1/doctors` returns `X-Cache: MISS` and refreshes the cache, preventing stale doctor availability data.

---

## Scaling Analysis (3 Backend Instances)

If MediSlot is scaled horizontally to **3 stateless Express instances** behind a load balancer, in-process primitives break down as follows:

1. **`node-cache` (In-Memory Cache):**
   - *What happens:* Each Node process maintains its own separate RAM cache. When a doctor updates availability on Instance A, only Instance A deletes its `"doctors"` key. Instances B and C continue serving stale cached doctor availability for up to 60 seconds, and cache hit ratio drops because each instance warms independently.
   - *Distributed replacement:* Replace `node-cache` with a shared **Redis** cache (`ioredis` / `redis`). All 3 instances read from and invalidate the same centralized `doctors` key atomically.

2. **`EventEmitter` (In-Process Events):**
   - *What happens:* Events emitted on Instance A only trigger listeners inside Instance A's memory. If Instance A crashes or restarts during the 2-second reminder delay, the pending `setTimeout` reminder is permanently lost with no retry or dead-letter tracking.
   - *Distributed replacement:* Replace in-process `EventEmitter` with a durable message broker / job queue such as **BullMQ (Redis-backed)**, **RabbitMQ**, or **Kafka**. API instances enqueue `appointment-booked` jobs, and dedicated worker processes consume them reliably with retries and persistence.

3. **Appointment Slot-Clash Checks (Read-Then-Write Race Condition):**
   - *What happens:* Under concurrent requests across 3 instances, Instance A and Instance B can both execute `Appointment.findOne(...)`, both observe no conflict, and both insert an active appointment for the same `(doctorId, date, timeSlot)`—creating a double booking.
   - *Distributed replacement & Stateless Design:* Enforce uniqueness at the database layer using a **MongoDB partial unique compound index**:
     ```js
     appointmentSchema.index(
       { doctorId: 1, date: 1, timeSlot: 1 },
       { unique: true, partialFilterExpression: { status: { $ne: "cancelled" } } }
     );
     ```
     With this index, MongoDB rejects concurrent duplicate active inserts with duplicate-key error `11000` (mapped to HTTP `409 Conflict`), while still allowing cancelled slots to be re-booked. Combined with stateless JWT verification and externalized Redis/MongoDB state, any of the 3 backend instances can safely handle any request.

---

## PDF Submission Checklist

Ensure `.env` is **never** committed (`.gitignore` excludes `.env`, `node_modules/`, `dist/`, `data/`). Capture evidence from the running app for:
- Appointment cards and combined status/visitType filters (`/appointments`)
- Successful `201 Created` booking response and generated `MED-...` number
- `409 Conflict` duplicate slot booking response
- Separate `DoctorPanel` JS chunk in `npm run build` and DevTools Network tab (with Slow 3G throttling)
- `X-Cache: MISS` and `X-Cache: HIT` response headers
- Backend console `[REMINDER] start` and `[REMINDER] done` EventEmitter logs
- Saved appointment document in MongoDB
