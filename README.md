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

## Demo Accounts

| Role | Email | User ID | Password |
| --- | --- | --- | --- |
| Faculty | `almaz.bekele@unity.edu` | `UUR87991` | `faculty123` |
| Admin | `samuel.desta@unity.edu` | `UUR55678` | `admin123` |
| Student | `haileyesus@unity.edu` | `UUR94206` | `student123` |
