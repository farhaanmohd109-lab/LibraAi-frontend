import { useState } from "react";
import { GraduationCap, LibraryBig } from "lucide-react";
import { API_BASE_URL } from "./config/env";
import "./Login.css";

export default function Login({
  onLogin,
  onLibrarianLogin
}) {

  const [rollNo, setRollNo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            roll_no: rollNo.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Login failed"
        );

      }

      sessionStorage.setItem(
        "access_token",
        data.access_token
      );

      onLogin(data.student);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }
  };

  return (

    <div className="login-page">

      <div className="login-card">

        <h1 className="login-brand">
          LibraAI
        </h1>

        <p className="login-subtitle">
          Your intelligent library companion.
        </p>

        {/* ROLE SELECTOR */}

        <div className="login-role-selector">

          <button
            type="button"
            className="login-role active"
            aria-pressed="true"
          >
            <GraduationCap size={19} />
            Student
          </button>

          <button
            type="button"
            className="login-role"
            disabled={loading}
            onClick={onLibrarianLogin}
          >
            <LibraryBig size={19} />
            Librarian
          </button>

        </div>

        {/* STUDENT LOGIN FORM */}

        <form
          className="login-form"
          onSubmit={handleLogin}
        >

          <label htmlFor="roll-number">
            Roll Number
          </label>

          <input
            id="roll-number"
            className="login-input"
            type="text"
            placeholder="Enter your roll number"
            value={rollNo}
            autoComplete="username"
            onChange={(e) =>
              setRollNo(e.target.value)
            }
            required
          />

          <label htmlFor="student-password">
            Password
          </label>

          <input
            id="student-password"
            className="login-input"
            type="password"
            placeholder="Enter your password"
            value={password}
            autoComplete="current-password"
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >

            {loading
              ? "Signing in..."
              : "Sign in as Student"}

          </button>

          {error && (

            <p className="login-error" role="alert">
              {error}
            </p>

          )}

        </form>

        <p className="login-footer">
          PVPSIT · Digital Library Portal
        </p>

      </div>

    </div>

  );
}