# SwiftParcel – Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks – Open-Book Practical Examination (Set A)

Customers book and track parcels, delivery agents update parcel status, and frequently read data (hubs) is served from an in-memory cache.

**Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · jsonwebtoken · bcrypt · node-cache · Node.js `events`

```
/frontend   React (Vite) client
/backend    Express REST API
```

---

## 1. MongoDB setup

1. Install MongoDB Community Server (or use a MongoDB Atlas cluster) and make sure it is running on `mongodb://127.0.0.1:27017`.
2. Database name: `swiftparcel`. Collections used: `customers`, `hubs`, `parcels` (created automatically by Mongoose).
3. Seed 3 hubs (one with `isOperational: false`) and one delivery agent account:

```bash
cd backend
npm run seed
```

Seeded agent login: `agent@swiftparcel.in` / `agent123`. Customers register from the login page (role is always `customer`).

## 2. Run the backend

```bash
cd backend
npm install
cp .env.example .env      # then set MONGO_URI, JWT_SECRET, PORT
npm start                 # same as: node server.js
```

API base URL: `http://localhost:5000/api/v1`

## 3. Run the frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api/v1
npm run dev               # http://localhost:5173
npm run build             # production build (used for bundle-size evidence)
```

---

## 4. REST endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a customer (bcrypt hash, role always `customer`) |
| POST | `/api/v1/auth/login` | Public | Verify password, issue JWT `{ id, role }` (1h) |
| GET | `/api/v1/hubs` | Public | List hubs (cached, `X-Cache` header) |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` (invalidates cache) |
| POST | `/api/v1/parcels` | Customer | Book a parcel |
| GET | `/api/v1/parcels` | Agent | All parcels for the Agent Panel (extra endpoint) |
| GET | `/api/v1/parcels/my` | Customer | Logged-in customer's parcels, newest first |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner only | Cancel own parcel (only while `booked`) |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Move parcel to the next status (body `{ "status": "..." }`) |

`:id` for parcel routes accepts either the Mongo `_id` or the `trackingId`.

Middleware (`backend/middleware/`): `requestLogger` (global), `authGuard`, `authorize(...roles)`, `validateParcel`, `notFound` (404) and `errorHandler` (registered last). All errors are returned as `{ success: false, message }` with no stack trace.

Error mapping in `errorHandler`:

| Error | Status | Example response |
|---|---|---|
| Mongoose `ValidationError` | 400 | `{"success":false,"message":"Validation failed","errors":["Weight cannot exceed 30 kg"]}` |
| Duplicate key (code 11000) | 409 | `{"success":false,"message":"email already exists"}` |
| `CastError` (invalid ObjectId) | 400 | `{"success":false,"message":"Invalid _id: abc"}` |

### Richardson Maturity Model

The API reaches **Level 2**: it exposes separate resources (`/hubs`, `/parcels`, `/auth`) and uses HTTP verbs (GET, POST, PATCH) with meaningful status codes (200, 201, 400, 401, 403, 404, 409, 500).
It is not Level 3 because responses do not include hypermedia links (HATEOAS) telling the client which actions are available next.

---

## 5. Task 2 – Bundle size before / after lazy loading

`npm run build` output (Vite 8), main JS bundle:

| Build | Main JS bundle | gzip | Separate AgentPanel chunk |
|---|---|---|---|
| Before lazy loading (AgentPanel imported normally) | `index-Dvc-L5cE.js` 269.21 kB | 85.08 kB | – |
| After `React.lazy` + `Suspense` | `index-DtKDa0_B.js` 270.85 kB | 85.75 kB | `AgentPanel-DwAc9CJU.js` 0.40 kB |

AgentPanel is now emitted as its own chunk and is only downloaded when `/agent` is opened (see the DevTools Network tab screenshot under Slow 3G in the report).
The main bundle did not shrink here because AgentPanel itself is very small (0.40 kB), while Vite adds a small dynamic-import/preload helper to the main bundle; the benefit grows as the agent tools grow, since none of that code is shipped to customers.

---

## 6. Task 5 – Caching and event-driven processing

### (a) In-memory caching

`GET /api/v1/hubs` is cached with `node-cache` under the single key `hubs:all` with a 60-second TTL. The response carries `X-Cache: MISS` (read from MongoDB) or `X-Cache: HIT` (served from memory). `PATCH /api/v1/hubs/:id` calls `cache.del('hubs:all')`, so the next GET is a MISS and shows the updated hub.

### (b) Response-time evidence – `GET /api/v1/hubs`

| # | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 1.57 | 0.47 |
| 2 | 1.23 | 0.61 |
| 3 | 1.68 | 0.24 |
| **Average** | **1.49** | **0.44** |

A cache HIT is roughly 3× faster than a MISS because it skips the MongoDB query and document hydration entirely and returns data already held in process memory; the gap would be much larger with more hubs or a remote database.

### (c) Event-driven background work

`events/parcelEvents.js` exports one shared instance of a custom `ParcelEvents extends EventEmitter`. After a parcel is saved, `POST /parcels` emits `parcel-booked` with `trackingId`, `destinationCity` and the customer email, then immediately sends `201`. `listeners/notificationListener.js` (registered once in `server.js`) simulates a 2-second SMS and catches/logs any error so it can never crash the server.

Console evidence – the POST is logged (with its response time) **before** `[NOTIFY] done`:

```
2026-12-08T08:05:25.553Z [NOTIFY] start  SP1796717125548450 -> test@mail.com (to Rajkot)
2026-12-08T08:05:25.554Z [POST] [/api/v1/parcels] [201] [9.63 ms]
2026-12-08T08:05:27.554Z [NOTIFY] done   SP1796717125548450
```

### (d) Scaling analysis (3 instances behind a load balancer)

Each instance would have its own `node-cache`, so a `PATCH /hubs/:id` only clears the cache on the instance that handled it and the other two keep serving stale hubs for up to 60 s; the in-process `EventEmitter` only reaches listeners in the same process, so if an instance crashes or restarts mid-notification the event is lost and there is no retry.
To keep the API instances stateless, I would replace `node-cache` with a shared cache such as **Redis** (one place to read and invalidate) and replace the `EventEmitter` with a durable message queue / broker such as **RabbitMQ, BullMQ (Redis) or Kafka**, with a separate notification worker consuming the jobs.
Then any instance can serve any request, and instances can be added or removed without losing cache consistency or notifications.
