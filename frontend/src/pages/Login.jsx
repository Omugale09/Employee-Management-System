
import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { LockKeyhole, Mail } from "lucide-react";

import { useAuth } from "../context/AuthContext";

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  // FastAPI validation errors are usually an array of objects.
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        const location = Array.isArray(item.loc)
          ? item.loc.filter((part) => part !== "body").join(" → ")
          : "";

        const message = item.msg || "Invalid input";

        return location ? `${location}: ${message}` : message;
      })
      .join(". ");
  }

  // Normal FastAPI HTTPException detail.
  if (typeof detail === "string") {
    return detail;
  }

  // Other object-shaped errors.
  if (detail && typeof detail === "object") {
    return detail.msg || "The server returned an unexpected error.";
  }

  if (error.code === "ERR_NETWORK") {
    return "Cannot connect to the server. Please check your backend.";
  }

  return "Unable to login. Please try again.";
}

export default function Login() {
  const { login, user, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await login(email.trim(), password);
    } catch (err) {
      console.error("Login error:", err.response?.data || err);

      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-logo">E</div>

        <h1>Welcome Back</h1>

        <p className="login-description">
          Sign in to your employee management portal.
        </p>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <label htmlFor="email">Email Address</label>

        <div className="input-wrapper">
          <Mail size={18} />

          <input
            id="email"
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <label htmlFor="password">Password</label>

        <div className="input-wrapper">
          <LockKeyhole size={18} />

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <button
          className="primary-button login-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p className="login-footer">
          Employee Management System
        </p>
      </form>
    </div>
  );
}
