import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion as Motion } from "motion/react";
import { AlertCircleIcon, PlusIcon } from "../icons";
import { BASE_TRANSITION } from "../../utils/motion";
import {
  getCachedTasks,
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  createSubTask,
  updateSubTask,
  deleteSubTask,
  getTaskById,
} from "../../services/taskService";
import { TasksTabSkeleton } from "../Skeletons";
import ConfirmDialog from "../ConfirmDialog";
import { ActionBtn } from "./shared";
import toast from "../../utils/toast.js";
import { buildTaskPayload, getTaskStats } from "./tasks/taskHelpers";
import TaskStatsGrid from "./tasks/TaskStatsGrid";
import NewTaskForm from "./tasks/NewTaskForm";
import TaskCard from "./tasks/TaskCard";

const TasksTab = ({ projectId, members, userRole }) => {
  const cachedTasks = getCachedTasks(projectId);
  const [tasks, setTasks] = useState(() => cachedTasks || []);
  const [loading, setLoading] = useState(() => cachedTasks === null);
  const [error, setError] = useState("");
  const [expandedTask, setExpandedTask] = useState(null);
  const [taskDetails, setTaskDetails] = useState({});
  const [detailLoading, setDetailLoading] = useState({});
  const [showNewTask, setShowNewTask] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subTaskDrafts, setSubTaskDrafts] = useState({});
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [subTaskToDelete, setSubTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const canManage = ["admin", "project_admin"].includes(userRole);

  const loadTasks = useCallback(async (force = false) => {
    try {
      setLoading((prev) => (force ? prev : tasks.length === 0));
      const res = await getTasks(projectId, { force });
      setTasks(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setError("Unable to load tasks");
    } finally {
      setLoading(false);
    }
  }, [projectId, tasks.length]);

  useEffect(() => {
    let active = true;
    getTasks(projectId)
      .then((response) => {
        if (active) {
          setTasks(Array.isArray(response?.data) ? response.data : []);
        }
      })
      .catch(() => {
        if (active) setError("Unable to load tasks");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const loadTaskDetail = useCallback(
    async (taskId, force = false) => {
      if (!force && taskDetails[taskId]) return;
      setDetailLoading((prev) => ({ ...prev, [taskId]: true }));
      try {
        const res = await getTaskById(projectId, taskId);
        if (res?.data) {
          setTaskDetails((prev) => ({ ...prev, [taskId]: res.data }));
        }
      } catch {
        // Leave subtasks empty if detail lookup fails
      } finally {
        setDetailLoading((prev) => ({ ...prev, [taskId]: false }));
      }
    },
    [projectId, taskDetails],
  );

  const handleCreateTask = async (form, attachments) => {
    const title = form.title.trim();
    if (title.length < 3) {
      setError("Task title must be at least 3 characters.");
      return false;
    }
    setError("");
    setSubmitting(true);
    try {
      const payload = buildTaskPayload(
        {
          title,
          description: form.description.trim(),
          assignedTo: form.assignedTo,
        },
        attachments,
      );
      await createTask(projectId, payload);
      setShowNewTask(false);
      await loadTasks(true);
      toast.success("Task created");
      return true;
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create task");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleExpand = (taskId) => {
    if (expandedTask === taskId) {
      setExpandedTask(null);
      return;
    }
    setExpandedTask(taskId);
    loadTaskDetail(taskId);
  };

  const handleStatusChange = async (task, status) => {
    try {
      await updateTask(projectId, task._id, {
        title: task.title,
        description: task.description || "",
        assignedTo: task.assignedTo?._id || task.assignedTo || undefined,
        status,
      });
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, status } : t)),
      );
    } catch {
      toast.error("Failed to update task status");
    }
  };

  const handleConfirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(projectId, taskToDelete._id);
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      setTaskDetails((prev) => {
        const next = { ...prev };
        delete next[taskToDelete._id];
        return next;
      });
      setTaskToDelete(null);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setDeleting(false);
    }
  };

  const handleCreateSubTask = async (taskId) => {
    const title = (subTaskDrafts[taskId] || "").trim();
    if (!title) return;
    try {
      await createSubTask(projectId, taskId, { title });
      setSubTaskDrafts((prev) => ({ ...prev, [taskId]: "" }));
      setTaskDetails((prev) => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
      await loadTaskDetail(taskId, true);
      toast.success("Subtask created");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create subtask");
    }
  };

  const handleToggleSubTask = async (taskId, subTask) => {
    const nextCompleted = !subTask.isCompleted;
    const setSubTaskCompleted = (value) =>
      setTaskDetails((prev) => ({
        ...prev,
        [taskId]: {
          ...prev[taskId],
          subtasks: prev[taskId]?.subtasks?.map((st) =>
            st._id === subTask._id ? { ...st, isCompleted: value } : st,
          ),
        },
      }));

    // Update immediately so the checkbox and celebration stay in sync
    setSubTaskCompleted(nextCompleted);

    try {
      await updateSubTask(projectId, subTask._id, {
        isCompleted: nextCompleted,
      });
    } catch {
      setSubTaskCompleted(subTask.isCompleted);
      toast.error("Failed to update subtask");
    }
  };

  const handleConfirmDeleteSubTask = async () => {
    if (!subTaskToDelete) return;
    const { taskId, subTask } = subTaskToDelete;
    setDeleting(true);
    try {
      await deleteSubTask(projectId, subTask._id);
      setTaskDetails((prev) => ({
        ...prev,
        [taskId]: {
          ...prev[taskId],
          subtasks: prev[taskId]?.subtasks?.filter(
            (st) => st._id !== subTask._id,
          ),
        },
      }));
      setSubTaskToDelete(null);
      toast.success("Subtask deleted");
    } catch {
      toast.error("Failed to delete subtask");
    } finally {
      setDeleting(false);
    }
  };

  const stats = useMemo(() => getTaskStats(tasks), [tasks]);

  if (loading) return <TasksTabSkeleton />;

  return (
    <div>
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-[#fecaca] bg-[#fff5f5] px-3 py-2 text-xs text-[#c50000]">
          <AlertCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </div>
      )}

      <TaskStatsGrid stats={stats} />

      {canManage && (
        <div className="mb-4">
          <AnimatePresence mode="wait" initial={false}>
            {!showNewTask ? (
              <Motion.div
                key="new-task-btn"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
              >
                <ActionBtn onClick={() => setShowNewTask(true)}>
                  <PlusIcon className="h-3.5 w-3.5" aria-hidden />
                  New Task
                </ActionBtn>
              </Motion.div>
            ) : (
              <Motion.div
                key="new-task-form"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={BASE_TRANSITION}
              >
                <NewTaskForm
                  members={members}
                  submitting={submitting}
                  onSubmit={handleCreateTask}
                  onCancel={() => setShowNewTask(false)}
                />
              </Motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-[6px] border border-[#ebebeb] bg-white px-4 py-10 text-center">
          <p className="text-sm font-medium text-[#171717]">No tasks yet</p>
          <p className="mt-1 text-xs text-[#8f8f8f]">
            {canManage
              ? "Create the first task to get started."
              : "Tasks will appear here once created."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              isExpanded={expandedTask === task._id}
              subtasks={taskDetails[task._id]?.subtasks ?? []}
              isDetailLoading={Boolean(detailLoading[task._id])}
              canManage={canManage}
              draftTitle={subTaskDrafts[task._id] || ""}
              onToggleExpand={handleToggleExpand}
              onStatusChange={handleStatusChange}
              onRequestDeleteTask={setTaskToDelete}
              onSubTaskDraftChange={(taskId, value) =>
                setSubTaskDrafts((prev) => ({ ...prev, [taskId]: value }))
              }
              onCreateSubTask={handleCreateSubTask}
              onToggleSubTask={handleToggleSubTask}
              onRequestDeleteSubTask={(taskId, subTask) =>
                setSubTaskToDelete({ taskId, subTask })
              }
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete task"
        message={`Are you sure you want to delete "${taskToDelete?.title || "this task"}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loadingLabel="Deleting..."
        loading={deleting}
        onConfirm={handleConfirmDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(subTaskToDelete)}
        title="Delete subtask"
        message={`Are you sure you want to delete "${subTaskToDelete?.subTask?.title || "this subtask"}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loadingLabel="Deleting..."
        loading={deleting}
        onConfirm={handleConfirmDeleteSubTask}
        onCancel={() => setSubTaskToDelete(null)}
      />
    </div>
  );
};

export default TasksTab;
