import { createElement } from "react";
import {
  CheckTickCircleBrokenIcon,
  CheckTickCircleSolidIcon,
  CheckTickSquareBrokenIcon,
  ClipboardCheckIcon,
} from "../../icons";

const TaskStatsGrid = ({ stats }) => {
  const statCards = [
    {
      label: "Total",
      value: stats.total,
      pill: "All tasks",
      pillCls: "bg-[#eef5ff] text-[#2672d8]",
      Icon: ClipboardCheckIcon,
    },
    {
      label: "Todo",
      value: stats.todo,
      pill: "Not started",
      pillCls: "bg-[#f2f2f2] text-[#4d4d4d]",
      Icon: CheckTickSquareBrokenIcon,
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      pill: "Active work",
      pillCls: "bg-[#fff3e0] text-[#ab570a]",
      Icon: CheckTickCircleBrokenIcon,
    },
    {
      label: "Done",
      value: stats.done,
      pill: "Completed",
      pillCls: "bg-[#d9f7ec] text-[#13795b]",
      Icon: CheckTickCircleSolidIcon,
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statCards.map(({ label, value, pill, pillCls, Icon }) => (
        <div
          key={label}
          className="min-h-[164px] rounded-2xl border border-[#ebebeb] bg-white px-6 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)] sm:px-7 sm:py-6"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[#8f9db2]">
            {label}
          </p>
          <strong className="mt-3 block text-3xl font-semibold leading-none tracking-tight text-[#171717]">
            {value}
          </strong>
          <span
            className={`mt-6 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${pillCls}`}
          >
            {createElement(Icon, {
              className: "h-3.5 w-3.5",
              "aria-hidden": true,
            })}
            {pill}
          </span>
        </div>
      ))}
    </div>
  );
};

export default TaskStatsGrid;
