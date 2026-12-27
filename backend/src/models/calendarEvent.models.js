import mongoose, { Schema } from "mongoose";
import {
  ProjectEventTypeEnum,
  AvailableProjectEventTypes,
} from "../utils/constants.js";

const calendarEventSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    type: {
      type: String,
      enum: AvailableProjectEventTypes,
      default: ProjectEventTypeEnum.PROJECT_EVENT,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      default: null,
    },
    allDay: {
      type: Boolean,
      default: false,
    },
    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },
    attendees: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

calendarEventSchema.index({ project: 1, startDate: 1, endDate: 1 });
calendarEventSchema.index({ project: 1, type: 1 });

export const CalendarEvent = mongoose.model(
  "CalendarEvent",
  calendarEventSchema,
);
