import { formatTaskDate } from "./taskHelpers";

const TaskDetailsPanel = ({ task, statusConfig, assigneeName, createdByName }) => {
  const createdDate = formatTaskDate(task.createdAt);
  const updatedDate = formatTaskDate(task.updatedAt);

  return (
    <div className="space-y-5">
      <div>
        <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#8f8f8f]">
          Description
        </h4>
        {task.description ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#4d4d4d]">
            {task.description}
          </p>
        ) : (
          <p className="text-sm text-[#8f8f8f]">No description added.</p>
        )}
      </div>

      <dl className="grid grid-cols-1 gap-4 border-t border-[#f2f2f2] pt-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-[#8f8f8f]">Status</dt>
          <dd className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-[#171717]">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${statusConfig.dot}`}
            />
            {statusConfig.label}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[#8f8f8f]">Assigned to</dt>
          <dd className="mt-1 text-sm font-medium text-[#171717]">
            {assigneeName || "Unassigned"}
          </dd>
        </div>
        {createdByName && (
          <div>
            <dt className="text-xs font-medium text-[#8f8f8f]">Created by</dt>
            <dd className="mt-1 text-sm font-medium text-[#171717]">
              {createdByName}
            </dd>
          </div>
        )}
        {(createdDate || updatedDate) && (
          <div>
            <dt className="text-xs font-medium text-[#8f8f8f]">Last updated</dt>
            <dd className="mt-1 text-sm font-medium text-[#171717]">
              {updatedDate || createdDate}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
};

export default TaskDetailsPanel;
