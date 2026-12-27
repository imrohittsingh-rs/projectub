import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import Dropdown from "../Dropdown";
import { MultipleCrossCancelIcon, RefreshIcon } from "../icons";
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from "../../utils/motion";
import {
  PROJECT_EVENT_TYPE_OPTIONS,
  TASK_STATUS_OPTIONS,
  toLocalDateInput,
  toLocalDateTimeInput,
} from "./calendarConfig";

const INPUT_CLASS =
  "w-full rounded-md border border-[#ebebeb] bg-white px-3 py-2 text-sm text-[#171717] placeholder:text-[#a1a1a1] transition-colors focus:border-[#171717] focus:outline-none";

const getInitialValues = ({
  mode,
  initialKind,
  initialDate,
  initialEvent,
  fixedProjectId,
  manageableProjects,
}) => {
  if (mode === "edit" && initialEvent) {
    const isAllDay = Boolean(initialEvent.allDay);
    return {
      kind: "event",
      projectId:
        initialEvent.project?._id || initialEvent.project || fixedProjectId || "",
      title: initialEvent.title || "",
      description: initialEvent.description || "",
      eventType: initialEvent.type || initialEvent.eventType || "meeting",
      allDay: isAllDay,
      startValue: isAllDay
        ? toLocalDateInput(initialEvent.startDate)
        : toLocalDateTimeInput(initialEvent.startDate),
      endValue: initialEvent.endDate
        ? isAllDay
          ? toLocalDateInput(initialEvent.endDate)
          : toLocalDateTimeInput(initialEvent.endDate)
        : "",
      location: initialEvent.location || "",
      attendees: Array.isArray(initialEvent.attendees)
        ? initialEvent.attendees.map((a) => a?._id || a).filter(Boolean)
        : [],
      assignedTo: "",
      status: "todo",
    };
  }

  const defaultProject = fixedProjectId || manageableProjects[0]?._id || "";
  const baseDate = initialDate ? new Date(initialDate) : new Date();
  const dayStr = toLocalDateInput(baseDate);

  return {
    kind: initialKind,
    projectId: defaultProject,
    title: "",
    description: "",
    eventType: "meeting",
    allDay: initialKind === "task",
    startValue: initialKind === "task" ? dayStr : `${dayStr}T09:00`,
    endValue: initialKind === "task" ? dayStr : `${dayStr}T10:00`,
    location: "",
    attendees: [],
    assignedTo: "",
    status: "todo",
  };
};

