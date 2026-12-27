import { useCallback, useEffect, useState } from "react";
import {
  AlertCircleIcon,
  MultipleCrossCancelIcon,
  PlusIcon,
} from "../icons";
import {
  getCachedProjectMembers,
  getProjectMembers,
  addMemberToProject,
  updateMemberRole,
  deleteMember,
} from "../../services/projectService";
import { MembersTabSkeleton } from "../Skeletons";
import ConfirmDialog from "../ConfirmDialog";
import Dropdown from "../Dropdown";
import { ActionBtn, Input } from "./shared";
import { ROLE_CONFIG } from "./sharedData";
import { ROLE_OPTIONS, getUserInitials } from "../../utils/user";
import toast from "../../utils/toast.js";

const MembersTab = ({
  projectId,
  userRole,
  currentUserId,
  projectCreatedBy,
  initialMembers,
  onMembersChange,
}) => {
  const seededMembers =
    Array.isArray(initialMembers) && initialMembers.length > 0
      ? initialMembers
      : getCachedProjectMembers(projectId);

  const [members, setMembers] = useState(() => seededMembers || []);
  const [loading, setLoading] = useState(() => seededMembers === null);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState("member");
  const [adding, setAdding] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);

  const isAdmin = userRole === "admin";
  const canAddMembers = isAdmin || userRole === "project_admin";

  const loadMembers = useCallback(async (force = false) => {
    try {
      const res = await getProjectMembers(projectId, { force });
      const list = Array.isArray(res?.data) ? res.data : [];
      setMembers(list);
      onMembersChange?.(list);
    } catch {
      setError("Unable to load members");
    } finally {
      setLoading(false);
    }
  }, [onMembersChange, projectId]);

  useEffect(() => {
    let active = true;
    getProjectMembers(projectId)
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response?.data) ? response.data : [];
        setMembers(list);
        onMembersChange?.(list);
      })
      .catch(() => {
        if (active) setError("Unable to load members");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onMembersChange, projectId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!addEmail.trim()) return;
    setAdding(true);
    try {
      await addMemberToProject(projectId, {
        email: addEmail.trim().toLowerCase(),
        role: addRole,
      });
      setAddEmail("");
      setAddRole("member");
      setShowAdd(false);
      await loadMembers(true);
      toast.success("Invitation sent");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to invite member");
    } finally {
      setAdding(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateMemberRole(projectId, userId, { newRole });
      setMembers((prev) => {
        const next = prev.map((m) =>
          m.user._id === userId ? { ...m, role: newRole } : m,
        );
        onMembersChange?.(next);
        return next;
      });
      toast.success("Member role updated");
    } catch {
      toast.error("Failed to update member role");
    }
  };

  const handleConfirmRemove = async () => {
    if (!memberToRemove) return;
    if (memberToRemove._id === currentUserId || memberToRemove._id === projectCreatedBy) {
      setMemberToRemove(null);
      return;
    }
    setRemoving(true);
    try {
      await deleteMember(projectId, memberToRemove._id);
      setMembers((prev) => {
        const next = prev.filter((m) => m.user._id !== memberToRemove._id);
        onMembersChange?.(next);
        return next;
      });
      setMemberToRemove(null);
      toast.success("Member removed");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove member");
    } finally {
      setRemoving(false);
    }
  };

  if (loading) return <MembersTabSkeleton />;

  return (
    <div>
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-[#fecaca] bg-[#fff5f5] px-3 py-2 text-xs text-[#c50000]">
          <AlertCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </div>
      )}

      {canAddMembers && (
        <div className="mb-4">
          {!showAdd ? (
            <ActionBtn onClick={() => setShowAdd(true)}>
              <PlusIcon className="h-3.5 w-3.5" aria-hidden />
              Add Member
            </ActionBtn>
          ) : (
            <form
              onSubmit={handleAdd}
              className="rounded-lg border border-[#ebebeb] bg-white p-4 space-y-3"
            >
              <p className="text-sm font-semibold text-[#171717]">Add Member</p>
              <Input
                id="add-member-email"
                label="Email address"
                type="email"
                placeholder="jane@company.com"
                value={addEmail}
                onChange={(e) => setAddEmail(e.target.value)}
                required
              />
              {isAdmin && (
                <div>
                  <label
                    htmlFor="add-member-role"
                    className="block text-sm font-medium text-[#171717] mb-1.5"
                  >
                    Role
                  </label>
                  <Dropdown
                    id="add-member-role"
                    value={addRole}
                    onChange={setAddRole}
                    options={ROLE_OPTIONS}
                    ariaLabel="Role"
                    buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] hover:border-[#d9d9d9]"
                  />
                </div>
              )}
              {!isAdmin && (
                <p className="text-xs text-[#8f8f8f]">
                  New members are added with the Member role.
                </p>
              )}
              <div className="flex gap-2 pt-1">
                <ActionBtn type="submit" loading={adding}>
                  Add
                </ActionBtn>
                <ActionBtn
                  variant="secondary"
                  onClick={() => setShowAdd(false)}
                >
                  Cancel
                </ActionBtn>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="space-y-3">
        {members.length === 0 ? (
          <div className="rounded-xl border border-[#ebebeb] bg-white px-4 py-8 text-center text-sm text-[#8f8f8f]">
            No members found.
          </div>
        ) : (
          members.map((m) => {
            const roleCfg = ROLE_CONFIG[m.role] || ROLE_CONFIG.member;
            const user = m.user;
            const isCurrentUser = user._id === currentUserId;
            const isCreator =
              Boolean(projectCreatedBy) && user._id === projectCreatedBy;
            const isProtected = isCurrentUser || isCreator;
            const protectionTitle = isCurrentUser
              ? "You cannot remove yourself from the project"
              : "The project creator cannot be removed from the project";
            const roleProtectionTitle = isCurrentUser
              ? "You cannot change your own project role"
              : "The project creator's role cannot be changed";
            return (
              <div
                key={m._id}
                className="flex items-center gap-3 rounded-2xl border border-[#ebebeb] bg-white px-4 py-3"
              >
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#171717] text-xs font-semibold text-white">
                  {getUserInitials(user)}
                  {user.avatar?.url && (
                    <img
                      src={user.avatar.url}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#171717] truncate">
                    {user.fullName || user.username}
                  </p>
                  <p className="text-xs text-[#8f8f8f] truncate">
                    {user.email}
                  </p>
                </div>

                {isAdmin ? (
                  <div title={isProtected ? roleProtectionTitle : undefined}>
                    <Dropdown
                      value={m.role}
                      onChange={(newRole) => handleRoleChange(user._id, newRole)}
                      options={ROLE_OPTIONS}
                      disabled={isProtected}
                      align="right"
                      ariaLabel={`Role for ${user.fullName || user.username}`}
                      buttonClassName="h-8 rounded-lg border border-[#ebebeb] bg-white px-2.5 text-xs font-medium text-[#4d4d4d] hover:border-[#d9d9d9] disabled:opacity-70"
                      menuClassName="min-w-[150px]"
                    />
                  </div>
                ) : (
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${roleCfg.badge}`}
                  >
                    {roleCfg.label}
                  </span>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    disabled={isProtected}
                    onClick={() => setMemberToRemove(user)}
                    aria-label={`Remove ${user.fullName || user.username}`}
                    title={isProtected ? protectionTitle : undefined}
                    className="rounded-sm p-1 text-[#a1a1a1] transition-colors hover:text-[#ee0000] disabled:cursor-not-allowed disabled:text-[#d4d4d4] disabled:hover:text-[#d4d4d4]"
                  >
                    <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(memberToRemove)}
        title="Remove member"
        message={`Are you sure you want to remove ${memberToRemove?.fullName || memberToRemove?.username || "this member"} from this project?`}
        confirmLabel="Remove"
        loadingLabel="Removing..."
        loading={removing}
        onConfirm={handleConfirmRemove}
        onCancel={() => setMemberToRemove(null)}
      />
    </div>
  );
};

export default MembersTab;
