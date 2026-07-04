import { askAIText, askAIJSON } from "../utils/aiClient.js";
import Interview from "../models/Interview.js";
import User from "../models/User.js";

const TOTAL_QUESTIONS = 5;

const typeLabels = {
  hr: "HR / general fit",
  technical: "technical",
  behavioral: "behavioral",
};

const buildCandidateContext = (user) => {
  if (!user.resumeText) {
    return "The candidate has not uploaded a resume yet. Ask general questions appropriate for the chosen interview type.";
  }
  return `Candidate skills: ${user.skills.join(", ") || "none listed"}.
Candidate experience summary: ${user.experienceSummary || "not available"}.`;
};

const generateNextQuestion = async ({ user, type, difficulty, qaPairs }) => {
  const history = qaPairs
    .map(
      (qa, i) =>
        `Q${i + 1}: ${qa.question}\nCandidate's answer: ${qa.answer || "(no answer yet)"}`,
    )
    .join("\n\n");

  const prompt = `You are an experienced ${typeLabels[type]} interviewer conducting a ${difficulty} difficulty interview.

${buildCandidateContext(user)}

Interview so far:
${history || "(This is the first question.)"}

Ask ONE new interview question, different from previous questions, appropriate for a ${difficulty} ${typeLabels[type]} interview. Keep it concise (1-3 sentences). Return ONLY the question text, nothing else — no numbering, no quotation marks, no preamble.`;

  return askAIText(prompt);
};

const evaluateAnswer = async ({ question, answer, type, difficulty }) => {
  const prompt = `You are evaluating a candidate's answer in a ${difficulty} ${typeLabels[type]} interview.

Question: "${question}"
Candidate's answer: "${answer}"

Return ONLY a valid JSON object (no markdown, no backticks) in this exact shape:
{
  "score": 7,
  "feedback": "one short sentence of specific, constructive feedback on this answer"
}
"score" must be an integer from 0 to 10.`;

  return askAIJSON(prompt);
};

const generateFinalFeedback = async ({ user, type, difficulty, qaPairs }) => {
  const transcript = qaPairs
    .map(
      (qa, i) =>
        `Q${i + 1}: ${qa.question}\nAnswer: ${qa.answer}\nPer-question score: ${qa.score}/10`,
    )
    .join("\n\n");

  const prompt = `You are an interview coach summarizing a candidate's performance in a ${difficulty} ${typeLabels[type]} interview.

${buildCandidateContext(user)}

Full transcript:
${transcript}

Return ONLY a valid JSON object (no markdown, no backticks) in this exact shape:
{
  "overallScore": 78,
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2"],
  "summary": "2-3 sentence overall summary of performance",
  "recommendations": ["specific topic or skill to practice", "another one"]
}
"overallScore" must be an integer from 0 to 100, weighing all per-question scores.`;

  return askAIJSON(prompt);
};

export const startInterview = async (req, res) => {
  try {
    const { type, difficulty } = req.body;

    if (!["hr", "technical", "behavioral"].includes(type)) {
      return res.status(400).json({ message: "Invalid interview type" });
    }
    if (!["easy", "medium", "hard"].includes(difficulty)) {
      return res.status(400).json({ message: "Invalid difficulty" });
    }

    const user = await User.findById(req.user._id);

    const interview = await Interview.create({
      userId: user._id,
      type,
      difficulty,
      qaPairs: [],
      status: "in-progress",
    });

    const question = await generateNextQuestion({
      user,
      type,
      difficulty,
      qaPairs: [],
    });

    interview.qaPairs.push({ question, answer: "" });
    await interview.save();

    res.status(201).json({
      interviewId: interview._id,
      questionNumber: 1,
      totalQuestions: TOTAL_QUESTIONS,
      question,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to start interview", error: err.message });
  }
};

export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, answer } = req.body;

    if (!answer || !answer.trim()) {
      return res.status(400).json({ message: "Answer cannot be empty" });
    }

    const interview = await Interview.findOne({
      _id: interviewId,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }
    if (interview.status === "completed") {
      return res
        .status(400)
        .json({ message: "This interview is already completed" });
    }

    const currentIndex = interview.qaPairs.length - 1;
    const currentPair = interview.qaPairs[currentIndex];
    currentPair.answer = answer;

    const evaluation = await evaluateAnswer({
      question: currentPair.question,
      answer,
      type: interview.type,
      difficulty: interview.difficulty,
    });

    currentPair.score = evaluation.score;
    currentPair.feedback = evaluation.feedback;

    const isLastQuestion = interview.qaPairs.length >= TOTAL_QUESTIONS;

    if (!isLastQuestion) {
      const user = await User.findById(req.user._id);
      const nextQuestion = await generateNextQuestion({
        user,
        type: interview.type,
        difficulty: interview.difficulty,
        qaPairs: interview.qaPairs,
      });

      interview.qaPairs.push({ question: nextQuestion, answer: "" });
      await interview.save();

      return res.json({
        done: false,
        lastAnswerScore: evaluation.score,
        lastAnswerFeedback: evaluation.feedback,
        questionNumber: interview.qaPairs.length,
        totalQuestions: TOTAL_QUESTIONS,
        question: nextQuestion,
      });
    }

    const user = await User.findById(req.user._id);
    const finalFeedback = await generateFinalFeedback({
      user,
      type: interview.type,
      difficulty: interview.difficulty,
      qaPairs: interview.qaPairs,
    });

    interview.status = "completed";
    interview.completedAt = new Date();
    interview.overallScore = finalFeedback.overallScore;
    interview.feedback = {
      strengths: finalFeedback.strengths || [],
      weaknesses: finalFeedback.weaknesses || [],
      summary: finalFeedback.summary || "",
      recommendations: finalFeedback.recommendations || [],
    };
    await interview.save();

    res.json({
      done: true,
      lastAnswerScore: evaluation.score,
      lastAnswerFeedback: evaluation.feedback,
      overallScore: interview.overallScore,
      feedback: interview.feedback,
      interviewId: interview._id,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to submit answer", error: err.message });
  }
};

export const getHistory = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select(
        "type difficulty status overallScore createdAt completedAt qaPairs",
      );

    const summarized = interviews.map((i) => ({
      _id: i._id,
      type: i.type,
      difficulty: i.difficulty,
      status: i.status,
      overallScore: i.overallScore,
      questionCount: i.qaPairs.length,
      createdAt: i.createdAt,
      completedAt: i.completedAt,
    }));

    res.json(summarized);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch history", error: err.message });
  }
};

export const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }
    res.json(interview);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch interview", error: err.message });
  }
};

export const deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }

    res.json({ message: "Interview deleted" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete interview", error: err.message });
  }
};
