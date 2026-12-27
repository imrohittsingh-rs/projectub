import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import {
  CheckTickSquareSolidIcon,
  MultipleCrossCancelIcon,
  PlusIcon,
} from "../../icons";
import CelebrationBurst from "../../CelebrationBurst";
import { SubtasksSkeleton } from "../../Skeletons";
import { FAST_TRANSITION } from "../../../utils/motion";

const TaskSubtasks = ({
  task,
  subtasks,
  isLoading,
  canManage,
  draftTitle,
  onDraftChange,
  onCreate,
  onToggle,
  onRequestDelete,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [celebrating, setCelebrating] = useState({});
  const timersRef = useRef({});
  const burstCounterRef = useRef(0);
  const completedCount = subtasks.filter((st) => st.isCompleted).length;

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const handleToggleWithCelebration = (st) => {
    if (!st.isCompleted) {
      burstCounterRef.current += 1;
      const burstKey = burstCounterRef.current;
      setCelebrating((prev) => ({ ...prev, [st._id]: burstKey }));
      window.clearTimeout(timersRef.current[st._id]);
      timersRef.current[st._id] = window.setTimeout(() => {
        setCelebrating((prev) => {
          if (prev[st._id] !== burstKey) return prev;
          const next = { ...prev };
          delete next[st._id];
          return next;
        });
      }, 650);
    }
    onToggle(task._id, st);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    await onCreate(task._id);
  };

  return (
    <div>
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <h4 className="truncate text-sm font-semibold text-[#171717]">
          {task.title}
        </h4>
        {subtasks.length > 0 && (
          <span className="shrink-0 text-sm font-medium text-[#4d4d4d]">
            {completedCount} of {subtasks.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <SubtasksSkeleton />
      ) : subtasks.length > 0 ? (
        <ul className="space-y-2.5">
          {subtasks.map((st) => (
            <li
              key={st._id}
              onClick={() => handleToggleWithCelebration(st)}
              className="flex min-h-12 cursor-pointer select-none items-center gap-3 rounded-lg border border-[#ebebeb] bg-white px-4 py-3 transition-colors hover:border-[#d9d9d9] hover:bg-[#fafafa]"
            >
              <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                {celebrating[st._id] && (
                  <CelebrationBurst key={celebrating[st._id]} />
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleWithCelebration(st);
                  }}
                  aria-label={
                    st.isCompleted
                      ? `Mark "${st.title}" as incomplete`
                      : `Mark "${st.title}" as complete`
                  }
                  aria-pressed={Boolean(st.isCompleted)}
                  className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070f3]"
                >
                  {st.isCompleted ? (
                    <span
                      className={`flex h-5 w-5 items-center justify-center text-[#22a559] transition-colors hover:text-[#1c8e4b] ${
                        celebrating[st._id] ? "animate-checkbox-pop" : ""
                      }`}
                    >
                      <CheckTickSquareSolidIcon
                        className="h-5 w-5"
                        aria-hidden
                      />
                    </span>
                  ) : (
                    <span className="h-5 w-5 rounded-[5px] border border-[#cfcfcf] bg-white transition-colors hover:border-[#171717]" />
                  )}
                </button>
              </span>
              <span className="min-w-0 flex-1 text-sm leading-5">
                <span
                  className={`subtask-label ${
                    st.isCompleted
                      ? "subtask-label-done text-[#8f8f8f]"
                      : "font-medium text-[#171717]"
                  }`}
                >
                  {st.title}
                </span>
              </span>
              {canManage && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRequestDelete(task._id, st);
                  }}
                  aria-label={`Delete subtask ${st.title}`}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#a1a1a1] transition-colors hover:bg-[#fff5f5] hover:text-[#ee0000]"
                >
                  <MultipleCrossCancelIcon
                    className="h-3.5 w-3.5"
                    aria-hidden
                  />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        !showAddForm && (
          <div className="rounded-lg border border-dashed border-[#e2e2e2] bg-[#fafafa] px-4 py-6 text-center">
            <p className="text-sm text-[#8f8f8f]">No subtasks yet.</p>
            {canManage && (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="mt-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#171717] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#4d4d4d]"
              >
                <PlusIcon className="h-3.5 w-3.5" aria-hidden />
                Create Subtask
              </button>
            )}
          </div>
        )
      )}

      <AnimatePresence initial={false}>
        {canManage && showAddForm && (
          <Motion.form
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={FAST_TRANSITION}
            onSubmit={handleSubmit}
            className="mt-3 flex flex-col gap-2 rounded-lg border border-[#ebebeb] bg-[#fafafa] p-3 sm:flex-row"
          >
          <input
            type="text"
            autoFocus
            placeholder="Subtask title..."
            aria-label={`Subtask title for ${task.title}`}
            value={draftTitle}
            onChange={(e) => onDraftChange(task._id, e.target.value)}
            className="h-9 min-w-0 flex-1 rounded-md border border-[#ebebeb] bg-white px-3 text-sm text-[#171717] placeholder:text-[#a1a1a1] transition-colors focus:border-[#171717] focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!draftTitle.trim()}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#171717] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#4d4d4d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PlusIcon className="h-3.5 w-3.5" aria-hidden />
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                onDraftChange(task._id, "");
                setShowAddForm(false);
              }}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-[#ebebeb] bg-white px-3.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#fafafa]"
            >
              Cancel
            </button>
          </div>
          </Motion.form>
        )}
      </AnimatePresence>

      {canManage && subtasks.length > 0 && !showAddForm && (
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="mt-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#ebebeb] bg-white px-3.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#fafafa]"
        >
          <PlusIcon className="h-3.5 w-3.5" aria-hidden />
          Add Subtask
        </button>
      )}
    </div>
  );
};

export default TaskSubtasks;
