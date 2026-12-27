import api from "../api/axios.js";
import { invalidateCache } from "../utils/requestCache.js";

const tzOffset = () => new Date().getTimezoneOffset();

const buildQuery = (params = {}) => {
  const clean = { tzOffset: tzOffset() };
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "" && value !== "all") {
      clean[key] = value;
    }
  }
  return clean;
};

export const getCalendarFeed = async (params = {}) => {
  const res = await api.get("/calendar", { params: buildQuery(params) });
  return res.data;
};

export const getProjectCalendarFeed = async (projectId, params = {}) => {
  const res = await api.get(`/calendar/projects/${projectId}`, {
    params: buildQuery(params),
  });
  return res.data;
};

export const getUpcomingDeadlines = async (params = {}) => {
  const res = await api.get("/calendar/upcoming-deadlines", {
    params: buildQuery(params),
  });
  return res.data;
};

export const getProjectUpcomingDeadlines = async (projectId, params = {}) => {
  const res = await api.get(`/calendar/projects/${projectId}/upcoming-deadlines`, {
    params: buildQuery(params),
  });
  return res.data;
};

export const getProjectEvents = async (projectId, params = {}) => {
  const res = await api.get(`/calendar/projects/${projectId}/events`, {
    params: buildQuery(params),
  });
  return res.data;
};

export const createProjectEvent = async (projectId, payload) => {
  const res = await api.post(`/calendar/projects/${projectId}/events`, payload);
  return res.data;
};

export const updateProjectEvent = async (projectId, eventId, payload) => {
  const res = await api.put(
    `/calendar/projects/${projectId}/events/${eventId}`,
    payload,
  );
  return res.data;
};

export const rescheduleProjectEvent = async (projectId, eventId, payload) => {
  const res = await api.patch(
    `/calendar/projects/${projectId}/events/${eventId}/reschedule`,
    payload,
  );
  return res.data;
};

export const deleteProjectEvent = async (projectId, eventId) => {
  const res = await api.delete(
    `/calendar/projects/${projectId}/events/${eventId}`,
  );
  return res.data;
};

export const getCalendarTaskDetail = async (projectId, taskId) => {
  const res = await api.get(`/calendar/projects/${projectId}/tasks/${taskId}`, {
    params: { tzOffset: tzOffset() },
  });
  return res.data;
};

export const updateTaskSchedule = async (projectId, taskId, payload) => {
  const res = await api.patch(
    `/calendar/projects/${projectId}/tasks/${taskId}/schedule`,
    payload,
  );
  invalidateCache(`tasks:${projectId}`);
  return res.data;
};

export const deleteTaskDeadline = async (projectId, taskId) => {
  const res = await api.delete(
    `/calendar/projects/${projectId}/tasks/${taskId}/deadline`,
  );
  invalidateCache(`tasks:${projectId}`);
  return res.data;
};

export const getCalendarReminders = async (params = {}) => {
  const res = await api.get("/calendar/reminders", {
    params: buildQuery(params),
  });
  return res.data;
};

export const createCalendarReminder = async (payload) => {
  const res = await api.post("/calendar/reminders", payload);
  return res.data;
};

export const updateCalendarReminder = async (reminderId, payload) => {
  const res = await api.patch(`/calendar/reminders/${reminderId}`, payload);
  return res.data;
};

export const deleteCalendarReminder = async (reminderId) => {
  const res = await api.delete(`/calendar/reminders/${reminderId}`);
  return res.data;
};
