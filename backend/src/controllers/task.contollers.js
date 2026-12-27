import { Project } from "../models/project.models.js";
import { Task } from "../models/task.models.js";
import { Subtask } from "../models/subtask.model.js";
import { CalendarReminder } from "../models/calendarReminder.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { UserRoleEnum } from "../utils/constants.js";
import mongoose from "mongoose";

const parseOptionalDate = (value, fieldName) => {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(400, `Invalid ${fieldName}`);
  }
  return parsed;
};

const assertValidDateRange = (startDate, dueDate) => {
  if (startDate && dueDate && dueDate < startDate) {
    throw new ApiError(400, "dueDate must be on or after startDate");
  }
};

const getTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  const [projectExists, tasks] = await Promise.all([
    Project.exists({ _id: projectId }),
    Task.find({
      project: new mongoose.Types.ObjectId(projectId),
    })
      .sort({ updatedAt: -1 })
      .populate("assignedTo", "avatar username fullName")
      .populate("assignedBy", "avatar username fullName")
      .lean(),
  ]);

  if (!projectExists) {
    throw new ApiError(404, "Project not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, tasks, "Tasks fetched successfully"));
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;
  const { projectId } = req.params;
  const startDate = parseOptionalDate(req.body.startDate, "startDate") ?? null;
  const dueDate = parseOptionalDate(req.body.dueDate, "dueDate") ?? null;
  assertValidDateRange(startDate, dueDate);

  const projectExists = await Project.exists({ _id: projectId });
  if (!projectExists) {
    throw new ApiError(404, "Project not found");
  }

  const files = req.files || [];
  const attachments = files.map((file) => {
    return {
      url: `${process.env.SERVER_URL}/images/${file.filename}`,
      mimetype: file.mimetype,
      size: file.size,
    };
  });

  const task = await Task.create({
    title,
    description,
    assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : null,
    assignedBy: new mongoose.Types.ObjectId(req.user._id),
    status,
    startDate,
    dueDate,
    project: new mongoose.Types.ObjectId(projectId),
    attachments,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, task, "Task created successfully"));
});

const getTaskById = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  const task = await Task.aggregate([
    // 1. Match the task by ID
    {
      $match: {
        _id: new mongoose.Types.ObjectId(taskId),
        project: new mongoose.Types.ObjectId(projectId),
      },
    },
    // 2. Lookup the assignedTo user details
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        as: "assignedTo",
        pipeline: [
          {
            $project: {
              _id: 1,
              username: 1,
              fullName: 1,
              avatar: 1,
            },
          },
        ],
      },
    },
    // 3. Lookup the subtasks for the task and their assignedTo user details
    {
      $lookup: {
        from: "subtasks",
        localField: "_id",
        foreignField: "task",
        as: "subtasks",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "createdBy",
              foreignField: "_id",
              as: "createdBy",
              pipeline: [
                {
                  $project: {
                    _id: 1,
                    username: 1,
                    fullName: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              createdBy: { $arrayElemAt: ["$createdBy", 0] },
            },
          },
        ],
      },
    },
    {
      $addFields: {
        assignedTo: { $arrayElemAt: ["$assignedTo", 0] },
      },
    },
  ]);

  if (!task || task.length === 0) {
    throw new ApiError(404, "Task not found");
  }

  const taskData = task[0];
  const totalSubtasks = taskData.subtasks?.length || 0;
  const completedSubtasks =
    taskData.subtasks?.filter((st) => st.isCompleted).length || 0;
  taskData.subtaskProgress = {
    total: totalSubtasks,
    completed: completedSubtasks,
    percentage:
      totalSubtasks === 0
        ? 0
        : Math.round((completedSubtasks / totalSubtasks) * 100),
  };

  return res
    .status(200)
    .json(new ApiResponse(200, taskData, "Task fetched successfully"));
});

