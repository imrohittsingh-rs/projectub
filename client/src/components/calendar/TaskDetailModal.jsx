import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "motion/react";
import Dropdown from "../Dropdown";
import {
  CheckTickSquareIcon,
  CheckTickSquareSolidIcon,
  ClockIcon,
  DeleteDustbin01Icon,
  FolderIcon,
  MultipleCrossCancelIcon,
  NotificationBellOnIcon,
  PencilEditIcon,
  RefreshIcon,
  UserIcon,
} from "../icons";
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from "../../utils/motion";
import { getUserName } from "../../utils/user";
import {
  TASK_STATUS_OPTIONS,
  formatReadableDate,
  getStatusBadge,
  toLocalDateInput,
  toLocalDateTimeInput,
} from "./calendarConfig";

const TaskDetailContent = ({
  taskDetail,
  loading,
  members,
  onClose,
  onUpdateTask,
  onDeleteTask,
  onClearDeadline,
  onToggleSubtask,
  onCreateReminder,
}) => {
  const titleId = useId();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => ({
    title: taskDetail?.title || "",
    description: taskDetail?.description || "",
    assignedTo: taskDetail?.assignedTo?._id || "",
    status: taskDetail?.status || "todo",
    startDate: toLocalDateInput(taskDetail?.startDate),
    dueDate: toLocalDateInput(taskDetail?.dueDate),
  }));
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [remindAt, setRemindAt] = useState(() => {
    const base = taskDetail?.dueDate ? new Date(taskDetail.dueDate) : new Date();
    const suggested = new Date(
      Math.max(base.getTime() - 24 * 60 * 60 * 1000, Date.now() + 30 * 60 * 1000),
    );
    return toLocalDateTimeInput(suggested);
  });
  const [reminderNote, setReminderNote] = useState("");
  const [savingReminder, setSavingReminder] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const canEdit = Boolean(taskDetail?.permissions?.canEdit);
  const canDelete = Boolean(taskDetail?.permissions?.canDelete);
  const progress = taskDetail?.subtaskProgress || {
    total: 0,
    completed: 0,
    percentage: 0,
  };
  const subtasks = Array.isArray(taskDetail?.subtasks) ? taskDetail.subtasks : [];
  const statusMeta = getStatusBadge(taskDetail?.status);
  const projectId = taskDetail?.project?._id || taskDetail?.project;

  const startEditing = () => {
    setForm({
      title: taskDetail?.title || "",
      description: taskDetail?.description || "",
      assignedTo: taskDetail?.assignedTo?._id || "",
      status: taskDetail?.status || "todo",
      startDate: toLocalDateInput(taskDetail?.startDate),
      dueDate: toLocalDateInput(taskDetail?.dueDate),
    });
    setEditError("");
    setEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    if (form.title.trim().length < 3) {
      setEditError("Task title must be at least 3 characters.");
      return;
    }
    const startDate = form.startDate ? `${form.startDate}T00:00:00.000Z` : null;
    const dueDate = form.dueDate ? `${form.dueDate}T23:59:59.999Z` : null;
    if (startDate && dueDate && new Date(dueDate) < new Date(startDate)) {
      setEditError("Due date must be on or after start date.");
      return;
    }

    setSaving(true);
    try {
      await onUpdateTask(projectId, taskDetail._id, {
        title: form.title.trim(),
        description: form.description.trim(),
        assignedTo: form.assignedTo || null,
        status: form.status,
        startDate,
        dueDate,
      });
      setEditing(false);
    } catch (err) {
      setEditError(
        err?.response?.data?.message || err?.message || "Unable to update task.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveReminder = async (e) => {
    e.preventDefault();
    if (!remindAt) return;
    setSavingReminder(true);
    try {
      await onCreateReminder({
        projectId,
        targetType: "task",
        taskId: taskDetail._id,
        remindAt: new Date(remindAt).toISOString(),
        note: reminderNote.trim(),
      });
      setShowReminderForm(false);
      setReminderNote("");
    } finally {
      setSavingReminder(false);
    }
  };

  return (
    <Motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4 backdrop-blur-[1px]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <Motion.section
        {...MODAL_PANEL_MOTION}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#ebebeb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-[#ebebeb] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-sm border border-[#cce2ff] bg-[#f0f7ff] px-2 py-0.5 text-[11px] font-medium text-[#0761d1]">
                Task
              </span>
              {taskDetail && (
                <span
                  className={`rounded-sm border px-2 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                >
                  {statusMeta.label}
                </span>
              )}
              {taskDetail?.isOverdue && (
                <span className="rounded-sm border border-[#f9cccc] bg-[#fef2f2] px-2 py-0.5 text-[11px] font-medium text-[#c50000]">
                  Overdue
                </span>
              )}
            </div>
            <h2 id={titleId} className="mt-2 text-base font-semibold text-[#171717]">
              {loading ? "Loading task..." : taskDetail?.title || "Task Details"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="cursor-pointer rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
          >
            <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm">
          {loading || !taskDetail ? (
            <div className="flex items-center justify-center py-10 text-sm text-[#8f8f8f]">
              <RefreshIcon className="mr-2 h-4 w-4 animate-spin" aria-hidden />
              Loading task details...
            </div>
          ) : editing ? (
            <form onSubmit={handleSaveEdit} className="space-y-3">
              {editError && (
                <p
                  role="alert"
                  className="rounded-md border border-[#f9cccc] bg-[#fef2f2] px-3 py-2 text-xs text-[#c50000]"
                >
                  {editError}
                </p>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-[#171717]">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full rounded-md border border-[#ebebeb] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#171717]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#ebebeb] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, startDate: e.target.value }))
                    }
                    className="w-full rounded-md border border-[#ebebeb] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dueDate: e.target.value }))
                    }
                    className="w-full rounded-md border border-[#ebebeb] px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]">
                    Assigned Member
                  </label>
                  <Dropdown
                    value={form.assignedTo}
                    onChange={(val) => setForm((p) => ({ ...p, assignedTo: val }))}
                    options={[
                      { value: "", label: "Unassigned" },
                      ...members.map((m) => {
                        const u = m.user || m;
                        return { value: u._id, label: u.fullName || u.username };
                      }),
                    ]}
                    buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#171717]">
                    Status
                  </label>
                  <Dropdown
                    value={form.status}
                    onChange={(val) => setForm((p) => ({ ...p, status: val }))}
                    options={TASK_STATUS_OPTIONS}
                    buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="h-8 cursor-pointer rounded-md border border-[#ebebeb] bg-white px-3 text-xs font-medium text-[#171717] hover:bg-[#fafafa]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[#171717] px-3.5 text-xs font-medium text-white hover:bg-[#2a2a2a] disabled:opacity-50"
                >
                  {saving && <RefreshIcon className="h-3.5 w-3.5 animate-spin" aria-hidden />}
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <>
              {taskDetail.description && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#4d4d4d]">
                  {taskDetail.description}
                </p>
              )}

              <div className="space-y-2.5 rounded-lg border border-[#ebebeb] bg-[#fafafa] p-3.5 text-xs">
                {projectId && (
                  <div className="flex items-center justify-between gap-2 text-[#4d4d4d]">
                    <span className="flex items-center gap-2">
                      <FolderIcon className="h-3.5 w-3.5 text-[#8f8f8f]" aria-hidden />
                      {taskDetail.projectName || taskDetail.project?.name || "Project"}
                    </span>
                    <Link
                      to={`/projects/${projectId}`}
                      className="font-medium text-[#0070f3] hover:underline"
                    >
                      Open project
                    </Link>
                  </div>
                )}
                <div className="flex items-center gap-2 text-[#4d4d4d]">
                  <UserIcon className="h-3.5 w-3.5 text-[#8f8f8f]" aria-hidden />
                  <span>
                    {taskDetail.assignedTo
                      ? `Assigned to ${getUserName(taskDetail.assignedTo)}`
                      : "Unassigned"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[#4d4d4d]">
                  <span className="flex items-center gap-2">
                    <ClockIcon className="h-3.5 w-3.5 text-[#8f8f8f]" aria-hidden />
                    Start: {formatReadableDate(taskDetail.startDate)} | Due:{" "}
                    {formatReadableDate(taskDetail.dueDate)}
                  </span>
                  {canEdit && taskDetail.dueDate && (
                    <button
                      type="button"
                      onClick={() => onClearDeadline(projectId, taskDetail._id)}
                      className="cursor-pointer text-[11px] font-medium text-[#c50000] hover:underline"
                    >
                      Remove deadline
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171717]">
                    Subtasks ({progress.completed}/{progress.total})
                  </span>
                  <span className="font-mono text-[#8f8f8f]">
                    {progress.percentage}%
                  </span>
                </div>
                <div className="mb-3 h-1.5 w-full overflow-hidden rounded-sm bg-[#f2f2f2]">
                  <div
                    className="h-full bg-[#171717] transition-all duration-300"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
                {subtasks.length === 0 ? (
                  <p className="text-xs text-[#8f8f8f]">No subtasks yet.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {subtasks.map((subtask) => (
                      <li key={subtask._id}>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSubtask(
                              projectId,
                              subtask._id,
                              !subtask.isCompleted,
                            )
                          }
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-md border border-[#ebebeb] bg-white px-3 py-2 text-left text-xs transition-colors hover:bg-[#fafafa]"
                        >
                          {subtask.isCompleted ? (
                            <CheckTickSquareSolidIcon
                              className="h-4 w-4 shrink-0 text-[#171717]"
                              aria-hidden
                            />
                          ) : (
                            <CheckTickSquareIcon
                              className="h-4 w-4 shrink-0 text-[#a1a1a1]"
                              aria-hidden
                            />
                          )}
                          <span
                            className={`min-w-0 flex-1 ${
                              subtask.isCompleted
                                ? "text-[#8f8f8f] line-through"
                                : "text-[#171717]"
                            }`}
                          >
                            {subtask.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {showReminderForm && (
                <form
                  onSubmit={handleSaveReminder}
                  className="space-y-2.5 rounded-lg border border-[#ebebeb] bg-[#fafafa] p-3"
                >
                  <p className="text-xs font-medium text-[#171717]">Set a reminder</p>
                  <input
                    type="datetime-local"
                    required
                    value={remindAt}
                    onChange={(e) => setRemindAt(e.target.value)}
                    className="w-full rounded-md border border-[#ebebeb] bg-white px-2.5 py-1.5 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={reminderNote}
                    onChange={(e) => setReminderNote(e.target.value)}
                    placeholder="Optional note..."
                    className="w-full rounded-md border border-[#ebebeb] bg-white px-2.5 py-1.5 text-xs text-[#171717] placeholder:text-[#a1a1a1] focus:border-[#171717] focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReminderForm(false)}
                      className="h-7 cursor-pointer rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs text-[#4d4d4d]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingReminder}
                      className="h-7 cursor-pointer rounded-md bg-[#171717] px-3 text-xs font-medium text-white disabled:opacity-50"
                    >
                      {savingReminder ? "Saving..." : "Save"}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>

        {!loading && taskDetail && !editing && (
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ebebeb] px-5 py-3">
            <button
              type="button"
              onClick={() => setShowReminderForm((prev) => !prev)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs font-medium text-[#4d4d4d] transition-colors hover:bg-[#fafafa] hover:text-[#171717]"
            >
              <NotificationBellOnIcon className="h-3.5 w-3.5" aria-hidden />
              Remind me
            </button>

            <div className="flex items-center gap-2">
              {canEdit && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#ebebeb] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:bg-[#fafafa]"
                >
                  <PencilEditIcon className="h-3.5 w-3.5" aria-hidden />
                  Edit
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDeleteTask(projectId, taskDetail)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#f9cccc] bg-[#fef2f2] px-3 text-xs font-medium text-[#c50000] transition-colors hover:bg-[#fde6e6]"
                >
                  <DeleteDustbin01Icon className="h-3.5 w-3.5" aria-hidden />
                  Delete
                </button>
              )}
            </div>
          </footer>
        )}
      </Motion.section>
    </Motion.div>
  );
};

const TaskDetailModal = ({
  isOpen,
  taskDetail,
  loading,
  members = [],
  onClose,
  onUpdateTask,
  onDeleteTask,
  onClearDeadline,
  onToggleSubtask,
  onCreateReminder,
}) => (
  <AnimatePresence>
    {isOpen && (
      <TaskDetailContent
        key={taskDetail?._id || "loading"}
        taskDetail={taskDetail}
        loading={loading}
        members={members}
        onClose={onClose}
        onUpdateTask={onUpdateTask}
        onDeleteTask={onDeleteTask}
        onClearDeadline={onClearDeadline}
        onToggleSubtask={onToggleSubtask}
        onCreateReminder={onCreateReminder}
      />
    )}
  </AnimatePresence>
);

export default TaskDetailModal;
