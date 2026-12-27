import { useState } from "react";
import { ChevronDownIcon, MultipleCrossCancelIcon } from "../icons";
import { formatReadableDate } from "./calendarConfig";

const SECTIONS = [
  { key: "overdue", label: "Overdue", dotClass: "bg-[#ee0000]", countClass: "bg-[#fef2f2] text-[#c50000]" },
  { key: "dueToday", label: "Due Today", dotClass: "bg-[#d97706]", countClass: "bg-[#fffbeb] text-[#92400e]" },
  { key: "dueTomorrow", label: "Due Tomorrow", dotClass: "bg-[#0070f3]", countClass: "bg-[#f0f7ff] text-[#0761d1]" },
  { key: "dueThisWeek", label: "Due This Week", dotClass: "bg-[#737373]", countClass: "bg-[#f2f2f2] text-[#4d4d4d]" },
  { key: "completed", label: "Completed", dotClass: "bg-[#059669]", countClass: "bg-[#ecfdf5] text-[#065f46]" },
];

const UpcomingDeadlinesPanel = ({
  deadlines,
  loading,
  onSelectTask,
  onClose,
}) => {
  const [openSections, setOpenSections] = useState({
    overdue: true,
    dueToday: true,
    dueTomorrow: true,
    dueThisWeek: true,
    completed: false,
  });

  const toggle = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <aside
      aria-label="Upcoming deadlines"
      className="flex w-full shrink-0 flex-col border-t border-[#ebebeb] bg-white lg:w-[290px] lg:border-l lg:border-t-0"
    >
      <div className="flex items-center justify-between border-b border-[#ebebeb] px-4 py-3.5">
        <div>
          <h3 className="text-sm font-semibold text-[#171717]">
            Upcoming Deadlines
          </h3>
          <p className="text-[11px] text-[#8f8f8f]">
            Tasks grouped by due date
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close upcoming deadlines panel"
          className="cursor-pointer rounded-md p-1 text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
        >
          <MultipleCrossCancelIcon className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="max-h-[580px] flex-1 divide-y divide-[#f2f2f2] overflow-y-auto">
        {loading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-12 rounded-md" />
            ))}
          </div>
        ) : (
          SECTIONS.map(({ key, label, dotClass, countClass }) => {
            const list = deadlines?.[key] || [];
            const isOpen = openSections[key];
            return (
              <div key={key}>
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-[#fafafa]"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-[#171717]">
                      {label}
                    </span>
                    <span
                      className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none ${countClass}`}
                    >
                      {list.length}
                    </span>
                  </span>
                  <ChevronDownIcon
                    className={`h-3.5 w-3.5 text-[#8f8f8f] transition-transform duration-150 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>

                {isOpen && (
                  <div className="px-3 pb-3">
                    {list.length === 0 ? (
                      <p className="px-1.5 py-1.5 text-[11px] text-[#a1a1a1]">
                        None
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {list.map((task) => {
                          const prog = task.subtaskProgress;
                          return (
                            <li key={task._id}>
                              <button
                                type="button"
                                onClick={() => onSelectTask(task)}
                                className="w-full cursor-pointer rounded-md border border-[#ebebeb] bg-[#fafafa] px-2.5 py-2 text-left transition-colors hover:border-[#d4d4d4] hover:bg-white"
                              >
                                <p
                                  className={`truncate text-xs font-medium ${
                                    key === "completed"
                                      ? "text-[#8f8f8f] line-through"
                                      : "text-[#171717]"
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-[#8f8f8f]">
                                  <span className="truncate">
                                    {task.project?.name || "Project"}
                                  </span>
                                  <span className="shrink-0 font-mono">
                                    {prog && prog.total > 0
                                      ? `${prog.completed}/${prog.total} · `
                                      : ""}
                                    {formatReadableDate(task.dueDate).replace(
                                      `, ${new Date(task.dueDate).getFullYear()}`,
                                      "",
                                    )}
                                  </span>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};

export default UpcomingDeadlinesPanel;