const updateTask = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  const { title, description, assignedTo, status } = req.body;
  const startDate = parseOptionalDate(req.body.startDate, "startDate");
  const dueDate = parseOptionalDate(req.body.dueDate, "dueDate");

  const existingTask = await Task.findOne({
    _id: taskId,
    project: projectId,
  });

  if (!existingTask) {
    throw new ApiError(404, "Task not found");
  }

  const updates = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (assignedTo !== undefined) {
    updates.assignedTo = assignedTo
      ? new mongoose.Types.ObjectId(assignedTo)
      : null;
  }
  if (status !== undefined) updates.status = status;
  if (startDate !== undefined) updates.startDate = startDate;
  if (dueDate !== undefined) updates.dueDate = dueDate;

  const nextStartDate =
    startDate !== undefined ? startDate : existingTask.startDate;
  const nextDueDate = dueDate !== undefined ? dueDate : existingTask.dueDate;
  assertValidDateRange(nextStartDate, nextDueDate);

  const task = await Task.findOneAndUpdate(
    { _id: taskId, project: projectId },
    updates,
    { returnDocument: "after", runValidators: true },
  );

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task updated successfully"));
});

const deleteTask = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  const task = await Task.findOneAndDelete({
    _id: taskId,
    project: projectId,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  await CalendarReminder.deleteMany({ task: task._id });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Task deleted successfully"));
});

const createSubTask = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  const { title } = req.body;

  const [projectExists, taskExists] = await Promise.all([
    Project.exists({ _id: projectId }),
    Task.exists({
      _id: taskId,
      project: new mongoose.Types.ObjectId(projectId),
    }),
  ]);
  if (!projectExists) {
    throw new ApiError(404, "Project not found");
  }
  if (!taskExists) {
    throw new ApiError(404, "Task not found");
  }

  const subtask = await Subtask.create({
    title,
    task: new mongoose.Types.ObjectId(taskId),
    createdBy: new mongoose.Types.ObjectId(req.user._id),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, subtask, "Subtask created successfully"));
});

const findSubtaskInProject = async (projectId, subTaskId) => {
  const [projectExists, existingSubtask] = await Promise.all([
    Project.exists({ _id: projectId }),
    Subtask.findById(subTaskId).select("_id task").lean(),
  ]);
  if (!projectExists) {
    throw new ApiError(404, "Project not found");
  }
  if (!existingSubtask) {
    throw new ApiError(404, "Subtask not found");
  }

  const task = await Task.exists({
    _id: existingSubtask.task,
    project: new mongoose.Types.ObjectId(projectId),
  });
  if (!task) {
    throw new ApiError(404, "Subtask not found");
  }

  return { existingSubtask, task };
};

const updateSubTask = asyncHandler(async (req, res) => {
  const { projectId, subTaskId } = req.params;
  const { title, isCompleted } = req.body;

  const updates = {};
  if (req.user.role === UserRoleEnum.MEMBER) {
    // Members cannot update the title
    if (title !== undefined) {
      throw new ApiError(403, "Members can only update subtask completion");
    }
    if (isCompleted !== undefined) updates.isCompleted = isCompleted;
  } else {
    // Admin or Project Admin can update both title and isCompleted
    if (title !== undefined) updates.title = title;
    if (isCompleted !== undefined) updates.isCompleted = isCompleted;
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "At least one subtask field is required");
  }

  const { existingSubtask, task } = await findSubtaskInProject(
    projectId,
    subTaskId,
  );

  const subtask = await Subtask.findOneAndUpdate(
    { _id: existingSubtask._id, task: task._id },
    updates,
    { new: true },
  );

  if (!subtask) {
    throw new ApiError(404, "Subtask not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, subtask, "Subtask updated successfully"));
});

const deleteSubTask = asyncHandler(async (req, res) => {
  const { projectId, subTaskId } = req.params;
  const { existingSubtask, task } = await findSubtaskInProject(
    projectId,
    subTaskId,
  );

  const subtask = await Subtask.findOneAndDelete({
    _id: existingSubtask._id,
    task: task._id,
  });

  if (!subtask) {
    throw new ApiError(404, "Subtask not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Subtask deleted successfully"));
});

export {
  createTask,
  createSubTask,
  updateTask,
  updateSubTask,
  deleteTask,
  deleteSubTask,
  getTasks,
  getTaskById,
};
