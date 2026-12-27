<p align="center">
  <img src="client/public/assets/logo.svg" alt="Projectub logo" width="64" height="64" />
</p>

<h1 align="center">Projectub</h1>

<p align="center">
  Create · Build · Ship
</p>

<p align="center">
  <a href="https://projectub.vercel.app/">Live Demo</a>
</p>

<p align="center">
  <img src="client/public/assets/dashboard.webp" alt="Projectub dashboard preview" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router" />
  <img src="https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Motion" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-262626?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white" alt="Mongoose" />
  <img src="https://img.shields.io/badge/JWT-171717?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint" />
  <img src="https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=171717" alt="Prettier" />
  <img src="https://img.shields.io/badge/Vercel-171717?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</p>

Projectub is a full-stack project management platform for organizing projects, tracking tasks and subtasks, managing team permissions, keeping project notes, and scheduling deadlines and events on a shared calendar.

---

## Core Features

- **Authentication & Security:** Registration with optional avatar upload, email verification, JWT access/refresh tokens via httpOnly cookies or `Authorization` headers, password reset flows, and route-level rate limiting.
- **Projects & RBAC:** Create and manage projects with three per-project roles (`admin`, `project_admin`, `member`) enforced server-side.
- **Tasks & Subtasks:** Assign tasks, track status (`todo`, `in_progress`, `done`), schedule `startDate` and `dueDate`, attach files (up to 1 MB each), and toggle subtask completion with live progress counts.
- **Calendar & Reminders:** Standalone `/calendar` view powered by FullCalendar v7 with Month, Week, Day, and Agenda views, drag-and-drop rescheduling for managers, project events (`milestone`, `meeting`, `project_event`), upcoming deadline buckets, filters, and personal reminders.
- **Project Notes:** Shared notes per project with admin-only editing.
- **Contact Form:** Rate-limited inquiry endpoint backed by SMTP email delivery.

---

## Repository Layout

```text
projectub/
├── backend/     # Express 5 + Mongoose REST API (/api/v1)
├── client/      # React 19 + Vite frontend
├── docs/        # Detailed setup, architecture, API, and calendar docs
├── PRD.md       # Product requirements
```

---

## Quick Start

1. **Start the backend** (runs on `http://localhost:8000`):

   ```bash
   cd backend
   npm install
   cp .env.example .env
   npm run dev
   ```

2. **Start the frontend** (runs on `http://localhost:5173`):

   ```bash
   cd client
   npm install
   cp .env.example .env
   npm run dev
   ```

Configure MongoDB, JWT secrets, SMTP (Mailtrap), Cloudinary, and `VITE_API_URL` before launching. See [docs/setup.md](docs/setup.md) for the complete environment variable tables and scripts.

---

## Documentation

Detailed documentation lives in `/docs`:

- **[Setup & Configuration](docs/setup.md):** Prerequisites, scripts, all environment variables, rate limits, file uploads, and MongoDB DNS troubleshooting.
- **[Architecture & Data Model](docs/architecture.md):** Full directory tree, Mermaid ER diagram (all 8 Mongoose models), enums, RBAC matrix, and client routes.
- **[API Reference](docs/api.md):** Endpoints for healthcheck, auth, projects, tasks, subtasks, notes, contact, and calendar, plus response envelopes.
- **[Calendar Guide](docs/calendar.md):** Event types, filter/timezone query parameters, upcoming deadline buckets, reminders, drag-and-drop behavior, and frontend component breakdown.

Additional project references:

- **[PRD.md](PRD.md):** Product requirements and calendar specification.
- **[DESIGN.md](DESIGN.md):** Visual design language and tokens.

---

## License

ISC (Author: Rohit Singh)
