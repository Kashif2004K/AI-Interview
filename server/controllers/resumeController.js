import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import { askAIJSON } from "../utils/aiClient.js";
import User from "../models/User.js";

const extractTextFromFile = async (file) => {
  const isPDF = file.mimetype === "application/pdf";
  const isDOCX =
    file.mimetype ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  if (isPDF) {
    const data = await pdfParse(file.buffer);
    return data.text;
  }

  if (isDOCX) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value;
  }

  throw new Error("Unsupported file type. Please upload a PDF or DOCX file.");
};

const analyzeResumeWithAI = async (resumeText) => {
  const prompt = `You are an expert technical recruiter and ATS system. Analyze the following resume text and return ONLY a valid JSON object (no markdown, no backticks, no extra text) with this exact shape:

{
  "skills": ["skill1", "skill2"],
  "experienceSummary": "2-3 sentence summary of the candidate's experience",
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "missingSkills": ["skill a candidate in this field is commonly expected to know but is missing from resume"],
  "atsScore": 75,
  "suggestions": ["actionable suggestion1", "actionable suggestion2"]
}

Resume text:
"""${resumeText.slice(0, 8000)}"""`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
  });
  return askAIJSON(prompt);
};

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const resumeText = await extractTextFromFile(req.file);

    if (!resumeText || resumeText.trim().length < 30) {
      return res
        .status(400)
        .json({ message: "Could not extract readable text from this file" });
    }

    const analysis = await analyzeResumeWithAI(resumeText);

    const user = await User.findById(req.user._id);
    user.resumeText = resumeText;
    user.skills = analysis.skills || [];
    user.experienceSummary = analysis.experienceSummary || "";
    user.resumeAnalysis = {
      strengths: analysis.strengths || [],
      weaknesses: analysis.weaknesses || [],
      missingSkills: analysis.missingSkills || [],
      atsScore: analysis.atsScore ?? null,
      suggestions: analysis.suggestions || [],
    };
    await user.save();

    res.json({
      message: "Resume uploaded and analyzed",
      skills: user.skills,
      experienceSummary: user.experienceSummary,
      resumeAnalysis: user.resumeAnalysis,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Resume processing failed", error: err.message });
  }
};

export const getResume = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({
    hasResume: !!user.resumeText,
    skills: user.skills,
    experienceSummary: user.experienceSummary,
    resumeAnalysis: user.resumeAnalysis,
  });
};
