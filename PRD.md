# Product Requirements Document (PRD)

## Projectub Backend

### 1. Product Overview

**Product Name:** Projectub Backend  
**Version:** 1.0.0  
**Product Type:** Backend API for Project Management System

Projectub Backend is a RESTful API service designed to support collaborative project management. The system enables teams to organize projects, manage tasks with subtasks, maintain project notes, and handle user authentication with role-based access control.

### 2. Target Users

- **Project Administrators:** Create and manage projects, assign roles, oversee all project activities
- **Project Admins:** Manage tasks and project content within assigned projects
- **Team Members:** View projects, update task completion status, access project information

### 3. Core Features

#### 3.1 User Authentication & Authorization

- **User Registration:** Account creation with email verification
- **User Login:** Secure authentication with JWT tokens
- **Password Management:** Change password, forgot/reset password functionality
- **Email Verification:** Account verification via email tokens
- **Token Management:** Access token refresh mechanism
- **Role-Based Access Control:** Three-tier permission system (Admin, Project Admin, Member)

#### 3.2 Project Management

- **Project Creation:** Create new projects with name and description
- **Project Listing:** View all projects user has access to with member count
- **Project Details:** Access individual project information
- **Project Updates:** Modify project information (Admin only)
- **Project Deletion:** Remove projects (Admin only)

#### 3.3 Team Member Management

- **Member Addition:** Invite users to projects via email
- **Member Listing:** View all project team members
- **Role Management:** Update member roles within projects (Admin only)
- **Member Removal:** Remove team members from projects (Admin only)

#### 3.4 Task Management

- **Task Creation:** Create tasks with title, description, and assignee
- **Task Listing:** View all tasks within a project
- **Task Details:** Access individual task information
- **Task Updates:** Modify task information and status
- **Task Deletion:** Remove tasks from projects
- **File Attachments:** Support for multiple file attachments on tasks
- **Task Assignment:** Assign tasks to specific team members
- **Status Tracking:** Three-state status system (Todo, In Progress, Done)

#### 3.5 Subtask Management

- **Subtask Creation:** Add subtasks to existing tasks
- **Subtask Updates:** Modify subtask details and completion status
- **Subtask Deletion:** Remove subtasks (Admin/Project Admin only)
- **Member Completion:** Allow members to mark subtasks as complete

#### 3.6 Project Notes

- **Note Creation:** Add notes to projects (Admin only)
- **Note Listing:** View all project notes
- **Note Details:** Access individual note content
- **Note Updates:** Modify existing notes (Admin only)
- **Note Deletion:** Remove notes (Admin only)

#### 3.7 System Health

- **Health Check:** API endpoint for system status monitoring

### 4. Technical Specifications

#### 4.1 API Endpoints Structure

**Authentication Routes** (`/api/v1/auth/`)

- `POST /register` - User registration
- `POST /login` - User authentication
- `POST /logout` - User logout (secured)
- `GET /current-user` - Get current user info (secured)
- `POST /change-password` - Change user password (secured)
- `POST /refresh-token` - Refresh access token
- `GET /verify-email/:verificationToken` - Email verification
- `POST /forgot-password` - Request password reset
- `POST /reset-password/:resetToken` - Reset forgotten password
- `POST /resend-email-verification` - Resend verification email (secured)

**Project Routes** (`/api/v1/projects/`)

- `GET /` - List user projects (secured)
- `POST /` - Create project (secured)
- `GET /:projectId` - Get project details (secured, role-based)
- `PUT /:projectId` - Update project (secured, Admin only)
- `DELETE /:projectId` - Delete project (secured, Admin only)
- `GET /:projectId/members` - List project members (secured)
- `POST /:projectId/members` - Add project member (secured, Admin only)
- `PUT /:projectId/members/:userId` - Update member role (secured, Admin only)
- `DELETE /:projectId/members/:userId` - Remove member (secured, Admin only)

**Task Routes** (`/api/v1/tasks/`)

- `GET /:projectId` - List project tasks (secured, role-based)
- `POST /:projectId` - Create task (secured, Admin/Project Admin)
- `GET /:projectId/t/:taskId` - Get task details (secured, role-based)
- `PUT /:projectId/t/:taskId` - Update task (secured, Admin/Project Admin)
- `DELETE /:projectId/t/:taskId` - Delete task (secured, Admin/Project Admin)
- `POST /:projectId/t/:taskId/subtasks` - Create subtask (secured, Admin/Project Admin)
- `PUT /:projectId/st/:subTaskId` - Update subtask (secured, role-based)
- `DELETE /:projectId/st/:subTaskId` - Delete subtask (secured, Admin/Project Admin)

**Note Routes** (`/api/v1/notes/`)

- `GET /:projectId` - List project notes (secured, role-based)
- `POST /:projectId` - Create note (secured, Admin only)
- `GET /:projectId/n/:noteId` - Get note details (secured, role-based)
- `PUT /:projectId/n/:noteId` - Update note (secured, Admin only)
- `DELETE /:projectId/n/:noteId` - Delete note (secured, Admin only)

**Health Check** (`/api/v1/healthcheck/`)

- `GET /` - System health status

#### 4.2 Permission Matrix

