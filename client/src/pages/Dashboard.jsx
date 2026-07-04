import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ScoreRing from "../components/ScoreRing.jsx";
import AverageScoreCard from "../components/AverageScoreCard.jsx";
import { motion } from "framer-motion";

const Dashboard = () => {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/interview/history");
        setInterviews(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const completed = interviews.filter((i) => i.status === "completed");
  const avgScore = completed.length
    ? Math.round(
        completed.reduce((sum, i) => sum + (i.overallScore || 0), 0) /
          completed.length,
      )
    : null;
  const inProgress = interviews.filter((i) => i.status === "in-progress");

  const handleDelete = async (id) => {
    const ok = window.confirm(
      "Delete this interview? This action cannot be undone.",
    );
    if (!ok) return;

    try {
      await api.delete(`/interview/${id}`);
      setInterviews((prev) => prev.filter((it) => it._id !== id));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to delete interview");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-100">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-muted text-sm mt-1">
            Here's how your practice is going.
          </p>
        </div>
        <Link
          to="/interview/setup"
          className="px-4 py-2.5 rounded-md bg-mint text-ink font-medium hover:brightness-110 transition focus-ring"
        >
          Start new interview
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <AverageScoreCard score={avgScore} count={completed.length} />

        <div className="p-6 glass-card">
          <p className="text-xs font-mono text-muted mb-2">COMPLETED</p>
          <p className="font-display text-3xl font-semibold text-slate-100">
            {completed.length}
          </p>
        </div>

        <div className="p-6 glass-card">
          <p className="text-xs font-mono text-muted mb-2">IN PROGRESS</p>
          <p className="font-display text-3xl font-semibold text-slate-100">
            {inProgress.length}
          </p>
        </div>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold text-slate-100 mb-4">
          Recent interviews
        </h2>

        {loading ? (
          <p className="text-muted text-sm">Loading...</p>
        ) : interviews.length === 0 ? (
          <div className="bg-surface border border-dashed border-border rounded-lg p-10 text-center">
            <p className="text-slate-300 mb-4">
              You haven't taken an interview yet.
            </p>
            <Link
              to="/interview/setup"
              className="text-mint hover:underline text-sm"
            >
              Start your first one →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {interviews.slice(0, 5).map((i) => (
              <motion.div
                key={i._id}
                className="glass-card px-5 py-4 flex items-center justify-between"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
              >
                <div>
                  <p className="text-slate-100 font-medium capitalize">
                    {i.type} · {i.difficulty}
                  </p>
                  <p className="text-xs text-muted mt-1 font-mono">
                    {new Date(i.createdAt).toLocaleDateString()} · {i.status}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {i.status === "completed" ? (
                    <span className="font-mono text-lg text-slate-100">
                      {i.overallScore}
                      <span className="text-muted text-xs">/100</span>
                    </span>
                  ) : (
                    <Link
                      to={`/interview/${i._id}`}
                      className="text-mint text-sm hover:underline"
                    >
                      Continue →
                    </Link>
                  )}

                  <button
                    onClick={() => handleDelete(i._id)}
                    className="ml-2 p-1 rounded-md text-red-400 hover:text-red-500 focus-ring"
                    aria-label="Delete interview"
                    title="Delete interview"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6 2a1 1 0 00-1 1v1H3a1 1 0 000 2h1v9a2 2 0 002 2h6a2 2 0 002-2V6h1a1 1 0 100-2h-2V3a1 1 0 00-1-1H6zm2 5a1 1 0 011 1v6a1 1 0 11-2 0V8a1 1 0 011-1zm4 0a1 1 0 011 1v6a1 1 0 11-2 0V8a1 1 0 011-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
