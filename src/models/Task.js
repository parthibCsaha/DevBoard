import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { 
        type: String, 
        required: [true, "Title is required"], 
        trim: true, maxlength: 200 
    },
    description: { 
        type: String, 
        trim: true, 
        maxlength: 1000 
    },
    status: {
      type:    String,
      enum:    ["todo", "in_progress", "in_review", "done"],
      default: "todo",
    },
    priority: {
      type:    String,
      enum:    ["low", "medium", "high", "critical"],
      default: "medium",
    },
    project:   { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Project", 
        required: true 
    },
    assignee:  { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        default: null 
    },
    createdBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },
    dueDate:   { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ project: 1, status: 1 });
taskSchema.index({ project: 1, assignee: 1 });

const Task = mongoose.model("Task", taskSchema);
export default Task;