import api from "../api/axios.js";
import { getCached, invalidateCache, peekCache } from "../utils/requestCache.js";

const notesKey = (projectId) => `notes:${projectId}`;

export const getNotes = (projectId, { force = false } = {}) =>
  getCached(
    notesKey(projectId),
    async () => {
      const res = await api.get(`/notes/${projectId}`);
      return res.data;
    },
    { ttlMs: 30_000, force },
  );

export const getCachedNotes = (projectId) => {
  const cached = peekCache(notesKey(projectId));
  return Array.isArray(cached?.data) ? cached.data : null;
};

export const getNoteById = async (projectId, noteId) => {
  const res = await api.get(`/notes/${projectId}/n/${noteId}`);
  return res.data;
};

export const createNote = async (projectId, noteData) => {
  const res = await api.post(`/notes/${projectId}`, noteData);
  invalidateCache(notesKey(projectId));
  return res.data;
};

export const updateNote = async (projectId, noteId, noteData) => {
  const res = await api.put(`/notes/${projectId}/n/${noteId}`, noteData);
  invalidateCache(notesKey(projectId));
  return res.data;
};

export const deleteNote = async (projectId, noteId) => {
  const res = await api.delete(`/notes/${projectId}/n/${noteId}`);
  invalidateCache(notesKey(projectId));
  return res.data;
};
