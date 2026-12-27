export const ROLE_OPTIONS = [
  { value: "member", label: "Member" },
  { value: "project_admin", label: "Project Admin" },
  { value: "admin", label: "Admin" },
];

export const getAvatarUrl = (user) =>
  user?.avatar?.url || (typeof user?.avatar === "string" ? user.avatar : "");

export const getUserName = (user, fallback = "Unknown user") =>
  user?.fullName || user?.username || fallback;

export const getUserInitials = (user, fallback = "U") => {
  const name = (user?.fullName || user?.username || "").trim();
  if (!name) return fallback;

  const parts = name.split(/\s+/);
  if (parts.length > 1) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export const formatRoleLabel = (role) =>
  role?.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase()) ||
  "Member";
