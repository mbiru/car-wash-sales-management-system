# Car Washing Sales Management System (CWSMS)

A system that enables  car wash businesses to digitally record car, manage service packages, track payments and generate reports.



## Project Structure

- `backend-project` (Node.js, Express.js, MySQL, session auth)
- `frontend-project` (React + Vite, Tailwind CSS, Axios, React Router)

## 1. Database Setup (MySQL)

1. Open MySQL.
2. Run:
   - `backend-project/database/schema.sql`
3. This creates:
   - Database: `CWSMS`
   - Tables: `Package`, `Car`, `ServicePackage`, `Payment`
   - Default package records:
     - Basic wash | Exterior hand wash | 5000
     - Classic wash | Interior hand wash | 10000
     - Premium wash | Exterior and Interior hand wash | 20000

## 2. Backend Setup

1. Open terminal in `backend-project`
2. Install dependencies:
   - `npm install`
3. Create `.env` from `.env.example`:
   - PowerShell: `Copy-Item .env.example .env`
4. Update `.env` values for your MySQL server and preferred admin credentials.
4. Start backend:
   - `npm run dev`

Backend runs on: `http://localhost:5000`

## 3. Frontend Setup

1. Open terminal in `frontend-project`
2. Install dependencies:
   - `npm install`
3. Create `.env` from `.env.example`:
   - PowerShell: `Copy-Item .env.example .env`
4. Keep `VITE_API_BASE_URL=http://localhost:5000/api` unless backend URL changes.
4. Start frontend:
   - `npm run dev`

Frontend runs on: `http://localhost:5173`

## 4. Default Login

Set these in backend `.env`:

- `ADMIN_USERNAME=admin`
- `ADMIN_PASSWORD=admin123`

Use those credentials on the login page.

## 5. Key Features

- Session-based authentication
- Insert operations for Car, Package, ServicePackage, Payment
- Full ServicePackage management (create, retrieve, update, delete)
- Bill report by RecordNumber
- Daily report by date
- Print-friendly report layout
- Light, responsive Tailwind UI (no emojis, no icons)

## 6. API Summary

- Auth:
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/session`
- Car:
  - `POST /api/cars`
  - `GET /api/cars`
- Package:
  - `POST /api/packages`
  - `GET /api/packages`
- ServicePackage:
  - `POST /api/service-packages`
  - `GET /api/service-packages`
  - `GET /api/service-packages/:recordNumber`
  - `PUT /api/service-packages/:recordNumber`
  - `DELETE /api/service-packages/:recordNumber`
- Payment:
  - `POST /api/payments`
- Reports:
  - `GET /api/reports/bill/:recordNumber`
  - `GET /api/reports/daily?date=YYYY-MM-DD`
