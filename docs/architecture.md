# Architecture & Data Model

System structure, directory layout, Mongoose schemas, enumerations, and role-based access control (RBAC) for Projectub.

---

## Directory Structure

```text
projectub/
├── README.md
├── PRD.md
├── DESIGN.md
├── AGENTS.md
├── docs/
│   ├── setup.md
│   ├── architecture.md
│   ├── api.md
│   └── calendar.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── public/images/
│   └── src/
│       ├── app.js
│       ├── index.js
│       ├── controllers/
│       │   ├── auth.contollers.js
│       │   ├── calendar.controllers.js
│       │   ├── contact.controllers.js
│       │   ├── healthcheck.controllers.js
│       │   ├── note.controllers.js
│       │   ├── project.controllers.js
│       │   └── task.contollers.js
│       ├── db/index.js
│       ├── middlewares/
│       │   ├── auth.middleware.js
│       │   ├── multer.middleware.js
│       │   ├── rate-limit.middleware.js
│       │   └── validator.middleware.js
│       ├── models/
│       │   ├── calendarEvent.models.js
│       │   ├── calendarReminder.models.js
│       │   ├── note.models.js
│       │   ├── project.models.js
│       │   ├── projectmember.models.js
│       │   ├── subtask.model.js
│       │   ├── task.models.js
│       │   └── user.models.js
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── calendar.routes.js
│       │   ├── contact.routes.js
│       │   ├── healthcheck.routes.js
│       │   ├── note.routes.js
│       │   ├── project.routes.js
│       │   └── task.routes.js
│       ├── utils/
│       │   ├── api-error.js
│       │   ├── api-response.js
│       │   ├── async-handler.js
│       │   ├── cloudinary.js
│       │   ├── constants.js
│       │   └── mail.js
│       └── validators/index.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── pikaicons.json
    ├── vercel.json
    ├── vite.config.js
    ├── public/
    │   ├── favicon.ico
    │   ├── favicon.svg
    │   ├── logo.png
    │   └── assets/
    │       └── logo.svg
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── routes/AppRoutes.jsx
        ├── services/
        │   ├── authService.js
        │   ├── calendarService.js
        │   ├── contactService.js
        │   ├── noteService.js
        │   ├── projectService.js
        │   └── taskService.js
        ├── pages/
        │   ├── AllTasks.jsx
        │   ├── Calendar.jsx
        │   ├── Contact.jsx
        │   ├── Dashboard.jsx
        │   ├── Features.jsx
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── NotFound.jsx
        │   ├── Profile.jsx
        │   ├── ResetPassword.jsx
        │   ├── Signup.jsx
        │   ├── Team.jsx
        │   └── Workspace.jsx
        ├── components/
        │   ├── calendar/          # FullCalendar v7 modular components
        │   ├── icons/             # Pikaicons components
        │   └── project-details/   # Tasks, Members, Notes, Settings tabs
        └── utils/
            ├── motion.js
            ├── requestCache.js
            ├── toast.js
            ├── user.js
            └── validation.js
```

---

## Data Model Relationships

