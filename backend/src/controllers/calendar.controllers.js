import mongoose from "mongoose";
import { Project } from "../models/project.models.js";
import { ProjectMember } from "../models/projectmember.models.js";
import { Task } from "../models/task.models.js";
import { Subtask } from "../models/subtask.model.js";
import { CalendarEvent } from "../models/calendarEvent.models.js";
import { CalendarReminder } from "../models/calendarReminder.models.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import {
  UserRoleEnum,
  TaskStatus,
  AvailableTaskStatus,
  CalendarEventTypeEnum,
  AvailableCalendarEventTypes,
  AvailableProjectEventTypes,
  CalendarViewEnum,
  CalendarReminderTargetEnum,
} from "../utils/constants.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const parseTzOffset = (rawOffset) => {
  if (rawOffset === undefined || rawOffset === null || rawOffset === "") {
    return 0;
  }
  const parsed = Number(rawOffset);
  if (!Number.isInteger(parsed) || parsed < -840 || parsed > 840) {
    throw new ApiError(400, "tzOffset must be an integer between -840 and 840");
  }
  return parsed;
};

const getLocalDayBounds = (referenceDate, tzOffsetMinutes = 0) => {
  const localMs = referenceDate.getTime() - tzOffsetMinutes * 60 * 1000;
  const local = new Date(localMs);
  const startOfDay = new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) +
      tzOffsetMinutes * 60 * 1000,
  );
  const endOfDay = new Date(startOfDay.getTime() + DAY_MS - 1);
  return { startOfDay, endOfDay, local };
};

const parseBoundaryDate = (rawValue, boundary, tzOffsetMinutes = 0) => {
  if (typeof rawValue === "string" && DATE_ONLY_REGEX.test(rawValue)) {
    const [year, month, day] = rawValue.split("-").map(Number);
    const startUtc =
      Date.UTC(year, month - 1, day) + tzOffsetMinutes * 60 * 1000;
    return new Date(boundary === "end" ? startUtc + DAY_MS - 1 : startUtc);
  }
  const parsed = new Date(rawValue);
  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(400, `Invalid ${boundary}Date`);
  }
  return parsed;
};

const parseOptionalDateField = (value, fieldName) => {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(400, `Invalid ${fieldName}`);
  }
  return parsed;
};

const assertValidDateRange = (startDate, endDate, endFieldName = "endDate") => {
  if (startDate && endDate && endDate < startDate) {
    throw new ApiError(400, `${endFieldName} must be on or after startDate`);
  }
};

const assertValidObjectId = (id, label = "ID") => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
};

const resolveCalendarRange = ({
  view,
  date,
  startDate,
  endDate,
  tzOffsetMinutes = 0,
}) => {
  const resolvedView = view || CalendarViewEnum.MONTH;

  if (startDate || endDate) {
    const rangeStart = startDate
      ? parseBoundaryDate(startDate, "start", tzOffsetMinutes)
      : null;
    const rangeEnd = endDate
      ? parseBoundaryDate(endDate, "end", tzOffsetMinutes)
      : null;
    if (rangeStart && rangeEnd && rangeEnd < rangeStart) {
      throw new ApiError(400, "endDate must be on or after startDate");
    }
    return { view: resolvedView, startDate: rangeStart, endDate: rangeEnd };
  }

  const refDate = date
    ? parseBoundaryDate(date, "start", tzOffsetMinutes)
    : new Date();
  const { startOfDay, endOfDay, local } = getLocalDayBounds(
    refDate,
    tzOffsetMinutes,
  );

  if (resolvedView === CalendarViewEnum.DAY) {
    return { view: resolvedView, startDate: startOfDay, endDate: endOfDay };
  }

  if (resolvedView === CalendarViewEnum.WEEK) {
    const daysSinceMonday = (local.getUTCDay() + 6) % 7;
    const startOfWeek = new Date(startOfDay.getTime() - daysSinceMonday * DAY_MS);
    const endOfWeek = new Date(startOfWeek.getTime() + 7 * DAY_MS - 1);
    return { view: resolvedView, startDate: startOfWeek, endDate: endOfWeek };
  }

  if (resolvedView === CalendarViewEnum.AGENDA) {
    const agendaEnd = new Date(startOfDay.getTime() + 30 * DAY_MS - 1);
    return { view: resolvedView, startDate: startOfDay, endDate: agendaEnd };
  }

  // Default: month view
  const startOfMonth = new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) +
      tzOffsetMinutes * 60 * 1000,
  );
  const endOfMonth = new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 1) +
      tzOffsetMinutes * 60 * 1000 -
      1,
  );
  return { view: resolvedView, startDate: startOfMonth, endDate: endOfMonth };
};

const parseListFilter = (rawValue, allowedValues, fieldName) => {
  if (!rawValue) return null;
  const items = String(rawValue)
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (items.length === 0) return null;
  const invalid = items.filter((entry) => !allowedValues.includes(entry));
  if (invalid.length > 0) {
    throw new ApiError(
      400,
      `Invalid ${fieldName}: ${invalid.join(", ")}. Allowed values: ${allowedValues.join(", ")}`,
    );
  }
  return [...new Set(items)];
};

