# Kabilan S — Full-Stack Developer Portfolio

Built with **React.js + Tailwind CSS** (frontend) and **Spring Boot 3 (Java 21)** (backend), combining resume experience with live GitHub repository data from [`kabilan-06`](https://github.com/kabilan-06).

## Project Structure

- `backend/` — Spring Boot REST API (`GET /api/portfolio`, `GET /api/projects`, `POST /api/contact`, `GET /api/health`)
- `frontend/` — Vite + React + Tailwind CSS portfolio UI

## Running Locally

### 1. Start the Spring Boot Backend (port `8080`)

```powershell
cd backend
mvn spring-boot:run
```

### 2. Start the React Frontend (port `5173`)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:8080`.
