import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Navigate } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";

const Home = () => {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="max-w-4xl mx-auto px-6 py-24 text-center app-hero">
      <GlassCard className="mx-4 md:mx-0">
        <p className="font-mono text-xs text-mint mb-4 tracking-widest">
          PRACTICE · GET FEEDBACK · IMPROVE
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-slate-100 leading-tight mb-6">
          Interview practice that actually scores you
        </h1>
        <p className="text-muted text-lg mb-10 max-w-xl mx-auto">
          Upload your resume, take an AI-generated interview by voice or text,
          and get an honest breakdown of what to fix before the real thing.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/register"
            className="px-6 py-3 rounded-md bg-mint text-ink font-medium hover:brightness-110 transition"
          >
            Get started free
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-md border border-border text-slate-200 hover:border-mint hover:text-mint transition"
          >
            Log in
          </Link>
        </div>
      </GlassCard>
    </div>
  );
};

export default Home;