const parseMemberFilter = (rawValue, currentUserId) => {
  if (!rawValue) return null;
  const tokens = String(rawValue)
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;

  const objectIds = [];
  const seen = new Set();

  for (const token of tokens) {
    const resolved = token === "me" ? currentUserId.toString() : token;
    if (!mongoose.isValidObjectId(resolved)) {
      throw new ApiError(400, `Invalid member ID: ${token}`);
    }
    if (!seen.has(resolved)) {
      seen.add(resolved);
      objectIds.push(new mongoose.Types.ObjectId(resolved));
    }
  }
  return objectIds;
};

const getAuthorizedProjects = async (userId, requestedProjectId = null) => {
  if (requestedProjectId) {
    assertValidObjectId(requestedProjectId, "projectId");
  }

  const memberships = await ProjectMember.find({
    user: new mongoose.Types.ObjectId(userId),
  })
    .select("project role")
    .populate("project", "name description")
    .lean();

  const validMemberships = memberships
    .filter((membership) => membership.project)
    .map((membership) => ({
      _id: membership.project._id,
      name: membership.project.name,
      role: membership.role,
    }));

  if (requestedProjectId) {
    const match = validMemberships.find(
      (project) => project._id.toString() === requestedProjectId.toString(),
    );
    if (!match) {
      throw new ApiError(403, "You do not have access to this project calendar");
    }
    return [match];
  }

  return validMemberships;
};

const getSubtaskProgressMap = async (taskIds) => {
  if (!taskIds || taskIds.length === 0) {
    return new Map();
  }

  const stats = await Subtask.aggregate([
    {
      $match: {
        task: { $in: taskIds },
      },
    },
    {
      $group: {
        _id: "$task",
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: ["$isCompleted", 1, 0] },
        },
      },
    },
  ]);

  const progressMap = new Map();
  for (const row of stats) {
    const total = row.total || 0;
    const completed = row.completed || 0;
    progressMap.set(row._id.toString(), {
      total,
      completed,
      percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
    });
  }
  return progressMap;
};

const canManageCalendarRole = (role) =>
  role === UserRoleEnum.ADMIN || role === UserRoleEnum.PROJECT_ADMIN;

const formatTaskPermissions = (role) => {
  const canManage = canManageCalendarRole(role);
  return {
    canEdit: canManage,
    canDelete: canManage,
    canReschedule: canManage,
    canChangeStatus: canManage,
    canMarkSubtasksComplete: true,
  };
};

const formatEventPermissions = (role) => {
  const canManage = canManageCalendarRole(role);
  return {
    canEdit: canManage,
    canDelete: canManage,
    canReschedule: canManage,
  };
};

const isTaskOverdue = (task, startOfToday) =>
  Boolean(
    task.dueDate &&
      task.status !== TaskStatus.DONE &&
      new Date(task.dueDate) < startOfToday,
  );

const assertAttendeesAreProjectMembers = async (projectId, attendeeIds) => {
  if (!attendeeIds || attendeeIds.length === 0) return [];
  const uniqueIds = [...new Set(attendeeIds.map((id) => id.toString()))];
  const objectIds = uniqueIds.map((id) => new mongoose.Types.ObjectId(id));

  const members = await ProjectMember.find({
    project: new mongoose.Types.ObjectId(projectId),
    user: { $in: objectIds },
  })
    .select("user")
    .lean();

  const memberSet = new Set(members.map((member) => member.user.toString()));
  const nonMembers = uniqueIds.filter((id) => !memberSet.has(id));
  if (nonMembers.length > 0) {
    throw new ApiError(
      400,
      "All event attendees must be members of the project",
    );
  }
  return objectIds;
};

