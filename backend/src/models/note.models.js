import mongoose, { Schema } from "mongoose";

const noteSchema = new Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

noteSchema.index({ project: 1, createdAt: -1 });

export const Note = mongoose.model("Note", noteSchema);