```mermaid
erDiagram
    USER ||--o{ PROJECT_MEMBER : joins
    PROJECT ||--o{ PROJECT_MEMBER : has
    USER ||--o{ PROJECT : creates
    PROJECT ||--o{ TASK : contains
    USER ||--o{ TASK : assigned_to
    USER ||--o{ TASK : assigned_by
    TASK ||--o{ SUBTASK : contains
    USER ||--o{ SUBTASK : creates
    PROJECT ||--o{ NOTE : contains
    USER ||--o{ NOTE : creates
    PROJECT ||--o{ CALENDAR_EVENT : schedules
    USER ||--o{ CALENDAR_EVENT : creates
    PROJECT ||--o{ CALENDAR_REMINDER : scopes
    USER ||--o{ CALENDAR_REMINDER : owns
    TASK ||--o{ CALENDAR_REMINDER : reminded_for
    CALENDAR_EVENT ||--o{ CALENDAR_REMINDER : reminded_for

    USER {
        ObjectId _id PK
        string username UK
        string email UK
        string fullName
        string password
        object avatar
        boolean isEmailVerified
        string refreshToken
        string emailVerificationToken
        date emailVerificationExpiry
        string forgotPasswordToken
        date forgotPasswordExpiry
    }

    PROJECT {
        ObjectId _id PK
        string name UK
        string description
        ObjectId createdBy FK
    }

    PROJECT_MEMBER {
        ObjectId _id PK
        ObjectId user FK
        ObjectId project FK
        string role
    }

    TASK {
        ObjectId _id PK
        string title
        string description
        ObjectId project FK
        ObjectId assignedTo FK
        ObjectId assignedBy FK
        string status
        date startDate
        date dueDate
        array attachments
    }

    SUBTASK {
        ObjectId _id PK
        string title
        ObjectId task FK
        ObjectId createdBy FK
        boolean isCompleted
    }

    NOTE {
        ObjectId _id PK
        ObjectId project FK
        ObjectId createdBy FK
        string content
    }

    CALENDAR_EVENT {
        ObjectId _id PK
        string title
        string description
        ObjectId project FK
        string type
        date startDate
        date endDate
        boolean allDay
        string location
        array attendees
        ObjectId createdBy FK
    }

    CALENDAR_REMINDER {
        ObjectId _id PK
        ObjectId user FK
        ObjectId project FK
        string targetType
        ObjectId task FK
        ObjectId event FK
        date remindAt
        string note
        boolean isDismissed
    }
```

---

## Enumerations

Defined in `backend/src/utils/constants.js`:

| Enum | Values |
| :--- | :--- |
| `UserRoleEnum` | `admin`, `project_admin`, `member` |
| `TaskStatus` | `todo`, `in_progress`, `done` |
| `ProjectEventTypeEnum` | `milestone`, `meeting`, `project_event` |
| `CalendarEventTypeEnum` | `task`, `deadline`, `milestone`, `meeting`, `project_event` |
| `CalendarViewEnum` | `month`, `week`, `day`, `agenda` |
| `CalendarReminderTargetEnum` | `task`, `event` |

---

## Role-Based Access Control (RBAC)

Project-scoped routes verify membership and roles via `validateProjectPermission` in `backend/src/middlewares/auth.middleware.js`. Roles are stored per project on `ProjectMember`.

| Action | Admin | Project Admin | Member | Notes |
| :--- | :---: | :---: | :---: | :--- |
| Create project | Yes | Yes | Yes | Creator becomes `admin` in that project |
| View project & members | Yes | Yes | Yes | Requires membership |
| Update / delete project | Yes | No | No | `admin` only |
| Add project member | Yes | Yes | No | `project_admin` can only add as `member` |
| Update member role / remove member | Yes | No | No | Creator cannot be demoted or removed; cannot edit self |
| View tasks & task details | Yes | Yes | Yes | Includes `subtaskProgress` |
| Create / update / delete tasks | Yes | Yes | No | Supports optional `startDate` and `dueDate` |
| Create / delete subtasks | Yes | Yes | No | |
| Toggle subtask `isCompleted` | Yes | Yes | Yes | Members cannot edit subtask `title` |
| View notes | Yes | Yes | Yes | |
| Create / update / delete notes | Yes | No | No | `admin` only |
| View calendar, deadlines, events & overdue tasks | Yes | Yes | Yes | Scoped to authorized projects |
| Filter calendar by scope, member, status, type, date | Yes | Yes | Yes | Scoped to authorized projects |
| Create / update / reschedule / delete project events | Yes | Yes | No | |
| Create / update / reschedule / delete task deadlines | Yes | Yes | No | |
| Manage own calendar reminders | Yes | Yes | Yes | Strictly owner-scoped (`user === req.user._id`) |

---

## Client Routing

Protected app routes (`/dashboard`, `/tasks`, `/calendar`, `/projects/:projectId`, `/profile`, `/team`) use the sidebar shell without the public `Navbar` or `Footer` (configured in `client/src/App.jsx` and `client/src/components/ProtectedRoutes.jsx`). Public routes are `/`, `/features`, `/contact`, `/login`, `/signup`, and `/reset-password/:resetToken`.