const buildCalendarFeedResponse = async ({
  userId,
  authorizedProjects,
  queryParams,
  includeRoleMeta = false,
}) => {
  const tzOffsetMinutes = parseTzOffset(queryParams.tzOffset);
  const range = resolveCalendarRange({
    view: queryParams.view,
    date: queryParams.date,
    startDate: queryParams.startDate,
    endDate: queryParams.endDate,
    tzOffsetMinutes,
  });

  const requestedTypes =
    parseListFilter(
      queryParams.eventType,
      AvailableCalendarEventTypes,
      "eventType",
    ) || AvailableCalendarEventTypes;

  const statusFilter = parseListFilter(
    queryParams.status,
    AvailableTaskStatus,
    "status",
  );

  let memberObjectIds = parseMemberFilter(
    queryParams.memberId || queryParams.assignedTo,
    userId,
  );

  if (queryParams.scope === "mine") {
    const meId = new mongoose.Types.ObjectId(userId);
    memberObjectIds = [meId];
  }

  const summary = {
    total: 0,
    tasks: 0,
    deadlines: 0,
    milestones: 0,
    meetings: 0,
    projectEvents: 0,
    overdue: 0,
  };

  if (authorizedProjects.length === 0) {
    return {
      items: [],
      range: {
        view: range.view,
        startDate: range.startDate,
        endDate: range.endDate,
      },
      summary,
      authorizedProjects: [],
    };
  }

  const projectIds = authorizedProjects.map((project) => project._id);
  const roleByProjectId = new Map(
    authorizedProjects.map((project) => [project._id.toString(), project.role]),
  );
  const projectById = new Map(
    authorizedProjects.map((project) => [
      project._id.toString(),
      { _id: project._id, name: project.name },
    ]),
  );

  const { startOfDay: startOfToday } = getLocalDayBounds(
    new Date(),
    tzOffsetMinutes,
  );

  const wantsTasks = requestedTypes.includes(CalendarEventTypeEnum.TASK);
  const wantsDeadlines = requestedTypes.includes(CalendarEventTypeEnum.DEADLINE);
  const requestedProjectEventTypes = requestedTypes.filter((type) =>
    AvailableProjectEventTypes.includes(type),
  );
  // If filtering explicitly by task status, exclude project events (they have no task status)
  const shouldFetchProjectEvents =
    requestedProjectEventTypes.length > 0 && !statusFilter;

  const taskConditions = [
    { project: { $in: projectIds } },
    {
      $or: [{ startDate: { $ne: null } }, { dueDate: { $ne: null } }],
    },
  ];

  if (statusFilter) {
    taskConditions.push({ status: { $in: statusFilter } });
  }
  if (memberObjectIds) {
    taskConditions.push({ assignedTo: { $in: memberObjectIds } });
  }

  const rangeStart = range.startDate;
  const rangeEnd = range.endDate;

  if (rangeStart || rangeEnd) {
    const overlapChecks = [];
    if (rangeStart && rangeEnd) {
      overlapChecks.push(
        {
          startDate: { $ne: null, $lte: rangeEnd },
          dueDate: { $ne: null, $gte: rangeStart },
        },
        {
          startDate: { $gte: rangeStart, $lte: rangeEnd },
          dueDate: null,
        },
        {
          startDate: null,
          dueDate: { $gte: rangeStart, $lte: rangeEnd },
        },
      );
    } else if (rangeStart) {
      overlapChecks.push(
        { dueDate: { $gte: rangeStart } },
        { dueDate: null, startDate: { $gte: rangeStart } },
      );
    } else if (rangeEnd) {
      overlapChecks.push(
        { startDate: { $lte: rangeEnd } },
        { startDate: null, dueDate: { $lte: rangeEnd } },
      );
    }
    taskConditions.push({ $or: overlapChecks });
  }

  const eventQuery = {
    project: { $in: projectIds },
    type: { $in: requestedProjectEventTypes },
  };
  const eventAndConditions = [];

  if (memberObjectIds) {
    eventAndConditions.push({
      $or: [
        { createdBy: { $in: memberObjectIds } },
        { attendees: { $in: memberObjectIds } },
      ],
    });
  }

  if (rangeStart && rangeEnd) {
    eventAndConditions.push({
      $or: [
        {
          endDate: { $ne: null, $gte: rangeStart },
          startDate: { $lte: rangeEnd },
        },
        {
          endDate: null,
          startDate: { $gte: rangeStart, $lte: rangeEnd },
        },
      ],
    });
  } else if (rangeStart) {
    eventAndConditions.push({
      $or: [
        { endDate: { $gte: rangeStart } },
        { endDate: null, startDate: { $gte: rangeStart } },
      ],
    });
  } else if (rangeEnd) {
    eventAndConditions.push({ startDate: { $lte: rangeEnd } });
  }

  if (eventAndConditions.length > 0) {
    eventQuery.$and = eventAndConditions;
  }

  const [tasks, projectEvents] = await Promise.all([
    wantsTasks || wantsDeadlines
      ? Task.find({ $and: taskConditions })
          .populate("assignedTo", "username fullName avatar")
          .populate("assignedBy", "username fullName avatar")
          .lean()
      : Promise.resolve([]),
    shouldFetchProjectEvents
      ? CalendarEvent.find(eventQuery)
          .populate("createdBy", "username fullName avatar")
          .populate("attendees", "username fullName avatar")
          .lean()
      : Promise.resolve([]),
  ]);

  const progressMap = await getSubtaskProgressMap(tasks.map((task) => task._id));
  const items = [];
  const overdueTaskIds = new Set();

  for (const task of tasks) {
    const projectIdStr = task.project.toString();
    const role = roleByProjectId.get(projectIdStr);
    const projectInfo = projectById.get(projectIdStr);
    const overdue = isTaskOverdue(task, startOfToday);
    if (overdue) {
      overdueTaskIds.add(task._id.toString());
    }
    const subtaskProgress = progressMap.get(task._id.toString()) || {
      total: 0,
      completed: 0,
      percentage: 0,
    };
    const permissions = formatTaskPermissions(role);

    if (wantsTasks) {
      const effectiveStart = task.startDate || task.dueDate;
      const effectiveEnd = task.dueDate || task.startDate;
      items.push({
        id: `task:${task._id}`,
        entityId: task._id,
        eventType: CalendarEventTypeEnum.TASK,
        title: task.title,
        description: task.description || "",
        project: projectInfo,
        startDate: effectiveStart,
        endDate: effectiveEnd,
        dueDate: task.dueDate || null,
        allDay: true,
        status: task.status,
        isOverdue: overdue,
        assignedTo: task.assignedTo || null,
        assignedBy: task.assignedBy || null,
        subtaskProgress,
        permissions,
      });
      summary.tasks += 1;
    }

    if (wantsDeadlines && task.dueDate) {
      const dueInRange =
        (!rangeStart || new Date(task.dueDate) >= rangeStart) &&
        (!rangeEnd || new Date(task.dueDate) <= rangeEnd);
      if (dueInRange) {
        items.push({
          id: `deadline:${task._id}`,
          entityId: task._id,
          eventType: CalendarEventTypeEnum.DEADLINE,
          title: task.title,
          description: task.description || "",
          project: projectInfo,
          startDate: task.dueDate,
          endDate: task.dueDate,
          dueDate: task.dueDate,
          allDay: true,
          status: task.status,
          isOverdue: overdue,
          assignedTo: task.assignedTo || null,
          assignedBy: task.assignedBy || null,
          subtaskProgress,
          permissions,
        });
        summary.deadlines += 1;
      }
    }
  }

  for (const event of projectEvents) {
    const projectIdStr = event.project.toString();
    const role = roleByProjectId.get(projectIdStr);
    const projectInfo = projectById.get(projectIdStr);

    items.push({
      id: `event:${event._id}`,
      entityId: event._id,
      eventType: event.type,
      title: event.title,
      description: event.description || "",
      project: projectInfo,
      startDate: event.startDate,
      endDate: event.endDate || event.startDate,
      allDay: event.allDay,
      status: null,
      isOverdue: false,
      location: event.location || "",
      attendees: event.attendees || [],
      createdBy: event.createdBy || null,
      permissions: formatEventPermissions(role),
    });

    if (event.type === CalendarEventTypeEnum.MILESTONE) {
      summary.milestones += 1;
    } else if (event.type === CalendarEventTypeEnum.MEETING) {
      summary.meetings += 1;
    } else {
      summary.projectEvents += 1;
    }
  }

  items.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  summary.total = items.length;
  summary.overdue = overdueTaskIds.size;

  const responsePayload = {
    items,
    range: {
      view: range.view,
      startDate: range.startDate,
      endDate: range.endDate,
    },
    summary,
  };

  if (includeRoleMeta && authorizedProjects.length === 1) {
    responsePayload.role = authorizedProjects[0].role;
    responsePayload.project = {
      _id: authorizedProjects[0]._id,
      name: authorizedProjects[0].name,
    };
  } else {
    responsePayload.authorizedProjects = authorizedProjects;
  }

  return responsePayload;
};

