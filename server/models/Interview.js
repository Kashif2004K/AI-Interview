import mongoose from "mongoose";

const qaPairSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, default: "" },
    score: { type: Number, default: null },
    feedback: { type: String, default: "" },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["hr", "technical", "behavioral"],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    qaPairs: { type: [qaPairSchema], default: [] },
    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress",
    },
    overallScore: { type: Number, default: null },
    feedback: {
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      summary: { type: String, default: "" },
      recommendations: { type: [String], default: [] },
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Interview", interviewSchema);
