import { useEffect, useId } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import { MultipleCrossCancelIcon } from "../icons";
import { MODAL_BACKDROP_MOTION, MODAL_PANEL_MOTION } from "../../utils/motion";
import { EVENT_TYPE_META, formatShortTime } from "./calendarConfig";

const DayScheduleModal = ({
  isOpen,
  date,
  items = [],
  onClose,
  onSelectItem,
  onSwitchToDayView,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const formattedDate = date
    ? new Date(date).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <AnimatePresence>
      {isOpen && (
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
            className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-[#ebebeb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
          >
            <header className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#8f8f8f]">
                  Day Schedule
                </p>
                <h2 id={titleId} className="mt-0.5 text-sm font-semibold text-[#171717]">
                  {formattedDate}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close day schedule"
                className="cursor-pointer rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
              >
                <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#8f8f8f]">
                  Nothing scheduled for this date.
                </p>
              ) : (
                <ul className="space-y-2">
                  {items.map((item) => {
                    const meta =
                      EVENT_TYPE_META[item.eventType] ||
                      EVENT_TYPE_META.project_event;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectItem(item);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-[#ebebeb] border-l-[3px] px-3 py-2.5 text-left transition-colors ${meta.accentBorder} ${meta.bgClass}`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#171717]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#4d4d4d]">
                              {meta.singular}
                              {item.project?.name ? ` · ${item.project.name}` : ""}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] text-[#6b6b6b]">
                            {item.allDay
                              ? "All day"
                              : formatShortTime(item.startDate)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <footer className="flex justify-end gap-2 border-t border-[#ebebeb] px-5 py-3">
              <button
                type="button"
                onClick={onClose}
                className="h-8 cursor-pointer rounded-md border border-[#ebebeb] bg-white px-3 text-xs font-medium text-[#4d4d4d] hover:text-[#171717]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToDayView(date);
                }}
                className="h-8 cursor-pointer rounded-md bg-[#171717] px-3 text-xs font-medium text-white hover:bg-[#2a2a2a]"
              >
                Open Day View
              </button>
            </footer>
          </Motion.section>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default DayScheduleModal;