const buildUpcomingDeadlinesPayload = async ({
  userId,
  authorizedProjects,
  queryParams,
}) => {
  const tzOffsetMinutes = parseTzOffset(queryParams.tzOffset);
  const statusFilter = parseListFilter(
    queryParams.status,
    AvailableTaskStatus,
    "status",
  );
  let memberObjectIds = parseMemberFilter(
    queryParams.memberId || queryParams.assignedTo,
    userId,
  );
  if (queryParams.scope === "mine") {
    memberObjectIds = [new mongoose.Types.ObjectId(userId)];
  }

  const empty = {
    overdue: [],
    dueToday: [],
    dueTomorrow: [],
    dueThisWeek: [],
    completed: [],
    counts: {
      overdue: 0,
      dueToday: 0,
      dueTomorrow: 0,
      dueThisWeek: 0,
      completed: 0,
    },
  };

  if (authorizedProjects.length === 0) {
    return empty;
  }

  const projectIds = authorizedProjects.map((project) => project._id);
  const roleByProjectId = new Map(
    authorizedProjects.map((project) => [project._id.toString(), project.role]),
  );
  const projectById = new Map(
    authorizedProjects.map((project) => [
      project._id.toString(),
      { _id: project._id, name: project.name },
    ]),
  );

  const filter = {
    project: { $in: projectIds },
    dueDate: { $ne: null },
  };
  if (statusFilter) {
    filter.status = { $in: statusFilter };
  }
  if (memberObjectIds) {
    filter.assignedTo = { $in: memberObjectIds };
  }

  const tasks = await Task.find(filter)
    .sort({ dueDate: 1 })
    .populate("assignedTo", "username fullName avatar")
    .populate("assignedBy", "username fullName avatar")
    .lean();

  const progressMap = await getSubtaskProgressMap(tasks.map((task) => task._id));

  const { startOfDay: startOfToday, endOfDay: endOfToday, local } =
    getLocalDayBounds(new Date(), tzOffsetMinutes);
  const startOfTomorrow = new Date(startOfToday.getTime() + DAY_MS);
  const endOfTomorrow = new Date(endOfToday.getTime() + DAY_MS);
  const daysSinceMonday = (local.getUTCDay() + 6) % 7;
  const endOfWeek = new Date(
    startOfToday.getTime() + (7 - daysSinceMonday) * DAY_MS - 1,
  );

  const overdue = [];
  const dueToday = [];
  const dueTomorrow = [];
  const dueThisWeek = [];
  const completed = [];

  for (const task of tasks) {
    const projectIdStr = task.project.toString();
    const role = roleByProjectId.get(projectIdStr);
    const due = new Date(task.dueDate);
    const enriched = {
      _id: task._id,
      title: task.title,
      description: task.description || "",
      project: projectById.get(projectIdStr),
      startDate: task.startDate || null,
      dueDate: task.dueDate,
      status: task.status,
      assignedTo: task.assignedTo || null,
      assignedBy: task.assignedBy || null,
      subtaskProgress: progressMap.get(task._id.toString()) || {
        total: 0,
        completed: 0,
        percentage: 0,
      },
      isOverdue: isTaskOverdue(task, startOfToday),
      permissions: formatTaskPermissions(role),
    };

    if (task.status === TaskStatus.DONE) {
      completed.push(enriched);
      continue;
    }

    if (due < startOfToday) {
      overdue.push(enriched);
    } else if (due >= startOfToday && due <= endOfToday) {
      dueToday.push(enriched);
    } else if (due >= startOfTomorrow && due <= endOfTomorrow) {
      dueTomorrow.push(enriched);
    } else if (due > endOfTomorrow && due <= endOfWeek) {
      dueThisWeek.push(enriched);
    }
  }

  return {
    overdue,
    dueToday,
    dueTomorrow,
    dueThisWeek,
    completed,
    counts: {
      overdue: overdue.length,
      dueToday: dueToday.length,
      dueTomorrow: dueTomorrow.length,
      dueThisWeek: dueThisWeek.length,
      completed: completed.length,
    },
  };
};

