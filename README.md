# Unolo Field Force Tracker

A professional field force tracking application designed for real-time monitoring of employee check-ins and client visits.

## New Features

### Feature A: Real-time Distance Calculation
- **Proximity Awareness**: Uses the Haversine formula to calculate the distance between an employee and a client's location in real-time.
- **Visual Warnings**: Alerts employees if they are more than 500 meters away from the client during check-in.
- **Persistence**: Distances are saved with every check-in and displayed in the manager's history view.

### Feature B: Daily Summary Report
- **Manager Dashboard**: A dedicated reporting interface for managers.
- **Optimized Performance**: High-performance SQL aggregation that calculates team stats (total hours, visits, coverage) in a single pass.
- **Reporting Period**: Historical reports accessible by selecting any past date.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express.js, SQLite
- **Authentication:** JWT (JSON Web Tokens)

## Architecture Decisions

- **SQLite for Simplicity**: used SQLite with `better-sqlite3` to ensure the project remains portable and zero-config for the evaluator.
- **Haversine Formula**: Implemented manually on both frontend (for instant UI feedback) and backend (for authoritative storage) to ensure consistency.
- **SQL Aggregation**: Used SQLite's `julianday` and `GROUP BY` logic to handle complex duration calculations directly in the database, minimizing payload size and latency.

## Setup & Running

### 1. Prerequisite
Ensure you have Node.js (v18+) installed.

### 2. Backend Setup
```bash
cd backend
npm run setup    # Installs dependencies and runs migration
cp .env.example .env
npm start        # Recommended for production or npm run dev for development
```
Backend runs on: `http://localhost:3001`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:5173`

## API Documentation

### New Report Endpoint
- `GET /api/reports/daily-summary`
    - **Header**: `Authorization: Bearer <token>`
    - **Query**: `date=YYYY-MM-DD`
    - **Access**: Manager Only
    - **Returns**: Team totals and per-employee performance breakdown.

### Updated Check-in
- `POST /api/checkin`
    - **Payload**: `{ client_id, latitude, longitude, notes }`
    - **Returns**: `distance_from_client` (km) alongside check-in status.

## Test Credentials

| Role     | Email              | Password    |
|----------|-------------------|-------------|
| Manager  | manager@unolo.com | password123 |
| Employee | rahul@unolo.com   | password123 |
| Employee | priya@unolo.com   | password123 |