const EventFormContent = ({
  mode,
  initialKind,
  initialDate,
  initialEvent,
  fixedProjectId,
  manageableProjects,
  projectMembersMap,
  onClose,
  onSaveEvent,
  onSaveTask,
}) => {
  const titleId = useId();
  const [initial] = useState(() =>
    getInitialValues({
      mode,
      initialKind,
      initialDate,
      initialEvent,
      fixedProjectId,
      manageableProjects,
    }),
  );

  const [kind, setKind] = useState(initial.kind);
  const [projectId, setProjectId] = useState(initial.projectId);
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [eventType, setEventType] = useState(initial.eventType);
  const [allDay, setAllDay] = useState(initial.allDay);
  const [startValue, setStartValue] = useState(initial.startValue);
  const [endValue, setEndValue] = useState(initial.endValue);
  const [location, setLocation] = useState(initial.location);
  const [attendees, setAttendees] = useState(initial.attendees);
  const [assignedTo, setAssignedTo] = useState(initial.assignedTo);
  const [status, setStatus] = useState(initial.status);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [submitting, onClose]);

  const members = projectMembersMap[projectId] || [];

  const handleToggleAllDay = (checked) => {
    setAllDay(checked);
    if (checked) {
      setStartValue((prev) => (prev ? prev.slice(0, 10) : ""));
      setEndValue((prev) => (prev ? prev.slice(0, 10) : ""));
    } else {
      setStartValue((prev) => (prev && prev.length === 10 ? `${prev}T09:00` : prev));
      setEndValue((prev) => (prev && prev.length === 10 ? `${prev}T10:00` : prev));
    }
  };

  const handleToggleAttendee = (userId) => {
    setAttendees((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    if (!projectId) {
      setError("Please select a project.");
      return;
    }
    if (trimmedTitle.length < (kind === "task" ? 3 : 2)) {
      setError(
        kind === "task"
          ? "Task title must be at least 3 characters."
          : "Event title must be at least 2 characters.",
      );
      return;
    }

    if (kind === "event") {
      if (!startValue) {
        setError("Start date is required.");
        return;
      }
      const startIso = allDay
        ? `${startValue}T00:00:00.000Z`
        : new Date(startValue).toISOString();
      const endIso = endValue
        ? allDay
          ? `${endValue}T23:59:59.999Z`
          : new Date(endValue).toISOString()
        : null;

      if (endIso && new Date(endIso) < new Date(startIso)) {
        setError("End date must be on or after start date.");
        return;
      }

      setSubmitting(true);
      try {
        await onSaveEvent(
          projectId,
          {
            title: trimmedTitle,
            description: description.trim(),
            type: eventType,
            startDate: startIso,
            endDate: endIso,
            allDay,
            location: location.trim(),
            attendees,
          },
          mode === "edit" ? initialEvent?.entityId || initialEvent?._id : null,
        );
        onClose();
      } catch (err) {
        setError(
          err?.response?.data?.message || err?.message || "Unable to save event.",
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const startDate = startValue ? `${startValue}T00:00:00.000Z` : null;
    const dueDate = endValue ? `${endValue}T23:59:59.999Z` : null;
    if (startDate && dueDate && new Date(dueDate) < new Date(startDate)) {
      setError("Due date must be on or after start date.");
      return;
    }

    setSubmitting(true);
    try {
      await onSaveTask(projectId, {
        title: trimmedTitle,
        description: description.trim(),
        assignedTo: assignedTo || undefined,
        status,
        startDate,
        dueDate,
      });
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Unable to create task.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Motion.div
      {...MODAL_BACKDROP_MOTION}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4 backdrop-blur-[1px]"
      onClick={(e) => e.target === e.currentTarget && !submitting && onClose()}
    >
      <Motion.section
        {...MODAL_PANEL_MOTION}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#ebebeb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
      >
        <header className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
          <h2 id={titleId} className="text-sm font-semibold text-[#171717]">
            {mode === "edit"
              ? "Edit Project Event"
              : kind === "task"
                ? "Create Scheduled Task"
                : "Add Project Event"}
          </h2>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
          >
            <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
        >
          {mode === "create" && (
            <div
              className="grid grid-cols-2 gap-1 rounded-md border border-[#ebebeb] bg-[#fafafa] p-0.5"
              role="group"
              aria-label="Item type"
            >
              <button
                type="button"
                onClick={() => {
                  setKind("event");
                  setAllDay(false);
                  if (startValue.length === 10) setStartValue(`${startValue}T09:00`);
                  if (endValue.length === 10) setEndValue(`${endValue}T10:00`);
                }}
                className={`h-8 cursor-pointer rounded-[4px] text-xs font-medium transition-colors ${
                  kind === "event"
                    ? "border border-[#ebebeb] bg-white text-[#171717] shadow-[0_1px_1px_rgba(0,0,0,0.04)]"
                    : "text-[#4d4d4d] hover:text-[#171717]"
                }`}
              >
                Project Event
              </button>
              <button
                type="button"
                onClick={() => {
                  setKind("task");
                  setAllDay(true);
                  if (startValue.length > 10) setStartValue(startValue.slice(0, 10));
                  if (endValue.length > 10) setEndValue(endValue.slice(0, 10));
                }}
                className={`h-8 cursor-pointer rounded-[4px] text-xs font-medium transition-colors ${
                  kind === "task"
                    ? "border border-[#ebebeb] bg-white text-[#171717] shadow-[0_1px_1px_rgba(0,0,0,0.04)]"
                    : "text-[#4d4d4d] hover:text-[#171717]"
                }`}
              >
                Scheduled Task
              </button>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-md border border-[#f9cccc] bg-[#fef2f2] px-3 py-2 text-xs text-[#c50000]"
            >
              {error}
            </p>
          )}

          {!fixedProjectId && mode === "create" && (
            <div>
              <label
                htmlFor="cal-form-project"
                className="mb-1.5 block text-xs font-medium text-[#171717]"
              >
                Project
              </label>
              <Dropdown
                id="cal-form-project"
                value={projectId}
                onChange={(val) => {
                  setProjectId(val);
                  setAttendees([]);
                  setAssignedTo("");
                }}
                options={manageableProjects.map((p) => ({
                  value: p._id,
                  label: p.name,
                }))}
                placeholder="Select a project"
                buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] hover:border-[#d4d4d4]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="cal-form-title"
              className="mb-1.5 block text-xs font-medium text-[#171717]"
            >
              Title
            </label>
            <input
              id="cal-form-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === "task" ? "e.g. Design homepage" : "e.g. Weekly standup"
              }
              className={INPUT_CLASS}
            />
          </div>

          {kind === "event" ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cal-form-type"
                    className="mb-1.5 block text-xs font-medium text-[#171717]"
                  >
                    Event Type
                  </label>
                  <Dropdown
                    id="cal-form-type"
                    value={eventType}
                    onChange={setEventType}
                    options={PROJECT_EVENT_TYPE_OPTIONS}
                    buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] hover:border-[#d4d4d4]"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4d4d4d]">
                    <input
                      type="checkbox"
                      checked={allDay}
                      onChange={(e) => handleToggleAllDay(e.target.checked)}
                      className="h-4 w-4 rounded border-[#d4d4d4] accent-[#171717]"
                    />
                    All-day event
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cal-form-start"
                    className="mb-1.5 block text-xs font-medium text-[#171717]"
                  >
                    Start
                  </label>
                  <input
                    id="cal-form-start"
                    type={allDay ? "date" : "datetime-local"}
                    required
                    value={startValue}
                    onChange={(e) => setStartValue(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="cal-form-end"
                    className="mb-1.5 block text-xs font-medium text-[#171717]"
                  >
                    End <span className="font-normal text-[#8f8f8f]">(optional)</span>
                  </label>
                  <input
                    id="cal-form-end"
                    type={allDay ? "date" : "datetime-local"}
                    value={endValue}
                    onChange={(e) => setEndValue(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cal-form-location"
                  className="mb-1.5 block text-xs font-medium text-[#171717]"
                >
                  Location <span className="font-normal text-[#8f8f8f]">(optional)</span>
                </label>
                <input
                  id="cal-form-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Conference room or meeting link"
                  className={INPUT_CLASS}
                />
              </div>

              {members.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-medium text-[#171717]">
                    Attendees <span className="font-normal text-[#8f8f8f]">(optional)</span>
                  </p>
                  <div className="max-h-28 space-y-1 overflow-y-auto rounded-md border border-[#ebebeb] bg-[#fafafa] p-2">
                    {members.map((member) => {
                      const mUser = member.user || member;
                      const mId = mUser._id;
                      const checked = attendees.includes(mId);
                      return (
                        <label
                          key={mId}
                          className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs text-[#171717] transition-colors hover:bg-white"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleAttendee(mId)}
                            className="h-3.5 w-3.5 rounded accent-[#171717]"
                          />
                          <span className="truncate">
                            {mUser.fullName || mUser.username}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cal-task-start"
                    className="mb-1.5 block text-xs font-medium text-[#171717]"
                  >
                    Start Date
                  </label>
                  <input
                    id="cal-task-start"
                    type="date"
                    value={startValue}
                    onChange={(e) => setStartValue(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="cal-task-due"
                    className="mb-1.5 block text-xs font-medium text-[#171717]"
                  >
                    Due Date (Deadline)
                  </label>
                  <input
                    id="cal-task-due"
                    type="date"
                    value={endValue}
                    onChange={(e) => setEndValue(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cal-task-assignee"
                    className="mb-1.5 block text-xs font-medium text-[#171717]"
                  >
                    Assign to
                  </label>
                  <Dropdown
                    id="cal-task-assignee"
                    value={assignedTo}
                    onChange={setAssignedTo}
                    options={[
                      { value: "", label: "Unassigned" },
                      ...members.map((member) => {
                        const mUser = member.user || member;
                        return {
                          value: mUser._id,
                          label: mUser.fullName || mUser.username,
                        };
                      }),
                    ]}
                    buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] hover:border-[#d4d4d4]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cal-task-status"
                    className="mb-1.5 block text-xs font-medium text-[#171717]"
                  >
                    Status
                  </label>
                  <Dropdown
                    id="cal-task-status"
                    value={status}
                    onChange={setStatus}
                    options={TASK_STATUS_OPTIONS}
                    buttonClassName="h-9 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] hover:border-[#d4d4d4]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="cal-form-desc"
              className="mb-1.5 block text-xs font-medium text-[#171717]"
            >
              Description <span className="font-normal text-[#8f8f8f]">(optional)</span>
            </label>
            <textarea
              id="cal-form-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details or context..."
              className={INPUT_CLASS}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#ebebeb] pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="inline-flex h-9 cursor-pointer items-center rounded-md border border-[#ebebeb] bg-white px-3.5 text-xs font-medium text-[#171717] transition-colors hover:bg-[#fafafa] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#171717] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <RefreshIcon className="h-3.5 w-3.5 animate-spin" aria-hidden />
              )}
              {mode === "edit"
                ? "Save Changes"
                : kind === "task"
                  ? "Create Task"
                  : "Create Event"}
            </button>
          </div>
        </form>
      </Motion.section>
    </Motion.div>
  );
};

const EventFormModal = ({
  isOpen,
  mode = "create",
  initialKind = "event",
  initialDate = null,
  initialEvent = null,
  fixedProjectId = null,
  manageableProjects = [],
  projectMembersMap = {},
  onClose,
  onSaveEvent,
  onSaveTask,
}) => {
  const formKey = `${mode}-${initialEvent?.entityId || initialEvent?._id || "new"}-${initialKind}-${initialDate ? new Date(initialDate).toISOString() : "now"}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <EventFormContent
          key={formKey}
          mode={mode}
          initialKind={initialKind}
          initialDate={initialDate}
          initialEvent={initialEvent}
          fixedProjectId={fixedProjectId}
          manageableProjects={manageableProjects}
          projectMembersMap={projectMembersMap}
          onClose={onClose}
          onSaveEvent={onSaveEvent}
          onSaveTask={onSaveTask}
        />
      )}
    </AnimatePresence>
  );
};

export default EventFormModal;