// GET /api/v1/calendar
const getGlobalCalendar = asyncHandler(async (req, res) => {
  const authorizedProjects = await getAuthorizedProjects(
    req.user._id,
    req.query.projectId || null,
  );
  const payload = await buildCalendarFeedResponse({
    userId: req.user._id,
    authorizedProjects,
    queryParams: req.query,
    includeRoleMeta: false,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, payload, "Calendar items fetched successfully"),
    );
});

// GET /api/v1/calendar/projects/:projectId
const getProjectCalendar = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const project = await Project.findById(projectId).select("name").lean();
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const authorizedProjects = [
    { _id: project._id, name: project.name, role: req.user.role },
  ];

  const payload = await buildCalendarFeedResponse({
    userId: req.user._id,
    authorizedProjects,
    queryParams: req.query,
    includeRoleMeta: true,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        payload,
        "Project calendar fetched successfully",
      ),
    );
});

// GET /api/v1/calendar/projects/:projectId/events
const getProjectEvents = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const tzOffsetMinutes = parseTzOffset(req.query.tzOffset);

  const filter = {
    project: new mongoose.Types.ObjectId(projectId),
  };

  const types = parseListFilter(
    req.query.type || req.query.eventType,
    AvailableProjectEventTypes,
    "type",
  );
  if (types) {
    filter.type = { $in: types };
  }

  let memberObjectIds = parseMemberFilter(req.query.memberId, req.user._id);
  if (req.query.scope === "mine") {
    memberObjectIds = [new mongoose.Types.ObjectId(req.user._id)];
  }
  const andConditions = [];
  if (memberObjectIds) {
    andConditions.push({
      $or: [
        { createdBy: { $in: memberObjectIds } },
        { attendees: { $in: memberObjectIds } },
      ],
    });
  }

  if (req.query.startDate || req.query.endDate) {
    const rangeStart = req.query.startDate
      ? parseBoundaryDate(req.query.startDate, "start", tzOffsetMinutes)
      : null;
    const rangeEnd = req.query.endDate
      ? parseBoundaryDate(req.query.endDate, "end", tzOffsetMinutes)
      : null;
    if (rangeStart && rangeEnd && rangeEnd < rangeStart) {
      throw new ApiError(400, "endDate must be on or after startDate");
    }
    if (rangeStart && rangeEnd) {
      andConditions.push({
        $or: [
          {
            endDate: { $ne: null, $gte: rangeStart },
            startDate: { $lte: rangeEnd },
          },
          {
            endDate: null,
            startDate: { $gte: rangeStart, $lte: rangeEnd },
          },
        ],
      });
    } else if (rangeStart) {
      andConditions.push({
        $or: [
          { endDate: { $gte: rangeStart } },
          { endDate: null, startDate: { $gte: rangeStart } },
        ],
      });
    } else if (rangeEnd) {
      andConditions.push({ startDate: { $lte: rangeEnd } });
    }
  }

  if (andConditions.length > 0) {
    filter.$and = andConditions;
  }

  const events = await CalendarEvent.find(filter)
    .sort({ startDate: 1 })
    .populate("createdBy", "username fullName avatar")
    .populate("attendees", "username fullName avatar")
    .lean();

  const permissions = formatEventPermissions(req.user.role);
  const enriched = events.map((event) => ({ ...event, permissions }));

  return res
    .status(200)
    .json(
      new ApiResponse(200, enriched, "Project events fetched successfully"),
    );
});

// POST /api/v1/calendar/projects/:projectId/events
const createProjectEvent = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { title, description, type, allDay, location, attendees } = req.body;

  const projectExists = await Project.exists({ _id: projectId });
  if (!projectExists) {
    throw new ApiError(404, "Project not found");
  }

  const startDate = parseOptionalDateField(req.body.startDate, "startDate");
  const endDate = parseOptionalDateField(req.body.endDate, "endDate") ?? null;
  assertValidDateRange(startDate, endDate);

  const validAttendees = await assertAttendeesAreProjectMembers(
    projectId,
    attendees,
  );

  const event = await CalendarEvent.create({
    title,
    description: description || "",
    project: new mongoose.Types.ObjectId(projectId),
    type: type || undefined,
    startDate,
    endDate,
    allDay: Boolean(allDay),
    location: location || "",
    attendees: validAttendees,
    createdBy: new mongoose.Types.ObjectId(req.user._id),
  });

  const populated = await CalendarEvent.findById(event._id)
    .populate("createdBy", "username fullName avatar")
    .populate("attendees", "username fullName avatar")
    .lean();

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { ...populated, permissions: formatEventPermissions(req.user.role) },
        "Project event created successfully",
      ),
    );
});

