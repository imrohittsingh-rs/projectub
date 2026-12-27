export const UserRoleEnum = {
  ADMIN: "admin",
  PROJECT_ADMIN: "project_admin",
  MEMBER: "member",
};

export const AvailableUserRole = Object.values(UserRoleEnum);

export const TaskStatus = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
};

export const AvailableTaskStatus = Object.values(TaskStatus);

export const ProjectEventTypeEnum = {
  MILESTONE: "milestone",
  MEETING: "meeting",
  PROJECT_EVENT: "project_event",
};

export const AvailableProjectEventTypes = Object.values(ProjectEventTypeEnum);

export const CalendarEventTypeEnum = {
  TASK: "task",
  DEADLINE: "deadline",
  ...ProjectEventTypeEnum,
};

export const AvailableCalendarEventTypes = Object.values(
  CalendarEventTypeEnum,
);

export const CalendarViewEnum = {
  MONTH: "month",
  WEEK: "week",
  DAY: "day",
  AGENDA: "agenda",
};

export const AvailableCalendarViews = Object.values(CalendarViewEnum);

export const CalendarReminderTargetEnum = {
  TASK: "task",
  EVENT: "event",
};

export const AvailableCalendarReminderTargets = Object.values(
  CalendarReminderTargetEnum,
);
