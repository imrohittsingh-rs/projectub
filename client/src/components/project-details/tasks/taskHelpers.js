import { STATUS_CONFIG } from "../sharedData";

export const MAX_ATTACHMENT_SIZE = 1_000_000;

export const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(
  ([value, { label, dot }]) => ({
    value,
    label,
    dotClass: dot,
  }),
);

export const formatFileSize = (bytes) => {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
};

export const getAttachmentLabel = (attachment, index) => {
  const url = attachment?.url || "";
  const match = url.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  const ext = match ? match[1].toUpperCase() : "";
  return ext ? `Attachment ${index + 1} (${ext})` : `Attachment ${index + 1}`;
};

export const buildTaskPayload = ({ title, description, assignedTo }, files) => {
  if (files.length === 0) {
    return {
      title,
      description,
      assignedTo: assignedTo || undefined,
    };
  }

  const formData = new FormData();
  formData.append("title", title);
  if (description) formData.append("description", description);
  if (assignedTo) formData.append("assignedTo", assignedTo);
  for (const file of files) {
    formData.append("attachments", file);
  }
  return formData;
};

export const getTaskStats = (tasks) => ({
  total: tasks.length,
  done: tasks.filter((t) => t.status === "done").length,
  inProgress: tasks.filter((t) => t.status === "in_progress").length,
  todo: tasks.filter((t) => t.status === "todo").length,
});

export const formatTaskDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