// GET /api/v1/calendar/projects/:projectId/events/:eventId
const getProjectEventById = asyncHandler(async (req, res) => {
  const { projectId, eventId } = req.params;
  assertValidObjectId(eventId, "eventId");

  const event = await CalendarEvent.findOne({
    _id: eventId,
    project: projectId,
  })
    .populate("createdBy", "username fullName avatar")
    .populate("attendees", "username fullName avatar")
    .lean();

  if (!event) {
    throw new ApiError(404, "Project event not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { ...event, permissions: formatEventPermissions(req.user.role) },
        "Project event fetched successfully",
      ),
    );
});

// PUT /api/v1/calendar/projects/:projectId/events/:eventId
const updateProjectEvent = asyncHandler(async (req, res) => {
  const { projectId, eventId } = req.params;
  assertValidObjectId(eventId, "eventId");

  const existing = await CalendarEvent.findOne({
    _id: eventId,
    project: projectId,
  });

  if (!existing) {
    throw new ApiError(404, "Project event not found");
  }

  const updates = {};
  if (req.body.title !== undefined) updates.title = req.body.title;
  if (req.body.description !== undefined)
    updates.description = req.body.description;
  if (req.body.type !== undefined) updates.type = req.body.type;
  if (req.body.allDay !== undefined) updates.allDay = Boolean(req.body.allDay);
  if (req.body.location !== undefined) updates.location = req.body.location;

  const startDate = parseOptionalDateField(req.body.startDate, "startDate");
  const endDate = parseOptionalDateField(req.body.endDate, "endDate");
  if (startDate !== undefined) updates.startDate = startDate;
  if (endDate !== undefined) updates.endDate = endDate;

  const nextStart = startDate !== undefined ? startDate : existing.startDate;
  const nextEnd = endDate !== undefined ? endDate : existing.endDate;
  assertValidDateRange(nextStart, nextEnd);

  if (req.body.attendees !== undefined) {
    updates.attendees = await assertAttendeesAreProjectMembers(
      projectId,
      req.body.attendees,
    );
  }

  const updated = await CalendarEvent.findOneAndUpdate(
    { _id: eventId, project: projectId },
    updates,
    { returnDocument: "after", runValidators: true },
  )
    .populate("createdBy", "username fullName avatar")
    .populate("attendees", "username fullName avatar")
    .lean();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { ...updated, permissions: formatEventPermissions(req.user.role) },
        "Project event updated successfully",
      ),
    );
});

// PATCH /api/v1/calendar/projects/:projectId/events/:eventId/reschedule
const rescheduleProjectEvent = asyncHandler(async (req, res) => {
  const { projectId, eventId } = req.params;
  assertValidObjectId(eventId, "eventId");

  const existing = await CalendarEvent.findOne({
    _id: eventId,
    project: projectId,
  });

  if (!existing) {
    throw new ApiError(404, "Project event not found");
  }

  const newStartDate = parseOptionalDateField(req.body.startDate, "startDate");
  let newEndDate;

  if (req.body.endDate !== undefined) {
    newEndDate = parseOptionalDateField(req.body.endDate, "endDate");
  } else if (existing.endDate) {
    // Preserve original event duration when dragging onto a new start time
    const durationMs =
      new Date(existing.endDate).getTime() -
      new Date(existing.startDate).getTime();
    newEndDate = new Date(newStartDate.getTime() + Math.max(durationMs, 0));
  } else {
    newEndDate = null;
  }

  assertValidDateRange(newStartDate, newEndDate);

  const updates = {
    startDate: newStartDate,
    endDate: newEndDate,
  };
  if (req.body.allDay !== undefined) {
    updates.allDay = Boolean(req.body.allDay);
  }

  const updated = await CalendarEvent.findOneAndUpdate(
    { _id: eventId, project: projectId },
    updates,
    { returnDocument: "after", runValidators: true },
  )
    .populate("createdBy", "username fullName avatar")
    .populate("attendees", "username fullName avatar")
    .lean();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { ...updated, permissions: formatEventPermissions(req.user.role) },
        "Project event rescheduled successfully",
      ),
    );
});

// DELETE /api/v1/calendar/projects/:projectId/events/:eventId
const deleteProjectEvent = asyncHandler(async (req, res) => {
  const { projectId, eventId } = req.params;
  assertValidObjectId(eventId, "eventId");

  const deleted = await CalendarEvent.findOneAndDelete({
    _id: eventId,
    project: projectId,
  });

  if (!deleted) {
    throw new ApiError(404, "Project event not found");
  }

  await CalendarReminder.deleteMany({ event: deleted._id });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Project event deleted successfully"));
});

