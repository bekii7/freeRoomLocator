# Free Room Locator

Unity University Free Room Locator — find available classrooms by building, date, time slot, amenities, and capacity, and manage reservations.

## Project Structure

- `backend/` — Express + MongoDB (Mongoose) API (`server.js`, `models/`, `config/`, `seed.js`)
- `frontend/` — Next.js 14 (App Router) + Tailwind CSS + Radix UI

## Running Locally

### 1. MongoDB
Start a local MongoDB instance (`mongodb://127.0.0.1:27017/freeroomlocator`) or copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` (e.g. a MongoDB Atlas connection string).

### 2. Backend
```bash
cd backend
npm install
npm start      # connects to MongoDB, auto-seeds if empty, and starts API on http://localhost:5000
```

Useful backend commands:
```bash
npm run dev    # start with nodemon
npm run seed   # manually seed/upsert demo users, rooms, courses, and sample booking
npm test       # run backend unit tests
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev    # starts Next.js on http://localhost:3000
```

Environment variables (`backend/.env.example`):
- Backend: `MONGO_URI`, `PORT` (default `5000`), `FRONTEND_URL` (default `http://localhost:3000`), `SESSION_SECRET`, `AUTO_SEED` (default `true`)
- Frontend: `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`)

## Deployment (Render + MongoDB Atlas)

Both the Express backend and Next.js frontend are defined in `render.yaml` so you can deploy them together as a Render Blueprint.

### 1. Create Blueprint on Render
1. Push your repo to GitHub.
2. In Render, click **New +** → **Blueprint** and select this repository.
3. Render will detect `render.yaml` and create two Web Services:
   - `freeroomlocator-api` (`rootDir: backend`, health check `/health`)
   - `freeroomlocator-web` (`rootDir: frontend`)

### 2. Set Environment Variables
- On **`freeroomlocator-api`**:
  - `MONGO_URI` — your MongoDB Atlas connection string
  - `FRONTEND_URL` — your `freeroomlocator-web` URL (e.g. `https://freeroomlocator-web.onrender.com`)
  - (`SESSION_SECRET`, `NODE_ENV=production`, and `AUTO_SEED=true` are set automatically by `render.yaml`)
- On **`freeroomlocator-web`**:
  - `NEXT_PUBLIC_API_URL` — your `freeroomlocator-api` URL (e.g. `https://freeroomlocator-api.onrender.com`)

> Note: `NEXT_PUBLIC_API_URL` is baked into the Next.js bundle at build time, so after setting it on `freeroomlocator-web`, trigger a **Manual Deploy → Clear build cache & deploy** once if it wasn't set before the first build.

## Demo Accounts

| Role | Email | User ID | Password |
| --- | --- | --- | --- |
| Faculty | `almaz.bekele@unity.edu` | `UUR87991` | `faculty123` |
| Admin | `samuel.desta@unity.edu` | `UUR55678` | `admin123` |
| Student | `haileyesus@unity.edu` | `UUR94206` | `student123` |
