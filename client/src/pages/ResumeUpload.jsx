import React, { useEffect, useState } from "react";
import api from "../services/api.js";

const ResumeUpload = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/resume");
        if (data.hasResume) {
          setAnalysis({
            skills: data.skills,
            experienceSummary: data.experienceSummary,
            resumeAnalysis: data.resumeAnalysis,
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setError("");
    setUploading(true);

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const { data } = await api.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAnalysis({
        skills: data.skills,
        experienceSummary: data.experienceSummary,
        resumeAnalysis: data.resumeAnalysis,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold text-slate-100 mb-1">Resume</h1>
      <p className="text-muted text-sm mb-8">
        Upload a PDF or DOCX resume. The AI uses it to ask more relevant interview questions.
      </p>

      <form onSubmit={handleUpload} className="bg-surface border border-border rounded-lg p-6 mb-8">
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={(e) => setFile(e.target.files[0])}
          className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-mint file:text-ink file:font-medium file:cursor-pointer mb-4"
        />
        {error && <p className="text-bad text-sm mb-3">{error}</p>}
        <button
          type="submit"
          disabled={!file || uploading}
          className="px-4 py-2.5 rounded-md bg-mint text-ink font-medium hover:brightness-110 transition disabled:opacity-50 focus-ring"
        >
          {uploading ? "Analyzing resume..." : "Upload & analyze"}
        </button>
      </form>

      {analysis && (
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-lg p-6">
            <p className="text-xs font-mono text-muted mb-3">ATS SCORE</p>
            <p className="font-display text-3xl font-semibold text-slate-100">
              {analysis.resumeAnalysis?.atsScore ?? "—"}
              <span className="text-muted text-base"> / 100</span>
            </p>
          </div>

          <div className="bg-surface border border-border rounded-lg p-6">
            <p className="text-xs font-mono text-muted mb-3">SKILLS DETECTED</p>
            <div className="flex flex-wrap gap-2">
              {analysis.skills?.map((s, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-full bg-surface2 border border-border text-xs text-slate-200"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-surface border border-border rounded-lg p-6">
              <p className="text-xs font-mono text-good mb-3">STRENGTHS</p>
              <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                {analysis.resumeAnalysis?.strengths?.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="bg-surface border border-border rounded-lg p-6">
              <p className="text-xs font-mono text-warn mb-3">WEAKNESSES</p>
              <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                {analysis.resumeAnalysis?.weaknesses?.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-lg p-6">
            <p className="text-xs font-mono text-muted mb-3">SUGGESTIONS</p>
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {analysis.resumeAnalysis?.suggestions?.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;
