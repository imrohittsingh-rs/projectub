import api from "../api/axios.js";
import { getCached, invalidateCache, peekCache } from "../utils/requestCache.js";

const tasksKey = (projectId) => `tasks:${projectId}`;

export const getTasks = (projectId, { force = false } = {}) =>
  getCached(
    tasksKey(projectId),
    async () => {
      const res = await api.get(`/tasks/${projectId}`);
      return res.data;
    },
    { ttlMs: 20_000, force },
  );

export const getCachedTasks = (projectId) => {
  const cached = peekCache(tasksKey(projectId));
  return Array.isArray(cached?.data) ? cached.data : null;
};

export const createTask = async (projectId, taskData) => {
  const res = await api.post(`/tasks/${projectId}`, taskData);
  invalidateCache(tasksKey(projectId));
  return res.data;
};

export const getTaskById = async (projectId, taskId) => {
  const res = await api.get(`/tasks/${projectId}/t/${taskId}`);
  return res.data;
};

export const updateTask = async (projectId, taskId, taskData) => {
  const res = await api.put(`/tasks/${projectId}/t/${taskId}`, taskData);
  invalidateCache(tasksKey(projectId));
  return res.data;
};

export const deleteTask = async (projectId, taskId) => {
  const res = await api.delete(`/tasks/${projectId}/t/${taskId}`);
  invalidateCache(tasksKey(projectId));
  return res.data;
};

export const createSubTask = async (projectId, taskId, subTaskData) => {
  const res = await api.post(`/tasks/${projectId}/t/${taskId}/subtasks`, subTaskData);
  return res.data;
};

export const updateSubTask = async (projectId, subTaskId, subTaskData) => {
  const res = await api.put(`/tasks/${projectId}/st/${subTaskId}`, subTaskData);
  return res.data;
};

export const deleteSubTask = async (projectId, subTaskId) => {
  const res = await api.delete(`/tasks/${projectId}/st/${subTaskId}`);
  return res.data;
};
