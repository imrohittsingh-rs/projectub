# API Reference

Base URL prefix: `/api/v1`

Authentication uses JWTs passed via `accessToken` httpOnly cookie or `Authorization: Bearer <token>` header. The Axios client (`client/src/api/axios.js`) automatically calls `POST /auth/refresh-token` once on `401` responses.

For detailed calendar query parameters, filters, timezone semantics, and response shapes, see [calendar.md](./calendar.md).

---

## Response Envelopes

### Success

```json
{
  "statusCode": 200,
  "data": {},
  "message": "Operation completed successfully",
  "success": true
}
```

### Error

```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

Common status codes: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `413` (file > 1 MB), `422` (validation failure), `429` (rate limit), `500`.

---

## Healthcheck (`/api/v1/healthcheck`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Returns system health status |

---

## Authentication (`/api/v1/auth`)

| Method | Path | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public | `multipart/form-data` (`email`, `username`, `fullName`, `password`, optional `avatar` <= 1 MB). Rate-limited. |
| `POST` | `/login` | Public | JSON (`email` or `username`, `password`). Sets `accessToken` and `refreshToken` cookies. Rate-limited. |
| `POST` | `/logout` | JWT | Clears auth cookies and invalidates stored refresh token |
| `GET` | `/current-user` | JWT | Returns authenticated user profile (sensitive fields omitted) |
| `PUT` | `/avatar` | JWT | `multipart/form-data` (`avatar` image <= 1 MB) |
| `POST` | `/change-password` | JWT | JSON (`oldPassword`, `newPassword`). Rate-limited. |
| `POST` | `/refresh-token` | Public | Reads `refreshToken` from cookie or body; issues fresh tokens. Rate-limited. |
| `GET` | `/verify-email/:verificationToken` | Public | Marks email as verified |
| `POST` | `/resend-verification-email` | JWT | Sends a fresh verification email. Rate-limited. |
| `POST` | `/forgot-password` | Public | JSON (`email`). Sends reset link email. Rate-limited. |
| `POST` | `/reset-password/:resetToken` | Public | JSON (`newPassword`). Resets password and clears token. Rate-limited. |

---

## Projects & Members (`/api/v1/projects`)

All routes require `verifyJWT`.

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Authenticated | Lists projects the user belongs to, with `role` and member count |
| `POST` | `/` | Authenticated | Creates a project and adds creator as `admin` |
| `GET` | `/:projectId` | Project member | Fetches project details |
| `PUT` | `/:projectId` | `admin` | Updates `name` and/or `description` |
| `DELETE` | `/:projectId` | `admin` | Deletes the project |
| `GET` | `/:projectId/members` | Project member | Lists project members with profile info and role |
| `POST` | `/:projectId/members` | `admin`, `project_admin` | Adds/upserts member by `email` and `role` (`project_admin` assigns `member` only) |
| `PUT` | `/:projectId/members/:userId` | `admin` | Updates member role (`newRole`) |
| `DELETE` | `/:projectId/members/:userId` | `admin` | Removes member from project |

---

## Tasks & Subtasks (`/api/v1/tasks`)

All routes require `verifyJWT`.

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/:projectId` | Project member | Lists tasks for the project with assignee/assigner details |
| `POST` | `/:projectId` | `admin`, `project_admin` | Creates task (`multipart/form-data` or JSON). Fields: `title`, `description`, `assignedTo`, `status`, `startDate`, `dueDate`, `attachments` (<= 1 MB each) |
| `GET` | `/:projectId/t/:taskId` | Project member | Fetches task details with subtasks and computed `subtaskProgress` |
| `PUT` | `/:projectId/t/:taskId` | `admin`, `project_admin` | Partial update for `title`, `description`, `assignedTo`, `status`, `startDate`, `dueDate` (explicit `null` clears nullable fields; enforces `dueDate >= startDate`) |
| `DELETE` | `/:projectId/t/:taskId` | `admin`, `project_admin` | Deletes task and cascades linked `CalendarReminder` documents |
| `POST` | `/:projectId/t/:taskId/subtasks` | `admin`, `project_admin` | Creates a subtask (`title`) |
| `PUT` | `/:projectId/st/:subTaskId` | Project member | Members can update only `isCompleted`; `admin`/`project_admin` can update `title` and `isCompleted` |
| `DELETE` | `/:projectId/st/:subTaskId` | `admin`, `project_admin` | Deletes a subtask |

---

## Notes (`/api/v1/notes`)

All routes require `verifyJWT`.

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/:projectId` | Project member | Lists project notes sorted newest first |
| `POST` | `/:projectId` | `admin` | Creates a note (`content`, max 5000 chars) |
| `GET` | `/:projectId/n/:noteId` | Project member | Fetches single note |
| `PUT` | `/:projectId/n/:noteId` | `admin` | Updates note `content` |
| `DELETE` | `/:projectId/n/:noteId` | `admin` | Deletes note |

---

## Contact (`/api/v1/contact`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Public | Submits contact form (`name`, `email`, `subject`, `message`). Rate-limited (5 / 15 min). |

---

## Calendar (`/api/v1/calendar`)

All routes require `verifyJWT`. See [calendar.md](./calendar.md) for full parameter specs and workflows.

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Authenticated | Cross-project calendar feed (authorized projects only) |
| `GET` | `/upcoming-deadlines` | Authenticated | Cross-project upcoming deadlines grouped by bucket |
| `GET` | `/reminders` | Authenticated | Own reminders + overdue/upcoming notifications |
| `POST` | `/reminders` | Authenticated (project member) | Creates reminder for a task or project event |
| `PATCH` | `/reminders/:reminderId` | Owner only | Updates `remindAt`, `note`, or `isDismissed` |
| `DELETE` | `/reminders/:reminderId` | Owner only | Deletes reminder |
| `GET` | `/projects/:projectId` | Project member | Single-project calendar feed |
| `GET` | `/projects/:projectId/upcoming-deadlines` | Project member | Single-project upcoming deadlines |
| `GET` | `/projects/:projectId/events` | Project member | Lists project events (`type`, `memberId`, `scope`, date range) |
| `POST` | `/projects/:projectId/events` | `admin`, `project_admin` | Creates project event (`milestone`, `meeting`, `project_event`) |
| `GET` | `/projects/:projectId/events/:eventId` | Project member | Gets single project event |
| `PUT` | `/projects/:projectId/events/:eventId` | `admin`, `project_admin` | Updates project event |
| `PATCH` | `/projects/:projectId/events/:eventId/reschedule` | `admin`, `project_admin` | Drag-and-drop reschedule (preserves duration if `endDate` omitted) |
| `DELETE` | `/projects/:projectId/events/:eventId` | `admin`, `project_admin` | Deletes project event and cascades its reminders |
| `GET` | `/projects/:projectId/tasks/:taskId` | Project member | Task details with `subtasks`, `subtaskProgress`, `isOverdue`, and `permissions` |
| `PATCH` | `/projects/:projectId/tasks/:taskId/schedule` | `admin`, `project_admin` | Creates/updates/reschedules task `startDate` and/or `dueDate` |
| `DELETE` | `/projects/:projectId/tasks/:taskId/deadline` | `admin`, `project_admin` | Clears task `dueDate` |
