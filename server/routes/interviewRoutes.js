import express from "express";
import {
  startInterview,
  submitAnswer,
  getHistory,
  getInterviewById,
  deleteInterview,
} from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/start", protect, startInterview);
router.post("/answer", protect, submitAnswer);
router.get("/history", protect, getHistory);
router.get("/:id", protect, getInterviewById);
router.delete("/:id", protect, deleteInterview);

export default router;
