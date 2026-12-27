import Dropdown from "../Dropdown";
import { ClockIcon, NotificationBellOnIcon } from "../icons";
import { EVENT_TYPE_LIST, TASK_STATUS_OPTIONS } from "./calendarConfig";

const CalendarFilters = ({
  showProjectFilter,
  projects,
  selectedProjectId,
  onProjectChange,
  scope,
  onScopeChange,
  members,
  selectedMemberId,
  onMemberChange,
  selectedStatus,
  onStatusChange,
  selectedEventType,
  onEventTypeChange,
  overdueCount,
  reminderAlertCount,
  showDeadlinesPanel,
  onToggleDeadlines,
  onOpenReminders,
  onResetFilters,
}) => {
  const hasActiveFilters =
    (showProjectFilter && selectedProjectId !== "all") ||
    scope !== "all" ||
    selectedMemberId !== "all" ||
    selectedStatus !== "all" ||
    selectedEventType !== "all";

  const projectOptions = [
    { value: "all", label: "All projects" },
    ...projects.map((p) => ({ value: p._id, label: p.name })),
  ];

  const memberOptions = [
    { value: "all", label: "All members" },
    { value: "me", label: "Assigned to me" },
    ...members.map((m) => ({
      value: m._id,
      label: m.fullName || m.username || "Member",
    })),
  ];

  const statusOptions = [
    { value: "all", label: "All status" },
    ...TASK_STATUS_OPTIONS,
  ];

  const eventTypeOptions = [
    { value: "all", label: "All types" },
    ...EVENT_TYPE_LIST.map((t) => ({
      value: t.key,
      label: t.label,
      dotClass: t.dotClass,
    })),
  ];

  return (
    <div className="space-y-3 border-b border-[#ebebeb] bg-[#fafafa]/60 px-4 py-3 sm:px-5">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center rounded-md border border-[#ebebeb] bg-white p-0.5"
            role="group"
            aria-label="Assignment scope"
          >
            <button
              type="button"
              aria-pressed={scope === "all"}
              onClick={() => onScopeChange("all")}
              className={`h-7 cursor-pointer rounded-[4px] px-2.5 text-xs font-medium transition-colors ${
                scope === "all"
                  ? "bg-[#f2f2f2] text-[#171717]"
                  : "text-[#8f8f8f] hover:text-[#171717]"
              }`}
            >
              All
            </button>
            <button
              type="button"
              aria-pressed={scope === "mine"}
              onClick={() => onScopeChange("mine")}
              className={`h-7 cursor-pointer rounded-[4px] px-2.5 text-xs font-medium transition-colors ${
                scope === "mine"
                  ? "bg-[#f2f2f2] text-[#171717]"
                  : "text-[#8f8f8f] hover:text-[#171717]"
              }`}
            >
              My Tasks
            </button>
          </div>

          {showProjectFilter && projects.length > 0 && (
            <Dropdown
              id="cal-filter-project"
              value={selectedProjectId}
              onChange={onProjectChange}
              options={projectOptions}
              ariaLabel="Filter by project"
              className="min-w-[138px]"
              buttonClassName="h-8 rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs text-[#171717] hover:border-[#d4d4d4]"
            />
          )}

          {members.length > 0 && (
            <Dropdown
              id="cal-filter-member"
              value={selectedMemberId}
              onChange={onMemberChange}
              options={memberOptions}
              ariaLabel="Filter by member"
              className="min-w-[132px]"
              buttonClassName="h-8 rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs text-[#171717] hover:border-[#d4d4d4]"
            />
          )}

          <Dropdown
            id="cal-filter-status"
            value={selectedStatus}
            onChange={onStatusChange}
            options={statusOptions}
            ariaLabel="Filter by task status"
            className="min-w-[116px]"
            buttonClassName="h-8 rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs text-[#171717] hover:border-[#d4d4d4]"
          />

          <Dropdown
            id="cal-filter-type"
            value={selectedEventType}
            onChange={onEventTypeChange}
            options={eventTypeOptions}
            ariaLabel="Filter by event type"
            className="min-w-[126px]"
            buttonClassName="h-8 rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs text-[#171717] hover:border-[#d4d4d4]"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="h-8 cursor-pointer rounded-md px-2 text-xs font-medium text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717]"
            >
              Reset
            </button>
          )}
        </div>

        {/* Right utility actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDeadlines}
            aria-pressed={showDeadlinesPanel}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070f3] ${
              showDeadlinesPanel
                ? "border-[#171717] bg-[#171717] text-white"
                : "border-[#ebebeb] bg-white text-[#4d4d4d] hover:border-[#d4d4d4] hover:text-[#171717]"
            }`}
          >
            <ClockIcon className="h-3.5 w-3.5" aria-hidden />
            <span>Deadlines</span>
            {overdueCount > 0 && (
              <span
                className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none ${
                  showDeadlinesPanel
                    ? "bg-[#ee0000] text-white"
                    : "bg-[#fef2f2] text-[#c50000]"
                }`}
              >
                {overdueCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenReminders}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#ebebeb] bg-white px-2.5 text-xs font-medium text-[#4d4d4d] transition-colors hover:border-[#d4d4d4] hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070f3]"
          >
            <NotificationBellOnIcon className="h-3.5 w-3.5" aria-hidden />
            <span>Reminders</span>
            {reminderAlertCount > 0 && (
              <span className="rounded-sm bg-[#fffbeb] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-[#92400e]">
                {reminderAlertCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Event type legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
        {EVENT_TYPE_LIST.map((type) => {
          const isActive = selectedEventType === type.key;
          return (
            <button
              key={type.key}
              type="button"
              onClick={() =>
                onEventTypeChange(isActive ? "all" : type.key)
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 text-[11px] transition-opacity ${
                selectedEventType !== "all" && !isActive
                  ? "opacity-40 hover:opacity-80"
                  : "opacity-100"
              }`}
              title={`Filter by ${type.label.toLowerCase()}`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${type.dotClass}`}
                aria-hidden="true"
              />
              <span
                className={
                  isActive
                    ? "font-medium text-[#171717]"
                    : "text-[#4d4d4d] hover:text-[#171717]"
                }
              >
                {type.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarFilters;