// GET /api/v1/calendar/projects/:projectId/tasks/:taskId
const getCalendarTaskDetail = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  assertValidObjectId(taskId, "taskId");

  const [task, subtasks] = await Promise.all([
    Task.findOne({ _id: taskId, project: projectId })
      .populate("assignedTo", "username fullName avatar")
      .populate("assignedBy", "username fullName avatar")
      .lean(),
    Subtask.find({ task: taskId })
      .populate("createdBy", "username fullName avatar")
      .lean(),
  ]);

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  const total = subtasks.length;
  const completed = subtasks.filter((subtask) => subtask.isCompleted).length;
  const tzOffsetMinutes = parseTzOffset(req.query.tzOffset);
  const { startOfDay: startOfToday } = getLocalDayBounds(
    new Date(),
    tzOffsetMinutes,
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...task,
        subtasks,
        subtaskProgress: {
          total,
          completed,
          percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
        },
        isOverdue: isTaskOverdue(task, startOfToday),
        permissions: formatTaskPermissions(req.user.role),
      },
      "Calendar task details fetched successfully",
    ),
  );
});

// PATCH /api/v1/calendar/projects/:projectId/tasks/:taskId/schedule
const updateTaskSchedule = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  assertValidObjectId(taskId, "taskId");

  const existing = await Task.findOne({ _id: taskId, project: projectId });
  if (!existing) {
    throw new ApiError(404, "Task not found");
  }

  const startDate = parseOptionalDateField(req.body.startDate, "startDate");
  const dueDate = parseOptionalDateField(req.body.dueDate, "dueDate");

  if (startDate === undefined && dueDate === undefined) {
    throw new ApiError(400, "Provide startDate and/or dueDate to update");
  }

  const nextStart = startDate !== undefined ? startDate : existing.startDate;
  const nextDue = dueDate !== undefined ? dueDate : existing.dueDate;
  assertValidDateRange(nextStart, nextDue, "dueDate");

  const updates = {};
  if (startDate !== undefined) updates.startDate = startDate;
  if (dueDate !== undefined) updates.dueDate = dueDate;

  const updated = await Task.findOneAndUpdate(
    { _id: taskId, project: projectId },
    updates,
    { returnDocument: "after", runValidators: true },
  )
    .populate("assignedTo", "username fullName avatar")
    .populate("assignedBy", "username fullName avatar")
    .lean();

  const progressMap = await getSubtaskProgressMap([updated._id]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...updated,
        subtaskProgress: progressMap.get(updated._id.toString()) || {
          total: 0,
          completed: 0,
          percentage: 0,
        },
        permissions: formatTaskPermissions(req.user.role),
      },
      "Task schedule updated successfully",
    ),
  );
});

// DELETE /api/v1/calendar/projects/:projectId/tasks/:taskId/deadline
const deleteTaskDeadline = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  assertValidObjectId(taskId, "taskId");

  const updated = await Task.findOneAndUpdate(
    { _id: taskId, project: projectId },
    { dueDate: null },
    { returnDocument: "after" },
  )
    .populate("assignedTo", "username fullName avatar")
    .populate("assignedBy", "username fullName avatar")
    .lean();

  if (!updated) {
    throw new ApiError(404, "Task not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updated, "Task deadline removed successfully"));
});

// GET /api/v1/calendar/upcoming-deadlines
const getGlobalUpcomingDeadlines = asyncHandler(async (req, res) => {
  const authorizedProjects = await getAuthorizedProjects(
    req.user._id,
    req.query.projectId || null,
  );
  const payload = await buildUpcomingDeadlinesPayload({
    userId: req.user._id,
    authorizedProjects,
    queryParams: req.query,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        payload,
        "Upcoming deadlines fetched successfully",
      ),
    );
});

// GET /api/v1/calendar/projects/:projectId/upcoming-deadlines
const getProjectUpcomingDeadlines = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const project = await Project.findById(projectId).select("name").lean();
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const payload = await buildUpcomingDeadlinesPayload({
    userId: req.user._id,
    authorizedProjects: [
      { _id: project._id, name: project.name, role: req.user.role },
    ],
    queryParams: req.query,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        payload,
        "Project upcoming deadlines fetched successfully",
      ),
    );
});

