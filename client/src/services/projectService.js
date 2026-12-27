import api from "../api/axios.js";
import { getCached, invalidateCache, peekCache } from "../utils/requestCache.js";

const PROJECTS_LIST_KEY = "projects:list";
const projectDetailKey = (projectId) => `projects:detail:${projectId}`;
const projectMembersKey = (projectId) => `projects:members:${projectId}`;

export const getProjects = ({ force = false } = {}) =>
  getCached(
    PROJECTS_LIST_KEY,
    async () => {
      const res = await api.get("/projects");
      return res.data;
    },
    { ttlMs: 30_000, force },
  );

export const getProjectById = (projectId, { force = false } = {}) =>
  getCached(
    projectDetailKey(projectId),
    async () => {
      const res = await api.get(`/projects/${projectId}`);
      return res.data;
    },
    { ttlMs: 30_000, force },
  );

export const getCachedProjectSummary = (projectId) => {
  const detail = peekCache(projectDetailKey(projectId));
  const detailProject = detail?.data?.project || detail?.data;

  const list = peekCache(PROJECTS_LIST_KEY);
  const entry = Array.isArray(list?.data)
    ? list.data.find((item) => item?.project?._id === projectId)
    : undefined;

  const project = detailProject || entry?.project || null;
  const role = entry?.role || null;
  return { project, role };
};

export const getCachedProjectMembers = (projectId) => {
  const cached = peekCache(projectMembersKey(projectId));
  return Array.isArray(cached?.data) ? cached.data : null;
};

export const createProject = async (projectData) => {
  const res = await api.post("/projects", projectData);
  invalidateCache(PROJECTS_LIST_KEY);
  return res.data;
};

export const updateProject = async (projectId, projectData) => {
  const res = await api.put(`/projects/${projectId}`, projectData);
  invalidateCache(PROJECTS_LIST_KEY);
  invalidateCache(projectDetailKey(projectId));
  return res.data;
};

export const deleteProject = async (projectId) => {
  const res = await api.delete(`/projects/${projectId}`);
  invalidateCache(PROJECTS_LIST_KEY);
  invalidateCache(projectDetailKey(projectId));
  invalidateCache(projectMembersKey(projectId));
  invalidateCache(`tasks:${projectId}`);
  invalidateCache(`notes:${projectId}`);
  return res.data;
};

export const getProjectMembers = (projectId, { force = false } = {}) =>
  getCached(
    projectMembersKey(projectId),
    async () => {
      const res = await api.get(`/projects/${projectId}/members`);
      return res.data;
    },
    { ttlMs: 30_000, force },
  );

export const addMemberToProject = async (projectId, memberData) => {
  const res = await api.post(`/projects/${projectId}/members`, memberData);
  invalidateCache(projectMembersKey(projectId));
  invalidateCache(PROJECTS_LIST_KEY);
  return res.data;
};

export const updateMemberRole = async (projectId, userId, roleData) => {
  const res = await api.put(`/projects/${projectId}/members/${userId}`, roleData);
  invalidateCache(projectMembersKey(projectId));
  return res.data;
};

export const deleteMember = async (projectId, userId) => {
  const res = await api.delete(`/projects/${projectId}/members/${userId}`);
  invalidateCache(projectMembersKey(projectId));
  invalidateCache(PROJECTS_LIST_KEY);
  return res.data;
};