| Feature                    | Admin | Project Admin | Member |
| -------------------------- | ----- | ------------- | ------ |
| Create Project             | ✓     | ✗             | ✗      |
| Update/Delete Project      | ✓     | ✗             | ✗      |
| Manage Project Members     | ✓     | ✗             | ✗      |
| Create/Update/Delete Tasks | ✓     | ✓             | ✗      |
| View Tasks                 | ✓     | ✓             | ✓      |
| Update Subtask Status      | ✓     | ✓             | ✓      |
| Create/Delete Subtasks     | ✓     | ✓             | ✗      |
| Create/Update/Delete Notes | ✓     | ✗             | ✗      |
| View Notes                 | ✓     | ✓             | ✓      |

#### 4.3 Data Models

**User Roles:**

- `admin` - Full system access
- `project_admin` - Project-level administrative access
- `member` - Basic project member access

**Task Status:**

- `todo` - Task not started
- `in_progress` - Task currently being worked on
- `done` - Task completed

### 5. Security Features

- JWT-based authentication with refresh tokens
- Role-based authorization middleware
- Input validation on all endpoints
- Email verification for account security
- Secure password reset functionality
- File upload security with Multer middleware
- CORS configuration for cross-origin requests

### 6. File Management

- Support for multiple file attachments on tasks
- Files stored in public/images directory
- File metadata tracking (URL, MIME type, size)
- Secure file upload handling

### 7. Success Criteria

- Secure user authentication and authorization system
- Complete project lifecycle management
- Hierarchical task and subtask organization
- Role-based access control implementation
- File attachment capability for enhanced collaboration
- Email notification system for user verification and password reset
- Comprehensive API documentation through endpoint structure

### 8. Data Model Relationships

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

	USER {
		ObjectId _id PK
		string username UK
		string email UK
		string fullName
		boolean isEmailVerified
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
```

### 9. Calendar Requirements

#### 9.1 Calendar Functionality

Calendar functionality is divided into five categories:

- **Calendar Views:** Month, week, day, and agenda views.
- **Task Scheduling:** Start dates, due dates, deadlines, and task status.
- **Project Events:** Meetings, milestones, presentations, and important dates.
- **Team Scheduling:** Assigned tasks and upcoming team deadlines.
- **Reminders:** Upcoming deadlines and overdue task notifications.

#### 9.2 Calendar Permission Matrix

Calendar permissions align with the existing project permissions.

| Calendar Action             | Admin | Project Admin | Member |
| --------------------------- | ----- | ------------- | ------ |
| View project calendar       | ✓     | ✓             | ✓      |
| View task deadlines         | ✓     | ✓             | ✓      |
| View assigned tasks         | ✓     | ✓             | ✓      |
| View project events         | ✓     | ✓             | ✓      |
| Create project events       | ✓     | ✓             | ✗      |
| Update project events       | ✓     | ✓             | ✗      |
| Delete project events       | ✓     | ✓             | ✗      |
| Create task deadlines       | ✓     | ✓             | ✗      |
| Update task deadlines       | ✓     | ✓             | ✗      |
| Delete task deadlines       | ✓     | ✓             | ✗      |
| Change task status          | ✓     | ✓             | ✗      |
| Mark subtasks complete      | ✓     | ✓             | ✓      |
| Filter calendar by member   | ✓     | ✓             | ✓      |
| Filter by task status       | ✓     | ✓             | ✓      |
| View overdue tasks          | ✓     | ✓             | ✓      |
| Manage calendar reminders   | ✓     | ✓             | ✓      |

**Important Decisions:**

1. Admin has access to all project calendars.
2. Project Admin can manage the calendar only for projects they administer.
3. Members can view the project calendar but cannot create or modify project events.
4. Members can mark their permitted subtasks as complete, and the calendar should reflect relevant completion changes.
5. Members should only see projects they belong to.

Members should also be allowed to filter the calendar by their own assigned tasks, making it easier to understand their workload.

#### 9.3 Calendar Event Types

Supported event types on the calendar:

| Event Type    | Description                   | Example              |
| ------------- | ----------------------------- | -------------------- |
| Task          | Scheduled project task        | Design homepage      |
| Deadline      | Task due date                 | Submit documentation |
| Milestone     | Important project achievement | MVP completion       |
| Meeting       | Team meeting                  | Weekly standup       |
| Project Event | Important project activity    | Product launch       |

Event types can be distinguished visually with colors.

**Example Calendar Legend:**

- **Tasks:** blue-500
- **Deadlines:** red-500
- **Milestones:** green-500
- **Meetings:** purple-500
- **Project Events:** orange-500

#### 9.4 Calendar Actions and Workflows

**A. Clicking an empty calendar date**

- Admin: Create task or project event.
- Project Admin: Create task or project event.
- Member: View that date's schedule.

**B. Clicking an existing task**

Everyone can view:

- Task title and description.
- Assigned member.
- Start date and due date.
- Task status.
- Subtask completion progress.

Only Admin and Project Admin can:

- Edit task details.
- Change task dates.
- Reassign the task.
- Delete the task.

**C. Dragging and dropping events**

- Admin: Can reschedule tasks and project events.
- Project Admin: Can reschedule tasks and project events.
- Member: Cannot drag or reschedule events.

**D. Upcoming deadlines**

Show a separate upcoming-deadlines section containing:

- Tasks due today.
- Tasks due tomorrow.
- Tasks due this week.
- Overdue tasks.
- Completed tasks.

**E. Calendar filters**

Allow users to filter by:

- All events.
- My assigned tasks.
- Team members.
- Task status.
- Event type.
- Date range.

These filters should be available to all three roles, with the results restricted to projects they are authorized to access.

