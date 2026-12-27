import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import {
  AlertCircleIcon,
  CheckTickCircleIcon,
  ClockIcon,
  DeleteDustbin01Icon,
  MultipleCrossCancelIcon,
  NotificationBellOnIcon,
} from "../icons";
import { MODAL_BACKDROP_MOTION } from "../../utils/motion";
import { formatReadableDate } from "./calendarConfig";

const RemindersDrawer = ({
  isOpen,
  data,
  loading,
  onClose,
  onToggleDismiss,
  onDeleteReminder,
  onSelectTask,
  onSelectEvent,
}) => {
  const titleId = useId();
  const [showDismissed, setShowDismissed] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const overdueTasks = data?.notifications?.overdueTasks || [];
  const upcomingDeadlines = data?.notifications?.upcomingDeadlines || [];
  const allReminders = data?.reminders || [];
  const visibleReminders = showDismissed
    ? allReminders
    : allReminders.filter((r) => !r.isDismissed);

  return (
    <AnimatePresence>
      {isOpen && (
        <Motion.div
          {...MODAL_BACKDROP_MOTION}
          className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-[1px]"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <Motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="flex h-full w-full max-w-md flex-col border-l border-[#ebebeb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          >
            <header className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <NotificationBellOnIcon className="h-4 w-4 text-[#171717]" aria-hidden />
                <div>
                  <h2 id={titleId} className="text-sm font-semibold text-[#171717]">
                    Reminders & Alerts
                  </h2>
                  <p className="text-[11px] text-[#8f8f8f]">
                    Overdue tasks, upcoming deadlines, and custom reminders
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close reminders drawer"
                className="cursor-pointer rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
              >
                <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
              </button>
            </header>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="skeleton h-14 rounded-md" />
                  ))}
                </div>
              ) : (
                <>
                  {/* Overdue task notifications */}
                  <section>
                    <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#c50000]">
                      <AlertCircleIcon className="h-3.5 w-3.5" aria-hidden />
                      Overdue Tasks ({overdueTasks.length})
                    </h3>
                    {overdueTasks.length === 0 ? (
                      <p className="rounded-md border border-[#ebebeb] bg-[#fafafa] px-3 py-2.5 text-xs text-[#8f8f8f]">
                        No overdue tasks.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {overdueTasks.map((task) => (
                          <li key={task._id}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectTask(task);
                              }}
                              className="w-full cursor-pointer rounded-md border border-[#f9cccc] bg-[#fef2f2] px-3 py-2 text-left transition-colors hover:bg-[#fde6e6]"
                            >
                              <p className="truncate text-xs font-medium text-[#a40000]">
                                {task.title}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#c50000]">
                                {task.project?.name || "Project"} · Due{" "}
                                {formatReadableDate(task.dueDate)}
                              </p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* Upcoming deadline notifications */}
                  <section>
                    <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#92400e]">
                      <ClockIcon className="h-3.5 w-3.5" aria-hidden />
                      Due Soon ({upcomingDeadlines.length})
                    </h3>
                    {upcomingDeadlines.length === 0 ? (
                      <p className="rounded-md border border-[#ebebeb] bg-[#fafafa] px-3 py-2.5 text-xs text-[#8f8f8f]">
                        No deadlines in the next 48 hours.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {upcomingDeadlines.map((task) => (
                          <li key={task._id}>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectTask(task);
                              }}
                              className="w-full cursor-pointer rounded-md border border-[#f6df9d] bg-[#fffbeb] px-3 py-2 text-left transition-colors hover:bg-[#fef3c7]"
                            >
                              <p className="truncate text-xs font-medium text-[#92400e]">
                                {task.title}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#a16207]">
                                {task.project?.name || "Project"} · Due{" "}
                                {formatReadableDate(task.dueDate)}
                              </p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* User custom reminders */}
                  <section>
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-[#171717]">
                        My Reminders ({visibleReminders.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowDismissed((prev) => !prev)}
                        className="cursor-pointer text-[11px] font-medium text-[#0070f3] hover:underline"
                      >
                        {showDismissed ? "Hide dismissed" : "Show dismissed"}
                      </button>
                    </div>
                    {visibleReminders.length === 0 ? (
                      <p className="rounded-md border border-[#ebebeb] bg-[#fafafa] px-3 py-2.5 text-xs text-[#8f8f8f]">
                        Click any task or event on the calendar and choose{" "}
                        <span className="font-medium text-[#4d4d4d]">Remind me</span>{" "}
                        to add a reminder.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {visibleReminders.map((reminder) => {
                          const targetTitle =
                            reminder.targetType === "task"
                              ? reminder.task?.title || "Task"
                              : reminder.event?.title || "Event";
                          return (
                            <li
                              key={reminder._id}
                              className={`rounded-md border border-[#ebebeb] p-3 ${
                                reminder.isDismissed
                                  ? "bg-[#fafafa] opacity-65"
                                  : "bg-white"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    if (reminder.targetType === "task" && reminder.task) {
                                      onSelectTask({
                                        _id: reminder.task._id,
                                        project: reminder.project,
                                      });
                                    } else if (reminder.event) {
                                      onSelectEvent({
                                        ...reminder.event,
                                        entityId: reminder.event._id,
                                        eventType: reminder.event.type,
                                        project: reminder.project,
                                      });
                                    }
                                  }}
                                  className="min-w-0 flex-1 cursor-pointer text-left"
                                >
                                  <p className="truncate text-xs font-medium text-[#171717]">
                                    {targetTitle}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-[#8f8f8f]">
                                    {reminder.project?.name || "Project"} ·{" "}
                                    {formatReadableDate(reminder.remindAt, true)}
                                  </p>
                                  {reminder.note && (
                                    <p className="mt-1 text-[11px] text-[#4d4d4d]">
                                      {reminder.note}
                                    </p>
                                  )}
                                </button>
                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleDismiss(
                                        reminder._id,
                                        !reminder.isDismissed,
                                      )
                                    }
                                    title={
                                      reminder.isDismissed
                                        ? "Restore reminder"
                                        : "Dismiss reminder"
                                    }
                                    aria-label={
                                      reminder.isDismissed
                                        ? "Restore reminder"
                                        : "Dismiss reminder"
                                    }
                                    className="cursor-pointer rounded p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
                                  >
                                    <CheckTickCircleIcon className="h-3.5 w-3.5" aria-hidden />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteReminder(reminder._id)}
                                    title="Delete reminder"
                                    aria-label="Delete reminder"
                                    className="cursor-pointer rounded p-1 text-[#8f8f8f] transition-colors hover:bg-[#fef2f2] hover:text-[#c50000]"
                                  >
                                    <DeleteDustbin01Icon className="h-3.5 w-3.5" aria-hidden />
                                  </button>
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                </>
              )}
            </div>
          </Motion.aside>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default RemindersDrawer;
