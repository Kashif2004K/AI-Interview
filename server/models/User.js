import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    resumeText: { type: String, default: "" },
    skills: { type: [String], default: [] },
    experienceSummary: { type: String, default: "" },
    resumeAnalysis: {
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      missingSkills: { type: [String], default: [] },
      atsScore: { type: Number, default: null },
      suggestions: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
