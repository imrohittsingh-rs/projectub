import { useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import { DeleteDustbin01Icon, LinkSlantIcon } from "../../icons";
import Dropdown from "../../Dropdown";
import { BASE_TRANSITION, FAST_TRANSITION } from "../../../utils/motion";
import { STATUS_CONFIG } from "../sharedData";
import { STATUS_OPTIONS } from "./taskHelpers";
import TaskAttachments from "./TaskAttachments";
import TaskDetailsPanel from "./TaskDetailsPanel";
import TaskSubtasks from "./TaskSubtasks";

const TaskCard = ({
  task,
  isExpanded,
  subtasks,
  isDetailLoading,
  canManage,
  draftTitle,
  onToggleExpand,
  onStatusChange,
  onRequestDeleteTask,
  onSubTaskDraftChange,
  onCreateSubTask,
  onToggleSubTask,
  onRequestDeleteSubTask,
}) => {
  const [activeTab, setActiveTab] = useState("subtasks");

  const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.todo;
  const assignee = task.assignedTo;
  const assigneeName = assignee?.fullName || assignee?.username;
  const createdByName = task.assignedBy?.fullName || task.assignedBy?.username;
  const taskOwner = createdByName || assigneeName;
  const attachments = task.attachments ?? [];

  const tabs = [
    { id: "subtasks", label: "Sub Task" },
    { id: "details", label: "Details" },
    { id: "attachments", label: "Attachment", count: attachments.length },
  ];

  const handleHeaderKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggleExpand(task._id);
    }
  };

  return (
    <div className="rounded-[14px] border border-[#ebebeb] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-shadow">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? "Collapse" : "Expand"} ${task.title}`}
        onClick={() => onToggleExpand(task._id)}
        onKeyDown={handleHeaderKeyDown}
        className={`flex cursor-pointer items-center gap-3 px-4 py-4 transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3] sm:px-5 sm:py-[18px] ${
          isExpanded ? "rounded-t-[14px]" : "rounded-[14px]"
        }`}
      >
        <span className={`h-2 w-2 shrink-0 rounded-full ${cfg.dot}`} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[#171717]">
            {task.title}
          </p>
          {(taskOwner || attachments.length > 0) && (
            <div className="mt-0.5 flex items-center gap-2.5 text-xs text-[#8f8f8f]">
              {taskOwner && <span>{taskOwner}</span>}
              {attachments.length > 0 && (
                <span
                  className="inline-flex items-center gap-1"
                  title={`${attachments.length} attachment${attachments.length === 1 ? "" : "s"}`}
                >
                  <LinkSlantIcon className="h-3 w-3 shrink-0" aria-hidden />
                  {attachments.length}
                </span>
              )}
            </div>
          )}
        </div>

        <div onClick={(e) => e.stopPropagation()} className="shrink-0">
          <Dropdown
            value={task.status}
            onChange={(status) => onStatusChange(task, status)}
            options={STATUS_OPTIONS}
            disabled={!canManage}
            align="right"
            ariaLabel={`Status for ${task.title}`}
            buttonClassName={`h-7 rounded-lg border-0 px-2.5 text-xs font-medium disabled:cursor-default ${cfg.badge}`}
            menuClassName="min-w-[144px]"
          />
        </div>

        {canManage && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRequestDeleteTask(task);
            }}
            className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#ffdada] text-[#ff2d3d] transition-colors hover:border-[#ffb8b8] hover:bg-[#fff5f5]"
            aria-label={`Delete ${task.title}`}
          >
            <DeleteDustbin01Icon className="h-3 w-3" aria-hidden />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={BASE_TRANSITION}
            className="overflow-hidden border-t border-[#ebebeb]"
          >
            <div
              role="tablist"
              aria-label={`Sections for ${task.title}`}
              className="flex items-center gap-6 overflow-x-auto overflow-y-hidden border-b border-[#ebebeb] px-4 [scrollbar-width:none] sm:px-5 [&::-webkit-scrollbar]:hidden"
            >
              {tabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0070f3] ${
                      isSelected
                        ? "font-semibold text-[#171717]"
                        : "font-medium text-[#8f8f8f] hover:text-[#171717]"
                    }`}
                  >
                    {tab.label}
                    {tab.count !== undefined && (
                      <span className="ml-1 font-normal text-[#8f8f8f]">
                        ({tab.count})
                      </span>
                    )}
                    {isSelected && (
                      <Motion.span
                        layoutId={`task-tab-indicator-${task._id}`}
                        transition={FAST_TRANSITION}
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#171717]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div role="tabpanel" className="px-4 py-5 sm:px-5 sm:py-6">
              <AnimatePresence mode="wait" initial={false}>
                <Motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={FAST_TRANSITION}
                >
                  {activeTab === "subtasks" && (
                    <TaskSubtasks
                      task={task}
                      subtasks={subtasks}
                      isLoading={isDetailLoading}
                      canManage={canManage}
                      draftTitle={draftTitle}
                      onDraftChange={onSubTaskDraftChange}
                      onCreate={onCreateSubTask}
                      onToggle={onToggleSubTask}
                      onRequestDelete={onRequestDeleteSubTask}
                    />
                  )}

                  {activeTab === "details" && (
                    <TaskDetailsPanel
                      task={task}
                      statusConfig={cfg}
                      assigneeName={assigneeName}
                      createdByName={createdByName}
                    />
                  )}

                  {activeTab === "attachments" && (
                    <TaskAttachments attachments={attachments} />
                  )}
                </Motion.div>
              </AnimatePresence>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TaskCard;
