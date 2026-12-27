import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import {
  ClockIcon,
  DeleteDustbin01Icon,
  FolderIcon,
  MapPinIcon,
  MultipleCrossCancelIcon,
  NotificationBellOnIcon,
  PencilEditIcon,
  UserIcon,
} from "../icons";
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from "../../utils/motion";
import { getUserInitials, getUserName, getAvatarUrl } from "../../utils/user";
import {
  EVENT_TYPE_META,
  formatReadableDate,
  toLocalDateTimeInput,
} from "./calendarConfig";

const EventDetailContent = ({
  event,
  onClose,
  onEdit,
  onDelete,
  onCreateReminder,
}) => {
  const titleId = useId();
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [remindAt, setRemindAt] = useState(() => {
    const base = event.startDate ? new Date(event.startDate) : new Date();
    const suggested = new Date(
      Math.max(base.getTime() - 30 * 60 * 1000, Date.now() + 15 * 60 * 1000),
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

  const meta = EVENT_TYPE_META[event.eventType] || EVENT_TYPE_META.project_event;
  const canEdit = Boolean(event.permissions?.canEdit);
  const canDelete = Boolean(event.permissions?.canDelete);
  const attendees = Array.isArray(event.attendees) ? event.attendees : [];

  const handleSaveReminder = async (e) => {
    e.preventDefault();
    if (!remindAt) return;
    setSavingReminder(true);
    try {
      await onCreateReminder({
        projectId: event.project?._id || event.project,
        targetType: "event",
        eventId: event.entityId || event._id,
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
        className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-[#ebebeb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-[#ebebeb] px-5 py-4">
          <div className="min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
              {meta.singular}
            </span>
            <h2 id={titleId} className="mt-2 text-base font-semibold text-[#171717]">
              {event.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event details"
            className="cursor-pointer rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
          >
            <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm">
          {event.description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-[#4d4d4d]">
              {event.description}
            </p>
          )}

          <div className="space-y-2.5 rounded-lg border border-[#ebebeb] bg-[#fafafa] p-3.5 text-xs">
            {event.project?.name && (
              <div className="flex items-center gap-2 text-[#4d4d4d]">
                <FolderIcon className="h-3.5 w-3.5 shrink-0 text-[#8f8f8f]" aria-hidden />
                <span>{event.project.name}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-[#4d4d4d]">
              <ClockIcon className="h-3.5 w-3.5 shrink-0 text-[#8f8f8f]" aria-hidden />
              <span>
                {formatReadableDate(event.startDate, !event.allDay)}
                {event.endDate &&
                  event.endDate !== event.startDate &&
                  ` - ${formatReadableDate(event.endDate, !event.allDay)}`}
                {event.allDay ? " (All day)" : ""}
              </span>
            </div>

            {event.location && (
              <div className="flex items-center gap-2 text-[#4d4d4d]">
                <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#8f8f8f]" aria-hidden />
                <span className="truncate">{event.location}</span>
              </div>
            )}

            {event.createdBy && (
              <div className="flex items-center gap-2 text-[#4d4d4d]">
                <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#8f8f8f]" aria-hidden />
                <span>Created by {getUserName(event.createdBy)}</span>
              </div>
            )}
          </div>

          {attendees.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-[#171717]">
                Attendees ({attendees.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {attendees.map((person) => {
                  const url = getAvatarUrl(person);
                  const name = getUserName(person);
                  return (
                    <span
                      key={person._id || name}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#ebebeb] bg-white px-2 py-1 text-xs text-[#4d4d4d]"
                    >
                      <span className="flex h-4 w-4 items-center justify-center overflow-hidden rounded-full bg-[#171717] text-[8px] font-semibold text-white">
                        {url ? (
                          <img src={url} alt={name} className="h-full w-full object-cover" />
                        ) : (
                          getUserInitials(person)
                        )}
                      </span>
                      {name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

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
                  className="h-7 cursor-pointer rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs text-[#4d4d4d] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingReminder}
                  className="h-7 cursor-pointer rounded-md bg-[#171717] px-3 text-xs font-medium text-white hover:bg-[#2a2a2a] disabled:opacity-50"
                >
                  {savingReminder ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          )}
        </div>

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
                onClick={() => onEdit(event)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#ebebeb] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:bg-[#fafafa]"
              >
                <PencilEditIcon className="h-3.5 w-3.5" aria-hidden />
                Edit
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(event)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#f9cccc] bg-[#fef2f2] px-3 text-xs font-medium text-[#c50000] transition-colors hover:bg-[#fde6e6]"
              >
                <DeleteDustbin01Icon className="h-3.5 w-3.5" aria-hidden />
                Delete
              </button>
            )}
          </div>
        </footer>
      </Motion.section>
    </Motion.div>
  );
};

const EventDetailModal = ({
  isOpen,
  event,
  onClose,
  onEdit,
  onDelete,
  onCreateReminder,
}) => (
  <AnimatePresence>
    {isOpen && event && (
      <EventDetailContent
        key={event.entityId || event._id || event.id}
        event={event}
        onClose={onClose}
        onEdit={onEdit}
        onDelete={onDelete}
        onCreateReminder={onCreateReminder}
      />
    )}
  </AnimatePresence>
);

export default EventDetailModal;
