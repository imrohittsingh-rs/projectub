import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCalendarController } from "@fullcalendar/react";
import { AlertCircleIcon } from "../icons";
import ConfirmDialog from "../ConfirmDialog";
import toast from "../../utils/toast";
import { getProjectMembers } from "../../services/projectService";
import {
  createTask,
  deleteTask,
  updateSubTask,
  updateTask,
} from "../../services/taskService";
import {
  createCalendarReminder,
  createProjectEvent,
  deleteCalendarReminder,
  deleteProjectEvent,
  deleteTaskDeadline,
  getCalendarFeed,
  getCalendarReminders,
  getCalendarTaskDetail,
  getProjectCalendarFeed,
  getProjectUpcomingDeadlines,
  getUpcomingDeadlines,
  rescheduleProjectEvent,
  updateCalendarReminder,
  updateProjectEvent,
  updateTaskSchedule,
} from "../../services/calendarService";
import CalendarHeader from "./CalendarHeader";
import CalendarFilters from "./CalendarFilters";
import CalendarGrid from "./CalendarGrid";
import UpcomingDeadlinesPanel from "./UpcomingDeadlinesPanel";
import RemindersDrawer from "./RemindersDrawer";
import EventFormModal from "./EventFormModal";
import EventDetailModal from "./EventDetailModal";
import TaskDetailModal from "./TaskDetailModal";
import DayScheduleModal from "./DayScheduleModal";
import {
  API_VIEW_TO_FC_VIEW,
  FC_VIEW_TO_API_VIEW,
  getApiErrorMessage,
  isManagerRole,
  mapCalendarItemToFcEvent,
  subtractOneDayDate,
  toLocalDateInput,
} from "./calendarConfig";

