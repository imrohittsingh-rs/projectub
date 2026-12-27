import mongoose, { Schema } from "mongoose";
import { AvailableCalendarReminderTargets } from "../utils/constants.js";

const calendarReminderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    targetType: {
      type: String,
      enum: AvailableCalendarReminderTargets,
      required: true,
    },
    task: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },
    event: {
      type: Schema.Types.ObjectId,
      ref: "CalendarEvent",
      default: null,
    },
    remindAt: {
      type: Date,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },
    isDismissed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

calendarReminderSchema.index({ user: 1, project: 1, remindAt: 1 });
calendarReminderSchema.index({ user: 1, isDismissed: 1, remindAt: 1 });
calendarReminderSchema.index({ task: 1 });
calendarReminderSchema.index({ event: 1 });

export const CalendarReminder = mongoose.model(
  "CalendarReminder",
  calendarReminderSchema,
);
