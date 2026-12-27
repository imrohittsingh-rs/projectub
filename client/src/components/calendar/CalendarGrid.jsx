import FullCalendar, { joinClassNames } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import listPlugin from "@fullcalendar/react/list";
import interactionPlugin from "@fullcalendar/react/interaction";
import "@fullcalendar/react/skeleton.css";

import CalendarEventCard from "./CalendarEventCard";
import { EVENT_TYPE_META } from "./calendarConfig";

const PLUGINS = [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin];
const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-[#0070f3]";

const CalendarGrid = ({
  controller,
  events,
  initialView,
  onDatesSet,
  onDateClick,
  onEventClick,
  onEventDrop,
}) => {
  return (
    <div className="min-w-0 bg-white">
      <FullCalendar
        controller={controller}
        plugins={PLUGINS}
        initialView={initialView}
        headerToolbar={false}
        firstDay={1}
        height="auto"
        dayMaxEvents={3}
        nowIndicator
        editable
        eventResizableFromStart={false}
        eventDurationEditable={false}
        eventDisplay="block"
        fixedWeekCount={false}
        showNonCurrentDates
        events={events}
        scopeClass="projectub-calendar font-geist"
        className="relative"
        popoverClass="z-50 min-w-[230px] overflow-hidden rounded-xl border border-[#ebebeb] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.10)]"
        popoverCloseClass={`absolute top-2 end-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717] ${FOCUS_RING}`}
        datesSet={onDatesSet}
        dateClick={onDateClick}
        eventClick={onEventClick}
        eventDrop={onEventDrop}
        eventAllow={(_dropInfo, draggedEvent) =>
          Boolean(draggedEvent?.extendedProps?.permissions?.canReschedule)
        }
        dayHeaderAlign={({ inPopover }) => (inPopover ? "start" : "center")}
        tableHeaderClass="bg-white"
        dayHeaderClass={({ inPopover }) =>
          joinClassNames(
            inPopover
              ? "border-b border-[#ebebeb] bg-[#fafafa]"
              : "border-s border-[#ebebeb] bg-white",
          )
        }
        dayHeaderInnerClass={({ inPopover }) =>
          inPopover
            ? "py-2 ps-3 pe-10 text-xs font-semibold text-[#171717]"
            : "px-2 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#8f8f8f]"
        }
        dayHeaderDividerClass="border-b border-[#ebebeb]"
        dayRowClass="border-b border-[#ebebeb]"
        dayCellClass={({ isOther, inPopover }) =>
          joinClassNames(
            !inPopover && "border-s border-[#ebebeb]",
            isOther ? "bg-[#fafafa]" : "bg-white",
          )
        }
        dayCellInnerClass={({ inPopover }) =>
          inPopover ? "p-2 space-y-1" : "min-h-[112px] sm:min-h-[124px]"
        }
        dayCellTopClass="flex justify-start px-2 pt-2 pb-1"
        dayCellTopInnerClass={({ isToday, isOther }) =>
          joinClassNames(
            "inline-flex h-6 min-w-6 items-center justify-center rounded-[5px] px-1 text-[11.5px] font-medium tabular-nums",
            isToday
              ? "bg-[#171717] font-semibold text-white"
              : isOther
                ? "text-[#a1a1a1]"
                : "text-[#4d4d4d]",
          )
        }
        dayCellBottomClass="min-h-1.5"
        highlightClass="bg-[#d3e5ff]/45"
        nowIndicatorLineClass="border-t-2 border-[#ee0000]"
        nowIndicatorHeaderClass="bg-[#ee0000] text-white"
        slotHeaderDividerClass={({ inTableHeader }) =>
          joinClassNames(
            "border-e",
            inTableHeader ? "border-transparent" : "border-[#ebebeb]",
          )
        }
        slotHeaderClass={({ isMinor }) =>
          joinClassNames(
            "border-t",
            isMinor ? "border-[#f5f5f5]" : "border-[#ebebeb]",
          )
        }
        slotHeaderInnerClass="px-2 py-1 font-mono text-[10px] text-[#8f8f8f]"
        slotLaneClass={({ isMinor }) =>
          joinClassNames(
            "border-t",
            isMinor ? "border-[#f5f5f5]" : "border-[#ebebeb]",
          )
        }
        allDayHeaderClass="border-e border-[#ebebeb] bg-[#fafafa]"
        allDayHeaderInnerClass="px-2 py-2 font-mono text-[10px] uppercase tracking-[0.04em] text-[#8f8f8f]"
        allDayDividerClass="border-b border-[#ebebeb]"
        rowEventClass={({ isStart, isEnd }) =>
          joinClassNames(
            "mb-1",
            isStart && "ms-1.5",
            isEnd && "me-1.5",
          )
        }
        blockEventClass={({ event, isDragging, isSelected }) => {
          const props = event.extendedProps || {};
          const meta =
            EVENT_TYPE_META[props.eventType] || EVENT_TYPE_META.project_event;
          return joinClassNames(
            "group relative rounded-[4px] border border-[#0000000a] border-l-[3px] transition-colors",
            meta.accentBorder,
            meta.bgClass,
            isDragging && "shadow-[0_8px_20px_rgba(0,0,0,0.12)] opacity-95",
            isSelected && "ring-1 ring-[#0070f3]",
            FOCUS_RING,
          );
        }}
        blockEventInnerClass="min-w-0"
        rowEventTitleSticky={false}
        columnEventTitleSticky={false}
        eventContent={(info) => <CalendarEventCard info={info} />}
        moreLinkClass={`ms-1.5 mb-1 inline-flex rounded px-1.5 py-0.5 text-[11px] font-medium text-[#8f8f8f] transition-colors hover:bg-[#f2f2f2] hover:text-[#171717] ${FOCUS_RING}`}
        moreLinkContent={({ num }) => `+${num} more`}
        listDayHeaderClass="border-b border-[#ebebeb] bg-[#fafafa] px-4 py-2.5"
        listDayHeaderInnerClass="flex items-center justify-between text-xs font-semibold text-[#171717]"
        listItemEventClass={`border-b border-[#f2f2f2] px-4 py-3 transition-colors hover:bg-[#fafafa] ${FOCUS_RING}`}
        listItemEventInnerClass="w-full min-w-0"
        noEventsClass="px-6 py-16 text-center text-sm text-[#8f8f8f]"
        noEventsContent={() => "No events or scheduled tasks in this period."}
        views={{
          dayGridMonth: {
            dayHeaderFormat: { weekday: "short" },
          },
          timeGridWeek: {
            dayHeaderFormat: { weekday: "short", day: "numeric" },
            slotMinHeight: 46,
            dayCellTopClass: "min-h-1",
            dayCellBottomClass: "min-h-2",
          },
          timeGridDay: {
            dayHeaderFormat: { weekday: "long", month: "short", day: "numeric" },
            slotMinHeight: 50,
            dayCellTopClass: "min-h-1",
            dayCellBottomClass: "min-h-2",
          },
          listMonth: {
            listDayFormat: { weekday: "long", month: "short", day: "numeric" },
          },
        }}
      />
    </div>
  );
};

export default CalendarGrid;