const CalendarWorkspace = ({
  projectId: fixedProjectId = null,
  projectRole = null,
  projectMembers = null,
  embedded = false,
}) => {
  const controller = useCalendarController();
  const membersLoadedRef = useRef(new Set());

  // Calendar view state
  const [activeView, setActiveView] = useState("month");
  const [title, setTitle] = useState("");
  const [visibleRange, setVisibleRange] = useState({ start: null, end: null });
  const [displayRange, setDisplayRange] = useState({ start: null, end: null });

  // Filters
  const [selectedProjectId, setSelectedProjectId] = useState(
    fixedProjectId || "all",
  );
  const [scope, setScope] = useState("all");
  const [selectedMemberId, setSelectedMemberId] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedEventType, setSelectedEventType] = useState("all");

  // Data
  const [items, setItems] = useState([]);
  const [authorizedProjects, setAuthorizedProjects] = useState([]);
  const [fetchedMembersMap, setFetchedMembersMap] = useState({});
  const [refreshTick, setRefreshTick] = useState(0);
  const [deadlines, setDeadlines] = useState(null);
  const [remindersData, setRemindersData] = useState({
    reminders: [],
    notifications: { overdueTasks: [], upcomingDeadlines: [] },
  });
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingDeadlines, setLoadingDeadlines] = useState(false);
  const [loadingReminders, setLoadingReminders] = useState(false);
  const [feedError, setFeedError] = useState("");

  // Panels / modals
  const [showDeadlinesPanel, setShowDeadlinesPanel] = useState(false);
  const [showRemindersDrawer, setShowRemindersDrawer] = useState(false);
  const [eventFormState, setEventFormState] = useState({
    open: false,
    mode: "create",
    initialKind: "event",
    initialDate: null,
    initialEvent: null,
  });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [taskModalState, setTaskModalState] = useState({
    open: false,
    loading: false,
    task: null,
    projectId: null,
  });
  const [dayModalState, setDayModalState] = useState({
    open: false,
    date: null,
    items: [],
  });
  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    kind: null, // "event" | "task"
    projectId: null,
    id: null,
    title: "",
    loading: false,
  });

  const projectMembersMap = useMemo(() => {
    if (fixedProjectId && Array.isArray(projectMembers)) {
      return { ...fetchedMembersMap, [fixedProjectId]: projectMembers };
    }
    return fetchedMembersMap;
  }, [fixedProjectId, projectMembers, fetchedMembersMap]);

  // Projects user can manage (create/edit/delete events & tasks)
  const manageableProjects = useMemo(() => {
    if (fixedProjectId) {
      return isManagerRole(projectRole)
        ? [{ _id: fixedProjectId, name: "Current Project", role: projectRole }]
        : [];
    }
    return authorizedProjects.filter((project) => isManagerRole(project.role));
  }, [fixedProjectId, projectRole, authorizedProjects]);

  const canCreate = manageableProjects.length > 0;

  // Combined unique member list for filter dropdown
  const filterMembers = useMemo(() => {
    const activeProjectIds = fixedProjectId
      ? [fixedProjectId]
      : selectedProjectId !== "all"
        ? [selectedProjectId]
        : authorizedProjects.map((p) => p._id);

    const seen = new Map();
    for (const pId of activeProjectIds) {
      const list = projectMembersMap[pId] || [];
      for (const entry of list) {
        const user = entry.user || entry;
        if (user?._id && !seen.has(user._id)) {
          seen.set(user._id, user);
        }
      }
    }
    return Array.from(seen.values());
  }, [fixedProjectId, selectedProjectId, authorizedProjects, projectMembersMap]);

  // Load members for authorized projects (cached by projectService)
  useEffect(() => {
    if (fixedProjectId && Array.isArray(projectMembers)) {
      membersLoadedRef.current.add(fixedProjectId);
      return undefined;
    }

    const projectsToLoad = fixedProjectId
      ? [fixedProjectId]
      : authorizedProjects.map((p) => p._id);

    const missing = projectsToLoad.filter(
      (id) => id && !membersLoadedRef.current.has(id),
    );
    if (missing.length === 0) return undefined;

    let active = true;
    missing.forEach((id) => membersLoadedRef.current.add(id));

    Promise.allSettled(
      missing.map(async (id) => {
        const res = await getProjectMembers(id);
        return { id, list: Array.isArray(res?.data) ? res.data : [] };
      }),
    ).then((results) => {
      if (!active) return;
      const updates = {};
      for (const result of results) {
        if (result.status === "fulfilled") {
          updates[result.value.id] = result.value.list;
        }
      }
      if (Object.keys(updates).length > 0) {
        setFetchedMembersMap((prev) => ({ ...prev, ...updates }));
      }
    });

    return () => {
      active = false;
    };
  }, [fixedProjectId, projectMembers, authorizedProjects]);

  const commonFilterParams = useMemo(() => {
    const params = {};
    if (scope === "mine") params.scope = "mine";
    if (selectedMemberId !== "all") params.memberId = selectedMemberId;
    if (selectedStatus !== "all") params.status = selectedStatus;
    if (selectedEventType !== "all") params.eventType = selectedEventType;
    if (!fixedProjectId && selectedProjectId !== "all") {
      params.projectId = selectedProjectId;
    }
    return params;
  }, [
    scope,
    selectedMemberId,
    selectedStatus,
    selectedEventType,
    fixedProjectId,
    selectedProjectId,
  ]);

  const loadFeed = useCallback(async () => {
    if (!visibleRange.start || !visibleRange.end) return;
    setLoadingFeed(true);
    setFeedError("");
    try {
      const params = {
        ...commonFilterParams,
        view: activeView,
        startDate: toLocalDateInput(visibleRange.start),
        endDate: toLocalDateInput(visibleRange.end),
      };
      const response = fixedProjectId
        ? await getProjectCalendarFeed(fixedProjectId, params)
        : await getCalendarFeed(params);

      const data = response?.data || {};
      setItems(Array.isArray(data.items) ? data.items : []);
      if (!fixedProjectId && Array.isArray(data.authorizedProjects)) {
        setAuthorizedProjects(data.authorizedProjects);
      }
    } catch (error) {
      setFeedError(
        getApiErrorMessage(error, "Unable to load calendar events."),
      );
    } finally {
      setLoadingFeed(false);
    }
  }, [visibleRange.start, visibleRange.end, activeView, fixedProjectId, commonFilterParams]);

  const loadDeadlines = useCallback(async () => {
    setLoadingDeadlines(true);
    try {
      const params = {};
      if (scope === "mine") params.scope = "mine";
      if (selectedMemberId !== "all") params.memberId = selectedMemberId;
      if (selectedStatus !== "all") params.status = selectedStatus;
      if (!fixedProjectId && selectedProjectId !== "all") {
        params.projectId = selectedProjectId;
      }

      const response = fixedProjectId
        ? await getProjectUpcomingDeadlines(fixedProjectId, params)
        : await getUpcomingDeadlines(params);
      setDeadlines(response?.data || null);
    } catch {
      // Keep previous deadlines silently on background refresh failure
    } finally {
      setLoadingDeadlines(false);
    }
  }, [fixedProjectId, scope, selectedMemberId, selectedStatus, selectedProjectId]);

  const loadReminders = useCallback(async () => {
    setLoadingReminders(true);
    try {
      const params = { includeDismissed: "true", hoursAhead: 48 };
      if (fixedProjectId) {
        params.projectId = fixedProjectId;
      } else if (selectedProjectId !== "all") {
        params.projectId = selectedProjectId;
      }
      if (scope === "mine") params.scope = "mine";
      const response = await getCalendarReminders(params);
      setRemindersData(
        response?.data || {
          reminders: [],
          notifications: { overdueTasks: [], upcomingDeadlines: [] },
        },
      );
    } catch {
      // Keep existing state on transient errors
    } finally {
      setLoadingReminders(false);
    }
  }, [fixedProjectId, selectedProjectId, scope]);

  useEffect(() => {
    if (!visibleRange.start || !visibleRange.end) return undefined;
    let active = true;

    const params = {
      ...commonFilterParams,
      view: activeView,
      startDate: toLocalDateInput(visibleRange.start),
      endDate: toLocalDateInput(visibleRange.end),
    };
    const request = fixedProjectId
      ? getProjectCalendarFeed(fixedProjectId, params)
      : getCalendarFeed(params);

    request
      .then((response) => {
        if (!active) return;
        const data = response?.data || {};
        setItems(Array.isArray(data.items) ? data.items : []);
        setFeedError("");
        if (!fixedProjectId && Array.isArray(data.authorizedProjects)) {
          setAuthorizedProjects(data.authorizedProjects);
        }
      })
      .catch((error) => {
        if (!active) return;
        setFeedError(
          getApiErrorMessage(error, "Unable to load calendar events."),
        );
      })
      .finally(() => {
        if (active) setLoadingFeed(false);
      });

    return () => {
      active = false;
    };
  }, [visibleRange.start, visibleRange.end, activeView, fixedProjectId, commonFilterParams, refreshTick]);

  useEffect(() => {
    let active = true;
    const params = {};
    if (scope === "mine") params.scope = "mine";
    if (selectedMemberId !== "all") params.memberId = selectedMemberId;
    if (selectedStatus !== "all") params.status = selectedStatus;
    if (!fixedProjectId && selectedProjectId !== "all") {
      params.projectId = selectedProjectId;
    }

    const request = fixedProjectId
      ? getProjectUpcomingDeadlines(fixedProjectId, params)
      : getUpcomingDeadlines(params);

    request
      .then((response) => {
        if (active) setDeadlines(response?.data || null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDeadlines(false);
      });

    return () => {
      active = false;
    };
  }, [fixedProjectId, scope, selectedMemberId, selectedStatus, selectedProjectId, refreshTick]);

  useEffect(() => {
    let active = true;
    const params = { includeDismissed: "true", hoursAhead: 48 };
    if (fixedProjectId) {
      params.projectId = fixedProjectId;
    } else if (selectedProjectId !== "all") {
      params.projectId = selectedProjectId;
    }
    if (scope === "mine") params.scope = "mine";

    getCalendarReminders(params)
      .then((response) => {
        if (!active) return;
        setRemindersData(
          response?.data || {
            reminders: [],
            notifications: { overdueTasks: [], upcomingDeadlines: [] },
          },
        );
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingReminders(false);
      });

    return () => {
      active = false;
    };
  }, [fixedProjectId, selectedProjectId, scope, refreshTick]);

  const refreshAll = useCallback(() => {
    setLoadingFeed(true);
    setRefreshTick((tick) => tick + 1);
  }, []);

  const fcEvents = useMemo(
    () => items.map(mapCalendarItemToFcEvent),
    [items],
  );

  // FullCalendar callbacks
  const handleDatesSet = useCallback((info) => {
    const viewKey = FC_VIEW_TO_API_VIEW[info.view.type] || "month";
    setActiveView(viewKey);
    setTitle(info.view.title);

    const inclusiveFetchEnd = subtractOneDayDate(info.end);
    const currentInclusiveEnd = subtractOneDayDate(info.view.currentEnd);

    setVisibleRange((prev) => {
      const nextStart = toLocalDateInput(info.start);
      const nextEnd = toLocalDateInput(inclusiveFetchEnd);
      if (
        prev.start &&
        prev.end &&
        toLocalDateInput(prev.start) === nextStart &&
        toLocalDateInput(prev.end) === nextEnd
      ) {
        return prev;
      }
      return { start: info.start, end: inclusiveFetchEnd };
    });

    setDisplayRange({
      start: info.view.currentStart,
      end: currentInclusiveEnd,
    });
  }, []);

  const handleViewChange = useCallback(
    (nextViewKey) => {
      const fcView = API_VIEW_TO_FC_VIEW[nextViewKey];
      if (fcView) {
        controller.changeView(fcView);
      }
    },
    [controller],
  );

  const openTaskDetails = useCallback(async (projectId, taskId, fallbackName = "") => {
    if (!projectId || !taskId) return;
    setTaskModalState({ open: true, loading: true, task: null, projectId });
    try {
      const res = await getCalendarTaskDetail(projectId, taskId);
      const task = res?.data;
      if (task) {
        const projName =
          fallbackName ||
          authorizedProjects.find((p) => p._id === projectId)?.name ||
          "";
        setTaskModalState({
          open: true,
          loading: false,
          task: { ...task, projectName: projName },
          projectId,
        });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to load task details."));
      setTaskModalState({ open: false, loading: false, task: null, projectId: null });
    }
  }, [authorizedProjects]);

  const handleDateClick = useCallback(
    (info) => {
      if (canCreate) {
        setEventFormState({
          open: true,
          mode: "create",
          initialKind: "event",
          initialDate: info.date,
          initialEvent: null,
        });
        return;
      }

      const clickedDay = toLocalDateInput(info.date);
      const dayItems = items.filter((item) => {
        const startDay = toLocalDateInput(item.startDate);
        const endDay = toLocalDateInput(item.endDate || item.startDate);
        return clickedDay >= startDay && clickedDay <= endDay;
      });
      setDayModalState({ open: true, date: info.date, items: dayItems });
    },
    [canCreate, items],
  );

  const handleEventClick = useCallback(
    (info) => {
      info.jsEvent?.preventDefault?.();
      const props = info.event.extendedProps || {};
      const pId = props.project?._id || props.project;
      if (props.eventType === "task" || props.eventType === "deadline") {
        openTaskDetails(pId, props.entityId, props.project?.name || "");
      } else {
        setSelectedEvent(props);
      }
    },
    [openTaskDetails],
  );

  const handleEventDrop = useCallback(
    async (info) => {
      const props = info.event.extendedProps || {};
      if (!props.permissions?.canReschedule) {
        info.revert();
        return;
      }

      const pId = props.project?._id || props.project;
      const entityId = props.entityId;
      const newStart = info.event.start;
      const newEnd = info.event.end;

      try {
        if (props.eventType === "task") {
          const startDate = `${toLocalDateInput(newStart)}T00:00:00.000Z`;
          let dueDate;
          if (props.dueDate) {
            const inclusiveEnd = newEnd ? subtractOneDayDate(newEnd) : newStart;
            dueDate = `${toLocalDateInput(inclusiveEnd)}T23:59:59.999Z`;
          }
          const payload = dueDate !== undefined ? { startDate, dueDate } : { startDate };
          await updateTaskSchedule(pId, entityId, payload);
          toast.success("Task rescheduled");
        } else if (props.eventType === "deadline") {
          const nextDueDay = toLocalDateInput(newStart);
          const payload = { dueDate: `${nextDueDay}T23:59:59.999Z` };
          await updateTaskSchedule(pId, entityId, payload);
          toast.success("Deadline updated");
        } else {
          const isAllDay = Boolean(info.event.allDay);
          const startDate = isAllDay
            ? `${toLocalDateInput(newStart)}T00:00:00.000Z`
            : newStart.toISOString();
          let endDate;
          if (newEnd) {
            endDate = isAllDay
              ? `${toLocalDateInput(subtractOneDayDate(newEnd))}T23:59:59.999Z`
              : newEnd.toISOString();
          }
          await rescheduleProjectEvent(pId, entityId, {
            startDate,
            endDate: endDate ?? null,
            allDay: isAllDay,
          });
          toast.success("Event rescheduled");
        }
        await refreshAll();
      } catch (error) {
        info.revert();
        toast.error(
          getApiErrorMessage(error, "Unable to reschedule this item."),
        );
      }
    },
    [refreshAll],
  );

  // CRUD handlers
  const handleSaveEvent = async (projectId, payload, eventId) => {
    if (eventId) {
      await updateProjectEvent(projectId, eventId, payload);
      toast.success("Event updated");
    } else {
      await createProjectEvent(projectId, payload);
      toast.success("Event created");
    }
    await refreshAll();
  };

  const handleSaveTask = async (projectId, payload) => {
    await createTask(projectId, payload);
    toast.success("Task created");
    await refreshAll();
  };

  const handleUpdateTask = async (projectId, taskId, payload) => {
    await updateTask(projectId, taskId, payload);
    toast.success("Task updated");
    await Promise.all([
      refreshAll(),
      openTaskDetails(projectId, taskId, taskModalState.task?.projectName || ""),
    ]);
  };

  const handleClearDeadline = async (projectId, taskId) => {
    try {
      await deleteTaskDeadline(projectId, taskId);
      toast.success("Deadline removed");
      await Promise.all([
        refreshAll(),
        openTaskDetails(projectId, taskId, taskModalState.task?.projectName || ""),
      ]);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to remove deadline."));
    }
  };

  const handleToggleSubtask = async (projectId, subTaskId, nextCompleted) => {
    try {
      await updateSubTask(projectId, subTaskId, { isCompleted: nextCompleted });
      if (taskModalState.task?._id) {
        await Promise.all([
          openTaskDetails(
            projectId,
            taskModalState.task._id,
            taskModalState.task.projectName || "",
          ),
          loadFeed(),
          loadDeadlines(),
        ]);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to update subtask."));
    }
  };

  const handleCreateReminder = async (payload) => {
    try {
      await createCalendarReminder(payload);
      toast.success("Reminder saved");
      await loadReminders();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to create reminder."));
      throw error;
    }
  };

  const handleToggleDismissReminder = async (reminderId, isDismissed) => {
    try {
      await updateCalendarReminder(reminderId, { isDismissed });
      await loadReminders();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to update reminder."));
    }
  };

  const handleDeleteReminder = async (reminderId) => {
    try {
      await deleteCalendarReminder(reminderId);
      toast.success("Reminder deleted");
      await loadReminders();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete reminder."));
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete.id || !confirmDelete.projectId) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmDelete.kind === "event") {
        await deleteProjectEvent(confirmDelete.projectId, confirmDelete.id);
        toast.success("Event deleted");
        setSelectedEvent(null);
      } else {
        await deleteTask(confirmDelete.projectId, confirmDelete.id);
        toast.success("Task deleted");
        setTaskModalState({ open: false, loading: false, task: null, projectId: null });
      }
      setConfirmDelete({
        open: false,
        kind: null,
        projectId: null,
        id: null,
        title: "",
        loading: false,
      });
      await refreshAll();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete item."));
      setConfirmDelete((prev) => ({ ...prev, loading: false }));
    }
  };

  const overdueCount = deadlines?.counts?.overdue || 0;
  const activeCustomRemindersCount = (remindersData?.reminders || []).filter(
    (r) => !r.isDismissed,
  ).length;
  const reminderAlertCount =
    (remindersData?.notifications?.overdueTasks?.length || 0) +
    (remindersData?.notifications?.upcomingDeadlines?.length || 0) +
    activeCustomRemindersCount;

  const activeTaskProjectMembers =
    projectMembersMap[taskModalState.projectId] || [];

  return (
    <div className={embedded ? "" : "space-y-4"}>
      {feedError && (
        <p
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-[#f9cccc] bg-[#fef2f2] px-4 py-3 text-xs font-medium text-[#c50000]"
        >
          <AlertCircleIcon className="h-4 w-4 shrink-0" aria-hidden />
          {feedError}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#ebebeb] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <CalendarHeader
          title={title}
          rangeStart={displayRange.start}
          rangeEnd={displayRange.end}
          activeView={activeView}
          canCreate={canCreate}
          onPrev={() => controller.prev()}
          onNext={() => controller.next()}
          onToday={() => controller.today()}
          onViewChange={handleViewChange}
          onAddEvent={() =>
            setEventFormState({
              open: true,
              mode: "create",
              initialKind: "event",
              initialDate: new Date(),
              initialEvent: null,
            })
          }
        />

        <CalendarFilters
          showProjectFilter={!fixedProjectId}
          projects={authorizedProjects}
          selectedProjectId={selectedProjectId}
          onProjectChange={setSelectedProjectId}
          scope={scope}
          onScopeChange={setScope}
          members={filterMembers}
          selectedMemberId={selectedMemberId}
          onMemberChange={setSelectedMemberId}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedEventType={selectedEventType}
          onEventTypeChange={setSelectedEventType}
          overdueCount={overdueCount}
          reminderAlertCount={reminderAlertCount}
          showDeadlinesPanel={showDeadlinesPanel}
          onToggleDeadlines={() => setShowDeadlinesPanel((prev) => !prev)}
          onOpenReminders={() => setShowRemindersDrawer(true)}
          onResetFilters={() => {
            if (!fixedProjectId) setSelectedProjectId("all");
            setScope("all");
            setSelectedMemberId("all");
            setSelectedStatus("all");
            setSelectedEventType("all");
          }}
        />

        <div className="relative flex flex-col lg:flex-row">
          <div className="relative min-w-0 flex-1">
            {loadingFeed && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5 bg-[#f2f2f2]"
              >
                <div className="h-full w-1/3 animate-pulse bg-[#171717]" />
              </div>
            )}
            <CalendarGrid
              controller={controller}
              events={fcEvents}
              initialView="dayGridMonth"
              onDatesSet={handleDatesSet}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              onEventDrop={handleEventDrop}
            />
          </div>

          {showDeadlinesPanel && (
            <UpcomingDeadlinesPanel
              deadlines={deadlines}
              loading={loadingDeadlines}
              onClose={() => setShowDeadlinesPanel(false)}
              onSelectTask={(task) =>
                openTaskDetails(
                  task.project?._id || task.project,
                  task._id,
                  task.project?.name || "",
                )
              }
            />
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      <EventFormModal
        isOpen={eventFormState.open}
        mode={eventFormState.mode}
        initialKind={eventFormState.initialKind}
        initialDate={eventFormState.initialDate}
        initialEvent={eventFormState.initialEvent}
        fixedProjectId={fixedProjectId}
        manageableProjects={manageableProjects}
        projectMembersMap={projectMembersMap}
        onClose={() =>
          setEventFormState((prev) => ({ ...prev, open: false }))
        }
        onSaveEvent={handleSaveEvent}
        onSaveTask={handleSaveTask}
      />

      {/* Project Event Detail Modal */}
      <EventDetailModal
        isOpen={Boolean(selectedEvent)}
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onEdit={(event) => {
          setSelectedEvent(null);
          setEventFormState({
            open: true,
            mode: "edit",
            initialKind: "event",
            initialDate: event.startDate,
            initialEvent: event,
          });
        }}
        onDelete={(event) =>
          setConfirmDelete({
            open: true,
            kind: "event",
            projectId: event.project?._id || event.project,
            id: event.entityId || event._id,
            title: event.title,
            loading: false,
          })
        }
        onCreateReminder={handleCreateReminder}
      />

      {/* Task Detail Modal (with interactive subtasks) */}
      <TaskDetailModal
        isOpen={taskModalState.open}
        taskDetail={taskModalState.task}
        loading={taskModalState.loading}
        members={activeTaskProjectMembers}
        onClose={() =>
          setTaskModalState({
            open: false,
            loading: false,
            task: null,
            projectId: null,
          })
        }
        onUpdateTask={handleUpdateTask}
        onClearDeadline={handleClearDeadline}
        onToggleSubtask={handleToggleSubtask}
        onCreateReminder={handleCreateReminder}
        onDeleteTask={(pId, task) =>
          setConfirmDelete({
            open: true,
            kind: "task",
            projectId: pId,
            id: task._id,
            title: task.title,
            loading: false,
          })
        }
      />

      {/* Day Schedule Modal (for Members clicking an empty date) */}
      <DayScheduleModal
        isOpen={dayModalState.open}
        date={dayModalState.date}
        items={dayModalState.items}
        onClose={() =>
          setDayModalState({ open: false, date: null, items: [] })
        }
        onSelectItem={(item) => {
          const pId = item.project?._id || item.project;
          if (item.eventType === "task" || item.eventType === "deadline") {
            openTaskDetails(pId, item.entityId, item.project?.name || "");
          } else {
            setSelectedEvent(item);
          }
        }}
        onSwitchToDayView={(date) => {
          if (date) controller.gotoDate(date);
          controller.changeView("timeGridDay");
        }}
      />

      {/* Reminders & Notifications Drawer */}
      <RemindersDrawer
        isOpen={showRemindersDrawer}
        data={remindersData}
        loading={loadingReminders}
        onClose={() => setShowRemindersDrawer(false)}
        onToggleDismiss={handleToggleDismissReminder}
        onDeleteReminder={handleDeleteReminder}
        onSelectTask={(task) =>
          openTaskDetails(
            task.project?._id || task.project,
            task._id,
            task.project?.name || "",
          )
        }
        onSelectEvent={(event) => setSelectedEvent(event)}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={confirmDelete.open}
        title={confirmDelete.kind === "event" ? "Delete event" : "Delete task"}
        message={`Are you sure you want to delete "${confirmDelete.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loadingLabel="Deleting..."
        loading={confirmDelete.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() =>
          setConfirmDelete({
            open: false,
            kind: null,
            projectId: null,
            id: null,
            title: "",
            loading: false,
          })
        }
      />
    </div>
  );
};

export default CalendarWorkspace;
