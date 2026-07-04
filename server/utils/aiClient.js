import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

export const askAIText = async (prompt) => {
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

export const askAIJSON = async (prompt) => {
  const result = await model.generateContent(prompt);
  const raw = result.response
    .text()
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
  return JSON.parse(raw);
};
