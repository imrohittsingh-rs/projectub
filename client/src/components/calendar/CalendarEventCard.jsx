import { getAvatarUrl, getUserInitials, getUserName } from "../../utils/user";
import { EVENT_TYPE_META, formatShortTime } from "./calendarConfig";

const MiniAvatarStack = ({ users = [] }) => {
  const valid = users.filter(Boolean);
  if (valid.length === 0) return null;
  const visible = valid.slice(0, 2);
  const overflow = valid.length - visible.length;

  return (
    <span className="flex shrink-0 items-center -space-x-1.5">
      {visible.map((person, index) => {
        const avatarUrl = getAvatarUrl(person);
        const name = getUserName(person, "User");
        return (
          <span
            key={person._id || `${name}-${index}`}
            title={name}
            className="inline-flex h-4 w-4 items-center justify-center overflow-hidden rounded-full border border-white bg-[#171717] text-[8px] font-medium text-white"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="h-full w-full object-cover"
              />
            ) : (
              getUserInitials(person)
            )}
          </span>
        );
      })}
      {overflow > 0 && (
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white bg-[#f2f2f2] font-mono text-[8px] font-medium text-[#4d4d4d]">
          +{overflow}
        </span>
      )}
    </span>
  );
};

const CalendarEventCard = ({ info }) => {
  const { event, view, isShort } = info;
  const props = event.extendedProps || {};
  const meta = EVENT_TYPE_META[props.eventType] || EVENT_TYPE_META.project_event;
  const isListView = view?.type?.startsWith("list");
  const isTimeGrid = view?.type?.startsWith("timeGrid") && !event.allDay;

  const people =
    props.eventType === "task" || props.eventType === "deadline"
      ? props.assignedTo
        ? [props.assignedTo]
        : []
      : Array.isArray(props.attendees) && props.attendees.length > 0
        ? props.attendees
        : props.createdBy
          ? [props.createdBy]
          : [];

  const timeLabel = !props.allDay
    ? formatShortTime(props.startDate)
    : props.isOverdue
      ? "Overdue"
      : props.eventType === "deadline"
        ? "Due"
        : "";

  const progress = props.subtaskProgress;
  const showProgress =
    (props.eventType === "task" || props.eventType === "deadline") &&
    progress &&
    progress.total > 0;

  if (isListView) {
    return (
      <div className="flex w-full min-w-0 items-center justify-between gap-3 py-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
            aria-hidden="true"
          />
          <span
            className={`truncate text-sm font-medium ${
              props.status === "done"
                ? "text-[#8f8f8f] line-through"
                : "text-[#171717]"
            }`}
          >
            {event.title}
          </span>
          {props.project?.name && (
            <span className="hidden shrink-0 rounded-sm border border-[#ebebeb] bg-[#fafafa] px-1.5 py-0.5 text-[10px] font-medium text-[#4d4d4d] sm:inline-block">
              {props.project.name}
            </span>
          )}
          <span
            className={`hidden shrink-0 rounded-sm border px-1.5 py-0.5 text-[10px] font-medium md:inline-block ${meta.badgeClass}`}
          >
            {meta.singular}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {showProgress && (
            <span className="font-mono text-[11px] text-[#8f8f8f]">
              {progress.completed}/{progress.total}
            </span>
          )}
          <MiniAvatarStack users={people} />
        </div>
      </div>
    );
  }

  if (isTimeGrid && isShort) {
    return (
      <div className="flex h-full w-full min-w-0 items-center gap-1.5 px-1.5">
        <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-[#171717]">
          {event.title}
        </span>
        {timeLabel && (
          <span className="shrink-0 text-[10px] text-[#4d4d4d]">
            {timeLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-1 px-2 py-1">
      <span
        className={`truncate text-[11.5px] font-medium leading-[15px] ${
          props.status === "done"
            ? "text-[#8f8f8f] line-through"
            : meta.textClass
        }`}
      >
        {event.title}
      </span>

      {(people.length > 0 || showProgress || timeLabel) && (
        <div className="flex min-w-0 items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <MiniAvatarStack users={people} />
            {showProgress && (
              <span className="shrink-0 font-mono text-[9.5px] font-medium text-[#4d4d4d]">
                {progress.completed}/{progress.total}
              </span>
            )}
          </div>
          {timeLabel && (
            <span
              className={`shrink-0 text-[10px] leading-none ${
                props.isOverdue
                  ? "font-medium text-[#c50000]"
                  : "text-[#6b6b6b]"
              }`}
            >
              {timeLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarEventCard;
