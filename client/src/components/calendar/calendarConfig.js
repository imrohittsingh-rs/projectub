export const EVENT_TYPE_META = {
  task: {
    key: "task",
    label: "Tasks",
    singular: "Task",
    dotClass: "bg-[#0070f3]",
    accentBorder: "border-l-[#0070f3]",
    bgClass: "bg-[#f0f7ff] hover:bg-[#e3f0ff]",
    textClass: "text-[#0b4da2]",
    badgeClass: "border-[#cce2ff] bg-[#f0f7ff] text-[#0761d1]",
  },
  deadline: {
    key: "deadline",
    label: "Deadlines",
    singular: "Deadline",
    dotClass: "bg-[#ee0000]",
    accentBorder: "border-l-[#ee0000]",
    bgClass: "bg-[#fef2f2] hover:bg-[#fde6e6]",
    textClass: "text-[#a40000]",
    badgeClass: "border-[#f9cccc] bg-[#fef2f2] text-[#c50000]",
  },
  milestone: {
    key: "milestone",
    label: "Milestones",
    singular: "Milestone",
    dotClass: "bg-[#059669]",
    accentBorder: "border-l-[#059669]",
    bgClass: "bg-[#ecfdf5] hover:bg-[#dcfce7]",
    textClass: "text-[#065f46]",
    badgeClass: "border-[#bcefd5] bg-[#ecfdf5] text-[#065f46]",
  },
  meeting: {
    key: "meeting",
    label: "Meetings",
    singular: "Meeting",
    dotClass: "bg-[#7928ca]",
    accentBorder: "border-l-[#7928ca]",
    bgClass: "bg-[#f7f2fc] hover:bg-[#efe6f9]",
    textClass: "text-[#5b1d99]",
    badgeClass: "border-[#e2d1f4] bg-[#f7f2fc] text-[#5b1d99]",
  },
  project_event: {
    key: "project_event",
    label: "Project Events",
    singular: "Project Event",
    dotClass: "bg-[#d97706]",
    accentBorder: "border-l-[#d97706]",
    bgClass: "bg-[#fffbeb] hover:bg-[#fef3c7]",
    textClass: "text-[#92400e]",
    badgeClass: "border-[#f6df9d] bg-[#fffbeb] text-[#92400e]",
  },
};

export const EVENT_TYPE_LIST = [
  EVENT_TYPE_META.task,
  EVENT_TYPE_META.deadline,
  EVENT_TYPE_META.milestone,
  EVENT_TYPE_META.meeting,
  EVENT_TYPE_META.project_event,
];

export const PROJECT_EVENT_TYPE_OPTIONS = [
  { value: "meeting", label: "Meeting", dotClass: "bg-[#7928ca]" },
  { value: "milestone", label: "Milestone", dotClass: "bg-[#059669]" },
  { value: "project_event", label: "Project Event", dotClass: "bg-[#d97706]" },
];

export const TASK_STATUS_OPTIONS = [
  { value: "todo", label: "Todo", dotClass: "bg-[#737373]" },
  { value: "in_progress", label: "In Progress", dotClass: "bg-[#d97706]" },
  { value: "done", label: "Done", dotClass: "bg-[#059669]" },
];

export const VIEW_OPTIONS = [
  { key: "month", fcView: "dayGridMonth", label: "Month" },
  { key: "week", fcView: "timeGridWeek", label: "Week" },
  { key: "day", fcView: "timeGridDay", label: "Day" },
  { key: "agenda", fcView: "listMonth", label: "Agenda" },
];

export const FC_VIEW_TO_API_VIEW = {
  dayGridMonth: "month",
  timeGridWeek: "week",
  timeGridDay: "day",
  listMonth: "agenda",
};

export const API_VIEW_TO_FC_VIEW = {
  month: "dayGridMonth",
  week: "timeGridWeek",
  day: "timeGridDay",
  agenda: "listMonth",
};

export const toLocalDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const toLocalDateTimeInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d}T${hh}:${mm}`;
};

const addOneDayIsoDate = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
};

export const subtractOneDayDate = (dateObj) => {
  const copy = new Date(dateObj.getTime());
  copy.setDate(copy.getDate() - 1);
  return copy;
};

export const formatShortTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(" ", "")
    .toLowerCase();
};

export const formatReadableDate = (value, includeTime = false) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  const datePart = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (!includeTime) return datePart;
  return `${datePart} at ${formatShortTime(date)}`;
};

export const formatRangeSubtitle = (start, end, viewKey) => {
  if (!start || !end) return "";
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return "";
  }
  const opts = { month: "long", day: "numeric", year: "numeric" };
  if (viewKey === "day") {
    return startDate.toLocaleDateString("en-US", {
      weekday: "long",
      ...opts,
    });
  }
  return `${startDate.toLocaleDateString("en-US", opts)} - ${endDate.toLocaleDateString("en-US", opts)}`;
};

export const mapCalendarItemToFcEvent = (item) => {
  const isAllDay = Boolean(item.allDay);
  let start = item.startDate;
  let end = item.endDate || undefined;

  if (isAllDay && item.startDate) {
    const startDay = toLocalDateInput(item.startDate);
    start = startDay;
    if (item.endDate) {
      const endDay = toLocalDateInput(item.endDate);
      if (endDay && endDay > startDay) {
        // FullCalendar expects exclusive end date for all-day multi-day events
        end = addOneDayIsoDate(endDay);
      } else {
        end = undefined;
      }
    }
  }

  return {
    id: item.id,
    title: item.title,
    start,
    end,
    allDay: isAllDay,
    startEditable: Boolean(item.permissions?.canReschedule),
    durationEditable: false,
    extendedProps: {
      ...item,
    },
  };
};

export const isManagerRole = (role) =>
  role === "admin" || role === "project_admin";

export const getApiErrorMessage = (error, fallback = "Something went wrong.") =>
  error?.response?.data?.message || error?.message || fallback;

export const getStatusBadge = (status) => {
  switch (status) {
    case "done":
      return {
        label: "Done",
        className: "border-[#bcefd5] bg-[#ecfdf5] text-[#065f46]",
      };
    case "in_progress":
      return {
        label: "In Progress",
        className: "border-[#f6df9d] bg-[#fffbeb] text-[#92400e]",
      };
    default:
      return {
        label: "Todo",
        className: "border-[#ebebeb] bg-[#fafafa] text-[#4d4d4d]",
      };
  }
};
