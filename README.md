# Store Ratings Full-Stack App

## Tech Stack
- Backend: Node.js + Express.js + PostgreSQL
- Frontend: React + Vite + Tailwind CSS

## Prerequisites
- Node.js >=18
- PostgreSQL (local or Docker)

## Setup

1. Clone/Open project
2. **Database**:
   ```bash
   createdb store_ratings  # or via pgAdmin/psql
   ```
   Update `backend/.env` with DB creds.

3. **Backend**:
   ```bash
   cd backend
   npm install
   npm run dev  # or npm start
   ```

4. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev  # http://localhost:5173
   ```

## Quick Start Script
Double-click `start.bat` (after .env/DB setup) - opens backend + frontend terminals automatically!

Or root:
```
npm install
npm run dev
```

## Individual Run
**Backend**:
```
cd backend
copy .env.example .env  # Edit DB creds (postgres://localhost/store_ratings)!
npm install
npm run dev  # http://localhost:5000/health
```

**Frontend**:
```
cd frontend
npm install
npm run dev  # http://localhost:5173
```


Test: http://localhost:5000/health, login with seed accounts from `/`

## API Docs
See backend/routes for endpoints.

## Database Setup Complete
1. Create DB: `createdb store_ratings`
2. Schema: `psql -U postgres -d store_ratings -f backend/db-schema.sql`
3. Seed: `psql -U postgres -d store_ratings -f seed-data.sql`
4. Copy/edit `backend/.env.example` -> `.env`

## MVP Status
Backend: Complete API. Frontend: Auth + stub dashboards (full features coming).

## GitHub
```
git clone https://github.com/YOUR_USERNAME/store-ratings-app.git
npm install
# Follow setup
```
Test seed users at http://localhost:5000/


