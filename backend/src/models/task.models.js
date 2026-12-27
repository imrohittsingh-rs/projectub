import mongoose, { Schema } from "mongoose";
import { TaskStatus, AvailableTaskStatus } from "../utils/constants.js";

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    status: {
      type: String,
      enum: AvailableTaskStatus,
      default: TaskStatus.TODO,
    },
    startDate: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    attachments: {
      type: [
        {
          url: String,
          mimetype: String,
          size: Number,
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

taskSchema.index({ project: 1, updatedAt: -1 });
taskSchema.index({ project: 1, dueDate: 1 });
taskSchema.index({ project: 1, startDate: 1, dueDate: 1 });
taskSchema.index({ assignedTo: 1, dueDate: 1 });

export const Task = mongoose.model("Task", taskSchema);
