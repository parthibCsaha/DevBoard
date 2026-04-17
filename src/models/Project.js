import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", required: true 
    },
    role: { 
        type: String, 
        enum: ["owner", "member"], 
        default: "member" 
    },
  },
  { _id: false } 
);

const projectSchema = new mongoose.Schema(
  {
    name: { 
        type: String, 
        required: [true, "Project name is required"], 
        trim: true, maxlength: 100 
    },
    description: { 
        type: String, 
        trim: true, 
        maxlength: 500 
    },
    members:   [memberSchema],
    createdBy:   { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", required: true 
    },
  },
  { timestamps: true }
);


projectSchema.methods.isMember = function (userId) {
  return this.members.some((m) => m.user.toString() === userId.toString());
};

projectSchema.methods.isOwner = function (userId) {
  return this.members.some(
    (m) => m.user.toString() === userId.toString() && m.role === "owner"
  );
};

const Project = mongoose.model("Project", projectSchema);
export default Project;