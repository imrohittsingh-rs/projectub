# Calendar Guide

Backend API semantics and frontend component architecture for the Projectub Calendar (`/calendar`).

---

## Event Types & Color Legend

| Type | Source | Accent Color | Description |
| :--- | :--- | :--- | :--- |
| `task` | `Task` (`startDate` or `dueDate`) | `#0070F3` (Blue) | Scheduled project task |
| `deadline` | `Task` (`dueDate`) | `#EE0000` (Red) | Task due date marker |
| `milestone` | `CalendarEvent` | `#059669` (Green) | Important project achievement |
| `meeting` | `CalendarEvent` | `#7928CA` (Violet) | Team meeting |
| `project_event` | `CalendarEvent` | `#D97706` (Amber) | Important project activity |

---

## Feed Query Parameters

Supported by `GET /api/v1/calendar` and `GET /api/v1/calendar/projects/:projectId`:

| Param | Values / Format | Behavior |
| :--- | :--- | :--- |
| `view` | `month` \| `week` \| `day` \| `agenda` | Used with `date` when explicit `startDate`/`endDate` are omitted |
| `date` | ISO 8601 date | Reference date for view range resolution |
| `startDate` / `endDate` | ISO 8601 date (`YYYY-MM-DD` or timestamp) | Inclusive range overlap filter |
| `projectId` | MongoDB ObjectId | Cross-project endpoint only; returns `403` if user is not a member |
| `scope` | `all` \| `mine` | `mine` restricts tasks to `assignedTo = currentUser` and events to creator/attendee |
| `memberId` / `assignedTo` | Comma-separated ObjectIds or `me` | Filter by team member(s) |
| `status` | Comma-separated `todo`, `in_progress`, `done` | Filters tasks/deadlines by status |
| `eventType` | Comma-separated event type keys | Filters returned item types |
| `tzOffset` | Integer `-840` to `840` (JS `getTimezoneOffset()` minutes) | Aligns day/week/month boundaries to the caller's timezone (default `0` UTC) |

Each feed item includes normalized `startDate`, `endDate`, `allDay`, `isOverdue`, `subtaskProgress` (for tasks/deadlines), and computed `permissions` (`canEdit`, `canDelete`, `canReschedule`).

---

## Upcoming Deadlines & Reminders

- **Upcoming deadlines** (`/upcoming-deadlines` and `/projects/:projectId/upcoming-deadlines`) group tasks with a `dueDate` into:
  - `overdue`: non-`done` tasks due before the start of today
  - `dueToday`: non-`done` tasks due today
  - `dueTomorrow`: non-`done` tasks due tomorrow
  - `dueThisWeek`: non-`done` tasks due after tomorrow through end of the ISO week (Sunday)
  - `completed`: tasks with `status === "done"`
- **Reminders** (`/reminders`) return the user's own `CalendarReminder` documents plus computed `notifications.overdueTasks` and `notifications.upcomingDeadlines` across authorized projects. Supports:
  - `hoursAhead` (`1` to `720`, default `48`)
  - `dueOnly=true` (only reminders with `remindAt <= now`)
  - `includeDismissed=true`
  - `projectId`, `scope=mine`, `tzOffset`
- Deleting a `Task` or `CalendarEvent` automatically cascades deletion of its linked `CalendarReminder` records.

---

## Frontend Architecture

The calendar is a standalone protected route at `/calendar`, built with `@fullcalendar/react` v7 (`daygrid`, `timegrid`, `list`, `interaction`, and `skeleton.css` styled directly with Tailwind CSS):

```text
client/src/
├── pages/Calendar.jsx                    # Page shell with Sidebar
├── services/calendarService.js           # Axios API layer for /api/v1/calendar
└── components/calendar/
    ├── calendarConfig.js                 # Event type tokens, view maps, date helpers
    ├── CalendarWorkspace.jsx             # Data loading, filters, drag-drop & modals orchestrator
    ├── CalendarHeader.jsx                # Date badge, title/range, nav arrows, view switcher, + Add Event
    ├── CalendarFilters.jsx               # Scope, project/member/status/type filters, legend, toggles
    ├── CalendarGrid.jsx                  # FullCalendar v7 wrapper with role-gated drag-drop
    ├── CalendarEventCard.jsx             # Left-accent tinted cards, avatars, subtask progress
    ├── EventFormModal.jsx                # Create/edit project events or create scheduled tasks
    ├── EventDetailModal.jsx              # Event details, inline reminder form, edit/delete
    ├── TaskDetailModal.jsx               # Task details, interactive subtasks, inline edit & reminders
    ├── DayScheduleModal.jsx              # Member schedule preview when clicking an empty date
    ├── UpcomingDeadlinesPanel.jsx        # Collapsible deadline buckets side panel
    └── RemindersDrawer.jsx               # Overdue/due-soon alerts and reminder CRUD drawer
```

### Drag-and-Drop Rules

- Controlled per item via FullCalendar's `eventAllow` callback reading `extendedProps.permissions.canReschedule`.
- Only `admin` and `project_admin` can drag events or task dates; `member` cannot reschedule items.
- Failed reschedule requests automatically call `info.revert()` and display a toast error.
- For all-day multi-day items, FullCalendar's exclusive `end` date is converted back to an inclusive `dueDate`/`endDate` before sending to the API.
