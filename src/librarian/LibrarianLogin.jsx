import { useState } from "react";
import { api } from "./api";
import "./LibrarianDashboard.css";

export default function LibrarianLogin({ onLogin, onBack }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const data = await api(
        "/api/librarian/login",
        "POST",
        {
          username,
          password
        }
      );

      sessionStorage.setItem(
        "librarian_token",
        data.access_token
      );

      onLogin(data.librarian);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="librarian-login-page">

      <div className="librarian-login-card">

        <h1>LibraAI</h1>

        <h2>Librarian Login</h2>

        <p>Access your library management portal</p>

        <form onSubmit={handleLogin}>

          <label>Username</label>

          <input
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="librarian-login-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>

        </form>

        <button
          className="librarian-back-button"
          onClick={onBack}
        >
          Back to Student Login
        </button>

      </div>

    </div>
  );
}