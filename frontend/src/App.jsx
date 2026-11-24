import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5001";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);
  const [showRegistration, setShowRegistration] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      setUser(data.user);
    } catch {
      setMessage("Unable to connect to the backend.");
    }
  }

  function handleLogout() {
    setUser(null);
    setEmail("");
    setPassword("");
    setMessage("");
  }

  if (showRegistration) {
    return (
      <Registration
        onBackToLogin={() => setShowRegistration(false)}
      />
    );
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <img
          className="logo"
          src={`${import.meta.env.BASE_URL}images/coyote.png`}
          alt="QuizCoyote logo"
        />

        <h1>QuizCoyote</h1>
        <p className="subtitle">Sign in to continue</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <label htmlFor="role">Login as</label>

          <select
            id="role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="student">Student</option>
            <option value="professor">Professor</option>
          </select>

          <div className="login-buttons">
            <button type="submit">Log In</button>

            <button
              type="button"
              className="register-link"
              onClick={() => setShowRegistration(true)}
            >
              New User?
            </button>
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

function Registration({ onBackToLogin }) {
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
        body: JSON.stringify({
          email,
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      setMessage(
        "Account created successfully. You can now go back and log in."
      );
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
          <label htmlFor="register-email">Email</label>

          <input
            id="register-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="register-password">Password</label>

          <input
            id="register-password"
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <label htmlFor="register-role">Register as</label>

          <select
            id="register-role"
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

function Dashboard({ user, onLogout }) {
  return (
    <main className="dashboard-page">
      <nav className="navbar">
        <h2>QuizCoyote</h2>
        <button onClick={onLogout}>Log Out</button>
      </nav>

      <section className="dashboard-content">
        <h1>
          {user.role === "student"
            ? "Student Dashboard"
            : "Professor Dashboard"}
        </h1>

        <p>Welcome, {user.email}</p>

        {user.role === "student" ? (
          <StudentDashboard />
        ) : (
          <ProfessorDashboard user={user} />
        )}
      </section>
    </main>
  );
}

function StudentDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadQuizzes() {
      try {
        const response = await fetch(`${API_URL}/api/quizzes`);
        const data = await response.json();

        if (!response.ok) {
          setMessage("Failed to load quizzes.");
          return;
        }

        setQuizzes(data);
      } catch {
        setMessage("Unable to connect to the backend.");
      } finally {
        setLoading(false);
      }
    }

    loadQuizzes();
  }, []);

  return (
    <section>
      <h2>Available Quizzes</h2>

      {loading && <p>Loading quizzes...</p>}

      {message && <p className="message">{message}</p>}

      {!loading && quizzes.length === 0 && (
        <p>No quizzes are available yet.</p>
      )}

      <div className="quiz-grid">
        {quizzes.map((quiz) => (
          <article className="quiz-card" key={quiz.id}>
            <h3>{quiz.title}</h3>
            <p>{quiz.description}</p>
            <p>Professor: {quiz.professor_email}</p>

            <button disabled>
              Start Quiz — Coming Soon
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProfessorDashboard({ user }) {
  const [page, setPage] = useState("tools");
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const [message, setMessage] = useState("");

  async function loadQuizzes() {
    try {
      const response = await fetch(`${API_URL}/api/quizzes`);
      const data = await response.json();

      if (!response.ok) {
        setMessage("Failed to load quizzes.");
        return;
      }

      setQuizzes(data);
      setPage("quizzes");
    } catch {
      setMessage("Unable to connect to the backend.");
    }
  }

  async function openResultsPage() {
    try {
      const response = await fetch(`${API_URL}/api/quizzes`);
      const data = await response.json();

      if (!response.ok) {
        setMessage("Failed to load quizzes.");
        return;
      }

      setQuizzes(data);
      setResults([]);
      setSelectedQuizId("");
      setPage("results");
    } catch {
      setMessage("Unable to connect to the backend.");
    }
  }

  async function loadResults(quizId) {
    setSelectedQuizId(quizId);
    setResults([]);

    if (!quizId) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/attempts/quiz/${quizId}`
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage("Failed to load student results.");
        return;
      }

      setResults(data);
    } catch {
      setMessage("Unable to connect to the backend.");
    }
  }

  if (page === "create") {
    return (
      <CreateQuizForm
        user={user}
        onCancel={() => setPage("tools")}
        onCreated={(quizId) => {
          setMessage(`Quiz created successfully. Quiz ID: ${quizId}`);
          setPage("tools");
        }}
      />
    );
  }

  if (page === "quizzes") {
    return (
      <section>
        <button onClick={() => setPage("tools")}>Back</button>

        <h2>Created Quizzes</h2>

        {quizzes.length === 0 ? (
          <p>No quizzes have been created yet.</p>
        ) : (
          <div className="quiz-grid">
            {quizzes.map((quiz) => (
              <article className="quiz-card" key={quiz.id}>
                <h3>{quiz.title}</h3>
                <p>{quiz.description}</p>
                <p>Professor: {quiz.professor_email}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }

  if (page === "results") {
    return (
      <section>
        <button onClick={() => setPage("tools")}>Back</button>

        <h2>Student Results</h2>

        <label htmlFor="quiz-results">Choose a quiz</label>

        <select
          id="quiz-results"
          value={selectedQuizId}
          onChange={(event) => loadResults(event.target.value)}
        >
          <option value="">Choose a quiz</option>

          {quizzes.map((quiz) => (
            <option key={quiz.id} value={quiz.id}>
              {quiz.title}
            </option>
          ))}
        </select>

        {selectedQuizId && results.length === 0 && (
          <p>No students have submitted this quiz yet.</p>
        )}

        <div className="quiz-grid">
          {results.map((result) => (
            <article className="quiz-card" key={result.attempt_id}>
              <h3>{result.student_email}</h3>

              <p>
                Score: {result.score} / {result.total_questions}
              </p>

              <p>
                Submitted:{" "}
                {new Date(result.submitted_at).toLocaleString()}
              </p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section>
      <h2>Professor Tools</h2>

      {message && <p className="message">{message}</p>}

      <div className="dashboard-actions">
        <button onClick={() => setPage("create")}>
          Create Quiz
        </button>

        <button onClick={loadQuizzes}>
          View Quizzes
        </button>

        <button onClick={openResultsPage}>
          View Student Results
        </button>
      </div>
    </section>
  );
}

function CreateQuizForm({ user, onCancel, onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([
    {
      questionText: "",
      optionA: "",
      optionB: "",
      optionC: "",
      optionD: "",
      correctOption: "A",
    },
  ]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function updateQuestion(index, field, value) {
    const updatedQuestions = [...questions];

    updatedQuestions[index] = {
      ...updatedQuestions[index],
      [field]: value,
    };

    setQuestions(updatedQuestions);
  }

  function addQuestion() {
    setQuestions([
      ...questions,
      {
        questionText: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctOption: "A",
      },
    ]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/quizzes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          professorId: user.id,
          questions,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to create quiz.");
        return;
      }

      onCreated(data.quizId);
    } catch {
      setMessage("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="create-quiz-form">
      <button type="button" onClick={onCancel}>
        Back
      </button>

      <h2>Create Quiz</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="quiz-title">Quiz Title</label>

        <input
          id="quiz-title"
          type="text"
          placeholder="Enter quiz title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />

        <label htmlFor="quiz-description">Description</label>

        <textarea
          id="quiz-description"
          placeholder="Enter quiz description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />

        {questions.map((question, index) => (
          <article className="question-form" key={index}>
            <h3>Question {index + 1}</h3>

            <label>Question</label>

            <input
              type="text"
              placeholder="Enter question"
              value={question.questionText}
              onChange={(event) =>
                updateQuestion(
                  index,
                  "questionText",
                  event.target.value
                )
              }
              required
            />

            <label>Option A</label>

            <input
              type="text"
              value={question.optionA}
              onChange={(event) =>
                updateQuestion(index, "optionA", event.target.value)
              }
              required
            />

            <label>Option B</label>

            <input
              type="text"
              value={question.optionB}
              onChange={(event) =>
                updateQuestion(index, "optionB", event.target.value)
              }
              required
            />

            <label>Option C</label>

            <input
              type="text"
              value={question.optionC}
              onChange={(event) =>
                updateQuestion(index, "optionC", event.target.value)
              }
              required
            />

            <label>Option D</label>

            <input
              type="text"
              value={question.optionD}
              onChange={(event) =>
                updateQuestion(index, "optionD", event.target.value)
              }
              required
            />

            <label>Correct Answer</label>

            <select
              value={question.correctOption}
              onChange={(event) =>
                updateQuestion(
                  index,
                  "correctOption",
                  event.target.value
                )
              }
            >
              <option value="A">Option A</option>
              <option value="B">Option B</option>
              <option value="C">Option C</option>
              <option value="D">Option D</option>
            </select>
          </article>
        ))}

        <button type="button" onClick={addQuestion}>
          Add Question
        </button>

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Quiz"}
        </button>

        {message && <p className="message">{message}</p>}
      </form>
    </section>
  );
}

export default App;