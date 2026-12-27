import { ArrowLeftIcon, ArrowRightIcon, PlusIcon } from "../icons";
import { VIEW_OPTIONS, formatRangeSubtitle } from "./calendarConfig";

const CalendarHeader = ({
  title,
  rangeStart,
  rangeEnd,
  activeView,
  canCreate,
  onPrev,
  onNext,
  onToday,
  onViewChange,
  onAddEvent,
}) => {
  const today = new Date();
  const badgeMonth = today
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const badgeDay = today.getDate();
  const subtitle = formatRangeSubtitle(rangeStart, rangeEnd, activeView);

  return (
    <div className="flex flex-col gap-4 border-b border-[#ebebeb] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      {/* Left: date badge + active period title */}
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          type="button"
          onClick={onToday}
          title="Jump to today"
          className="flex h-12 w-12 shrink-0 cursor-pointer flex-col overflow-hidden rounded-lg border border-[#ebebeb] bg-white text-center transition-colors hover:border-[#d4d4d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070f3]"
        >
          <span className="flex h-4 items-center justify-center border-b border-[#ebebeb] bg-[#fafafa] font-mono text-[9px] font-medium tracking-[0.06em] text-[#8f8f8f]">
            {badgeMonth}
          </span>
          <span className="flex flex-1 items-center justify-center text-base font-semibold leading-none text-[#171717]">
            {badgeDay}
          </span>
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold tracking-[-0.025em] text-[#171717] sm:text-xl">
            {title || "Calendar"}
          </h2>
          {subtitle && (
            <p className="truncate text-xs text-[#8f8f8f]">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right: navigation, view switcher, primary action */}
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex items-center overflow-hidden rounded-md border border-[#ebebeb] bg-white"
          role="group"
          aria-label="Calendar navigation"
        >
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous period"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#4d4d4d] transition-colors hover:bg-[#fafafa] hover:text-[#171717] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0070f3]"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onToday}
            className="h-9 cursor-pointer border-x border-[#ebebeb] px-3 text-xs font-medium text-[#4d4d4d] transition-colors hover:bg-[#fafafa] hover:text-[#171717] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0070f3]"
          >
            Today
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next period"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#4d4d4d] transition-colors hover:bg-[#fafafa] hover:text-[#171717] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0070f3]"
          >
            <ArrowRightIcon className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div
          className="inline-flex items-center rounded-md border border-[#ebebeb] bg-[#fafafa] p-0.5"
          role="group"
          aria-label="Calendar view"
        >
          {VIEW_OPTIONS.map((option) => {
            const isActive = activeView === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onViewChange(option.key)}
                className={`h-8 cursor-pointer rounded-[5px] px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0070f3] sm:px-3 ${
                  isActive
                    ? "border border-[#ebebeb] bg-white text-[#171717] shadow-[0_1px_1px_rgba(0,0,0,0.04)]"
                    : "border border-transparent text-[#4d4d4d] hover:text-[#171717]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={onAddEvent}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#171717] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070f3]"
          >
            <PlusIcon className="h-3.5 w-3.5" aria-hidden />
            <span>Add Event</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default CalendarHeader;
