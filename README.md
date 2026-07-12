# Premium Car Service Management Platform

This is a premium, end‑to‑end car service scheduling and management platform built with a React (Vite, TypeScript, TailwindCSS) frontend and a Node.js (Express, TypeScript, PostgreSQL) backend.

## 🚀 Features
- **Modern Homepage & Services View**: Interactive micro‑animations, premium gradients, floating quick‑actions, and custom layouts.
- **Service Categories**: Oil changes, diagnostics, battery replacement, brake services, etc.
- **Dynamic Booking & Real‑time Progress**: Book and monitor service tracking.
- **Staff Panels**: Dedicated dashboards for Admin, Receptionist, Technician, and Manager roles.

---

## 🛠️ Setup & Local Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [PostgreSQL](https://www.postgresql.org/) (or use Docker compose)
- [Docker](https://www.docker.com/) (Optional, for quick setup)

---

### Step 1: Clone and Configure Environment

1. Copy the example `.env` file at the root:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in your DB credentials, JWT secrets, and preferred settings.

---

### Step 2: Initialize Database (Choose A or B)

#### Option A: Running with Docker Compose (Recommended)
This starts the backend, frontend, PostgreSQL, and Redis automatically:
```bash
docker-compose up --build
```

#### Option B: Manual Setup

1. **Start PostgreSQL** and create a database named `carcare` (or the name set in `.env`).
2. **Install root dependencies**:
   Ensure PostgreSQL is running locally on port `5432`.

---

### Step 3: Run the Services Separately

#### 1. Backend Server
```bash
cd apps/backend
npm install
npm run dev
```
*The database tables will be synchronized automatically, and seed data (including default services and the admin account) will be populated.*

#### 2. Frontend Development Server
```bash
cd apps/frontend
npm install
npm run dev
```
*The app will automatically launch. If port `5173` is busy, check the console for the alternative port (e.g. `http://localhost:5174` or `5176`).*

---

## 🔑 Default Credentials (Seeded)

- **Admin Account**:
  - **Email**: `admin@carcare.com`
  - **Password**: `Admin@1234`

---

## 💻 Tech Stack
- **Frontend**: React 18, Vite, TypeScript, TailwindCSS, Lucide React icons, TanStack Query (React Query)
- **Backend**: Node.js, Express, TypeScript, Sequelize (PostgreSQL ORM), Redis
- **Security**: JWT-based session tokens and password hashing