// GET /api/v1/calendar/reminders
const getReminders = asyncHandler(async (req, res) => {
  const authorizedProjects = await getAuthorizedProjects(
    req.user._id,
    req.query.projectId || null,
  );

  if (authorizedProjects.length === 0) {
    return res.status(200).json(
      new ApiResponse(
        200,
        {
          reminders: [],
          notifications: { overdueTasks: [], upcomingDeadlines: [] },
        },
        "Calendar reminders fetched successfully",
      ),
    );
  }

  const projectIds = authorizedProjects.map((project) => project._id);
  const tzOffsetMinutes = parseTzOffset(req.query.tzOffset);
  const includeDismissed = req.query.includeDismissed === "true";
  const dueOnly = req.query.dueOnly === "true";
  const rawHours = req.query.hoursAhead ? Number(req.query.hoursAhead) : 48;
  if (!Number.isFinite(rawHours) || rawHours < 1 || rawHours > 720) {
    throw new ApiError(400, "hoursAhead must be between 1 and 720");
  }

  const now = new Date();
  const { startOfDay: startOfToday } = getLocalDayBounds(now, tzOffsetMinutes);
  const upcomingWindowEnd = new Date(now.getTime() + rawHours * HOUR_MS);

  const reminderFilter = {
    user: new mongoose.Types.ObjectId(req.user._id),
    project: { $in: projectIds },
  };
  if (!includeDismissed) {
    reminderFilter.isDismissed = false;
  }
  if (dueOnly) {
    reminderFilter.remindAt = { $lte: now };
  }

  const notificationTaskFilter = {
    project: { $in: projectIds },
    status: { $ne: TaskStatus.DONE },
    dueDate: { $ne: null },
  };
  if (req.query.scope === "mine") {
    notificationTaskFilter.assignedTo = new mongoose.Types.ObjectId(req.user._id);
  }

  const [reminders, overdueTasks, upcomingDeadlines] = await Promise.all([
    CalendarReminder.find(reminderFilter)
      .sort({ remindAt: 1 })
      .populate("project", "name")
      .populate("task", "title status startDate dueDate assignedTo")
      .populate("event", "title type startDate endDate allDay")
      .lean(),
    Task.find({
      ...notificationTaskFilter,
      dueDate: { $lt: startOfToday },
    })
      .sort({ dueDate: 1 })
      .populate("assignedTo", "username fullName avatar")
      .populate("project", "name")
      .lean(),
    Task.find({
      ...notificationTaskFilter,
      dueDate: { $gte: startOfToday, $lte: upcomingWindowEnd },
    })
      .sort({ dueDate: 1 })
      .populate("assignedTo", "username fullName avatar")
      .populate("project", "name")
      .lean(),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        reminders,
        notifications: {
          overdueTasks,
          upcomingDeadlines,
        },
      },
      "Calendar reminders fetched successfully",
    ),
  );
});

// POST /api/v1/calendar/reminders
const createReminder = asyncHandler(async (req, res) => {
  const { projectId, targetType, taskId, eventId, note } = req.body;
  const remindAt = parseOptionalDateField(req.body.remindAt, "remindAt");

  // Verify user belongs to this project
  await getAuthorizedProjects(req.user._id, projectId);

  let resolvedTaskId = null;
  let resolvedEventId = null;

  if (targetType === CalendarReminderTargetEnum.TASK) {
    if (!taskId) {
      throw new ApiError(400, "taskId is required when targetType is 'task'");
    }
    const taskExists = await Task.exists({ _id: taskId, project: projectId });
    if (!taskExists) {
      throw new ApiError(404, "Task not found in this project");
    }
    resolvedTaskId = new mongoose.Types.ObjectId(taskId);
  } else {
    if (!eventId) {
      throw new ApiError(400, "eventId is required when targetType is 'event'");
    }
    const eventExists = await CalendarEvent.exists({
      _id: eventId,
      project: projectId,
    });
    if (!eventExists) {
      throw new ApiError(404, "Project event not found in this project");
    }
    resolvedEventId = new mongoose.Types.ObjectId(eventId);
  }

  const reminder = await CalendarReminder.create({
    user: new mongoose.Types.ObjectId(req.user._id),
    project: new mongoose.Types.ObjectId(projectId),
    targetType,
    task: resolvedTaskId,
    event: resolvedEventId,
    remindAt,
    note: note || "",
  });

  const populated = await CalendarReminder.findById(reminder._id)
    .populate("project", "name")
    .populate("task", "title status startDate dueDate")
    .populate("event", "title type startDate endDate allDay")
    .lean();

  return res
    .status(201)
    .json(
      new ApiResponse(201, populated, "Calendar reminder created successfully"),
    );
});

// PATCH /api/v1/calendar/reminders/:reminderId
const updateReminder = asyncHandler(async (req, res) => {
  const { reminderId } = req.params;
  assertValidObjectId(reminderId, "reminderId");

  const updates = {};
  if (req.body.remindAt !== undefined) {
    updates.remindAt = parseOptionalDateField(req.body.remindAt, "remindAt");
  }
  if (req.body.note !== undefined) {
    updates.note = req.body.note;
  }
  if (req.body.isDismissed !== undefined) {
    updates.isDismissed = Boolean(req.body.isDismissed);
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "At least one reminder field is required");
  }

  const reminder = await CalendarReminder.findOneAndUpdate(
    { _id: reminderId, user: req.user._id },
    updates,
    { returnDocument: "after", runValidators: true },
  )
    .populate("project", "name")
    .populate("task", "title status startDate dueDate")
    .populate("event", "title type startDate endDate allDay")
    .lean();

  if (!reminder) {
    throw new ApiError(404, "Calendar reminder not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, reminder, "Calendar reminder updated successfully"),
    );
});

// DELETE /api/v1/calendar/reminders/:reminderId
const deleteReminder = asyncHandler(async (req, res) => {
  const { reminderId } = req.params;
  assertValidObjectId(reminderId, "reminderId");

  const deleted = await CalendarReminder.findOneAndDelete({
    _id: reminderId,
    user: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, "Calendar reminder not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Calendar reminder deleted successfully"));
});

export {
  getGlobalCalendar,
  getProjectCalendar,
  getProjectEvents,
  createProjectEvent,
  getProjectEventById,
  updateProjectEvent,
  rescheduleProjectEvent,
  deleteProjectEvent,
  getCalendarTaskDetail,
  updateTaskSchedule,
  deleteTaskDeadline,
  getGlobalUpcomingDeadlines,
  getProjectUpcomingDeadlines,
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder,
};
