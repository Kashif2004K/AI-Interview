import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../services/api.js";
import ScoreRing from "../components/ScoreRing.jsx";

const TOTAL_QUESTIONS = 5;

const SpeechRecognitionAPI =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

const Interview = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const recognitionRef = useRef(null);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [question, setQuestion] = useState("");
  const [questionNumber, setQuestionNumber] = useState(1);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [listening, setListening] = useState(false);
  const [lastFeedback, setLastFeedback] = useState(null);
  const [error, setError] = useState("");

  const [done, setDone] = useState(false);
  const [overallScore, setOverallScore] = useState(null);
  const [finalFeedback, setFinalFeedback] = useState(null);

  useEffect(() => {
    const init = async () => {
      if (location.state?.question) {
        setQuestion(location.state.question);
        setQuestionNumber(location.state.questionNumber || 1);
        setLoadingInitial(false);
        return;
      }

      try {
        const { data } = await api.get(`/interview/${id}`);
        if (data.status === "completed") {
          setDone(true);
          setOverallScore(data.overallScore);
          setFinalFeedback(data.feedback);
        } else {
          const last = data.qaPairs[data.qaPairs.length - 1];
          setQuestion(last.question);
          setQuestionNumber(data.qaPairs.length);
        }
      } catch (err) {
        setError("Could not load this interview.");
      } finally {
        setLoadingInitial(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const toggleListening = () => {
    if (!SpeechRecognitionAPI) {
      setError(
        "Voice input isn't supported in this browser. Try Chrome, or use text instead.",
      );
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;

    setSubmitting(true);
    setError("");
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }

    try {
      const { data } = await api.post("/interview/answer", {
        interviewId: id,
        answer,
      });

      setLastFeedback({
        score: data.lastAnswerScore,
        feedback: data.lastAnswerFeedback,
      });
      setAnswer("");

      if (data.done) {
        setDone(true);
        setOverallScore(data.overallScore);
        setFinalFeedback(data.feedback);
      } else {
        setQuestion(data.question);
        setQuestionNumber(data.questionNumber);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit answer");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16 text-muted text-sm">
        Loading interview...
      </div>
    );
  }

  if (done) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-semibold text-slate-100 mb-8">
          Interview complete
        </h1>

        <div className="mb-8">
          <div className="p-6 glass-card flex items-center justify-center">
            <ScoreRing
              score={overallScore}
              max={100}
              size={160}
              label="Overall score"
            />
          </div>
        </div>

        {finalFeedback && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <p className="text-xs font-mono text-muted mb-3">SUMMARY</p>
              <p className="text-slate-200 text-sm leading-relaxed">
                {finalFeedback.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-card p-6">
                <p className="text-xs font-mono text-good mb-3">STRENGTHS</p>
                <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                  {finalFeedback.strengths?.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="glass-card p-6">
                <p className="text-xs font-mono text-warn mb-3">WEAKNESSES</p>
                <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                  {finalFeedback.weaknesses?.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="glass-card p-6">
              <p className="text-xs font-mono text-mint mb-3">
                RECOMMENDATIONS
              </p>
              <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                {finalFeedback.recommendations?.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-8">
          <button
            onClick={() => navigate("/interview/setup")}
            className="px-4 py-2.5 rounded-md bg-mint text-ink font-medium hover:brightness-110 transition focus-ring"
          >
            Take another
          </button>
          <button
            onClick={() => navigate("/history")}
            className="px-4 py-2.5 rounded-md border border-border text-slate-200 hover:border-mint hover:text-mint transition focus-ring"
          >
            View history
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs font-mono text-muted">
          QUESTION {questionNumber} / {TOTAL_QUESTIONS}
        </p>
        <div className="flex gap-1.5">
          {Array.from({ length: TOTAL_QUESTIONS }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 w-8 rounded-full ${
                idx < questionNumber ? "bg-mint" : "bg-border"
              }`}
            />
          ))}
        </div>
      </div>

      {lastFeedback && (
        <div className="bg-surface2 border border-border rounded-md px-4 py-3 mb-6 flex items-start gap-3">
          <span className="font-mono text-sm text-mint shrink-0">
            {lastFeedback.score}/10
          </span>
          <p className="text-sm text-slate-300">{lastFeedback.feedback}</p>
        </div>
      )}

      <div className="bg-surface border border-border rounded-lg p-6 mb-6">
        <p className="text-lg text-slate-100 leading-relaxed">{question}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={6}
          placeholder="Type your answer, or use the mic below..."
          className="w-full bg-surface border border-border rounded-md px-4 py-3 text-slate-100 focus-ring resize-none"
        />

        {error && <p className="text-bad text-sm mt-3">{error}</p>}

        <div className="flex items-center justify-between mt-4">
          <button
            type="button"
            onClick={toggleListening}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md border text-sm transition focus-ring ${
              listening
                ? "border-bad text-bad bg-surface2"
                : "border-border text-slate-300 hover:border-mint hover:text-mint"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${listening ? "bg-bad animate-pulse" : "bg-muted"}`}
            />
            {listening ? "Listening... tap to stop" : "Answer by voice"}
          </button>

          <button
            type="submit"
            disabled={submitting || !answer.trim()}
            className="px-5 py-2.5 rounded-md bg-mint text-ink font-medium hover:brightness-110 transition disabled:opacity-50 focus-ring"
          >
            {submitting ? "Evaluating..." : "Submit answer"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Interview;
