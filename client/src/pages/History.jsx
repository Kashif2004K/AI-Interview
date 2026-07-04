import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";

const History = () => {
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

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold text-slate-100 mb-8">
        Interview history
      </h1>

      {loading ? (
        <p className="text-muted text-sm">Loading...</p>
      ) : interviews.length === 0 ? (
        <div className="bg-surface border border-dashed border-border rounded-lg p-10 text-center">
          <p className="text-slate-300 mb-4">No interviews yet.</p>
          <Link to="/interview/setup" className="text-mint hover:underline text-sm">
            Start your first one →
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-surface2 text-muted font-mono text-xs">
              <tr>
                <th className="text-left px-5 py-3">Date</th>
                <th className="text-left px-5 py-3">Type</th>
                <th className="text-left px-5 py-3">Difficulty</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-left px-5 py-3">Score</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map((i) => (
                <tr key={i._id} className="border-t border-border bg-surface hover:bg-surface2/50 transition">
                  <td className="px-5 py-3.5 text-slate-300 font-mono text-xs">
                    {new Date(i.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-slate-100 capitalize">{i.type}</td>
                  <td className="px-5 py-3.5 text-slate-300 capitalize">{i.difficulty}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        i.status === "completed"
                          ? "bg-good/10 text-good"
                          : "bg-warn/10 text-warn"
                      }`}
                    >
                      {i.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-slate-100">
                    {i.status === "completed" ? (
                      `${i.overallScore}/100`
                    ) : (
                      <Link to={`/interview/${i._id}`} className="text-mint hover:underline">
                        Resume
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default History;
