import { useState } from "react";
import { API_URL } from "../config/api";

function RegistrationPage({ onBackToLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [message, setMessage] = useState("");

  async function handleRegister(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      setMessage("Account created successfully. You can now log in.");
    } catch {
      setMessage("Unable to connect to the backend.");
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <img
          className="logo"
          src={`${import.meta.env.BASE_URL}images/coyote.png`}
          alt="QuizCoyote logo"
        />

        <h1>Create Account</h1>
        <p className="subtitle">Register to use QuizCoyote</p>

        <form onSubmit={handleRegister}>
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <label>Register as</label>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="student">Student</option>
            <option value="professor">Professor</option>
          </select>

          <div className="registration-buttons">
            <button type="button" onClick={onBackToLogin}>
              Back to Login
            </button>

            <button type="submit">Register</button>
          </div>

          {message && <p className="message">{message}</p>}
        </form>
      </section>

      <footer className="footer">
        © 2026 QuizCoyote — CSE 4050 Class Project
      </footer>
    </main>
  );
}

export default RegistrationPage;