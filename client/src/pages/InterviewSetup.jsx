import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";

const TYPES = [
  { value: "hr", label: "HR / Fit" },
  { value: "technical", label: "Technical" },
  { value: "behavioral", label: "Behavioral" },
];

const DIFFICULTIES = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const InterviewSetup = () => {
  const [type, setType] = useState("technical");
  const [difficulty, setDifficulty] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleStart = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/interview/start", { type, difficulty });
      navigate(`/interview/${data.interviewId}`, {
        state: {
          question: data.question,
          questionNumber: data.questionNumber,
          totalQuestions: data.totalQuestions,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not start interview");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold text-slate-100 mb-1">
        Set up your interview
      </h1>
      <p className="text-muted text-sm mb-8">
        Choose a type and difficulty. Questions adapt to your resume if you've uploaded one.
      </p>

      <div className="mb-8">
        <p className="text-xs font-mono text-muted mb-3">INTERVIEW TYPE</p>
        <div className="grid grid-cols-3 gap-3">
          {TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => setType(t.value)}
              className={`py-3 rounded-md border text-sm font-medium transition focus-ring ${
                type === t.value
                  ? "border-mint bg-surface2 text-mint"
                  : "border-border bg-surface text-slate-300 hover:border-slate-500"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-10">
        <p className="text-xs font-mono text-muted mb-3">DIFFICULTY</p>
        <div className="grid grid-cols-3 gap-3">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.value}
              onClick={() => setDifficulty(d.value)}
              className={`py-3 rounded-md border text-sm font-medium transition focus-ring ${
                difficulty === d.value
                  ? "border-mint bg-surface2 text-mint"
                  : "border-border bg-surface text-slate-300 hover:border-slate-500"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-bad text-sm mb-4">{error}</p>}

      <button
        onClick={handleStart}
        disabled={loading}
        className="w-full py-3 rounded-md bg-mint text-ink font-medium hover:brightness-110 transition disabled:opacity-50 focus-ring"
      >
        {loading ? "Preparing your first question..." : "Start interview"}
      </button>
    </div>
  );
};

export default InterviewSetup;
