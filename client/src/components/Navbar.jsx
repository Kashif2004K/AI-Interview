import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-4 z-30 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="glass-card flex items-center justify-between h-16 px-6">
          <Link
            to="/"
            className="font-display font-semibold text-lg tracking-tight text-slate-100"
          >
            interview<span className="text-mint">.ai</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-6 font-body text-sm">
              <Link
                to="/dashboard"
                className="text-muted hover:text-slate-100 transition-colors"
              >
                Dashboard
              </Link>

              <Link
                to="/history"
                className="text-muted hover:text-slate-100 transition-colors"
              >
                History
              </Link>
              <span className="text-slate-400 hidden sm:inline">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-md glass-btn text-slate-200 hover:text-mint transition-colors focus-ring"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4 font-body text-sm">
              <Link
                to="/login"
                className="text-muted hover:text-slate-100 transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 rounded-md bg-mint text-ink font-medium hover:brightness-110 transition focus-ring"
              >
                Get started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
