import { useEffect, useState } from "react";
import { API_URL } from "../config/api";
import QuizTakingPage from "./quizTakingPage";

function StudentDashboard({ user }) {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [message, setMessage] = useState("Loading quizzes...");
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [quizResponse, attemptsResponse] =
          await Promise.all([
            fetch(`${API_URL}/api/quizzes`),
            fetch(`${API_URL}/api/attempts/student/${user.id}`),
          ]);

        const quizData = await quizResponse.json();
        const attemptsData = await attemptsResponse.json();

        if (!quizResponse.ok || !attemptsResponse.ok) {
          throw new Error("Unable to load dashboard data.");
        }

        const attemptList = Array.isArray(attemptsData)
          ? attemptsData
          : attemptsData.attempts || [];

        setAttempts(attemptList);

        const completedQuizIds = new Set(
          attemptList.map((attempt) => Number(attempt.quiz_id))
        );

        const availableQuizzes = quizData.filter(
          (quiz) => !completedQuizIds.has(Number(quiz.id))
        );

        setQuizzes(availableQuizzes);
        setMessage("");
      } catch {
        setMessage("Unable to load dashboard data.");
      }
    }

    loadDashboardData();
  }, [user.id, refreshKey]);

  if (activeQuizId) {
    return (
      <QuizTakingPage
        quizId={activeQuizId}
        user={user}
        onBack={() => {
          setActiveQuizId(null);
          setRefreshKey((current) => current + 1);
        }}
      />
    );
  }

  const completedQuizzes = attempts.length;

  const averageScore =
    completedQuizzes === 0
      ? 0
      : Math.round(
          attempts.reduce((total, attempt) => {
            const percentage =
              (attempt.score / attempt.total_questions) * 100;

            return total + percentage;
          }, 0) / completedQuizzes
        );

  return (
    <section className="student-dashboard">
      <h1>Student Dashboard</h1>

      <p className="welcome-text">
        Welcome, {user.email}
      </p>

      <div className="student-stats">
        <div className="stat-card">
          <div className="stat-icon">📋</div>

          <div>
            <h3>Available Quizzes</h3>
            <strong>{quizzes.length}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✓</div>

          <div>
            <h3>Completed Quizzes</h3>
            <strong>{completedQuizzes}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🎓</div>

          <div>
            <h3>Average Score</h3>
            <strong>{averageScore}%</strong>
          </div>
        </div>
      </div>

      <h2 className="available-title">
        Available Quizzes
      </h2>

      {message && (
        <p className="message">
          {message}
        </p>
      )}

      <div className="student-quiz-grid">
        {quizzes.map((quiz) => (
          <article
            className="student-quiz-card"
            key={quiz.id}
          >
            <h3>{quiz.title}</h3>

            <p>
              Professor: {quiz.professor_email}
            </p>

            <button
              type="button"
              onClick={() => setActiveQuizId(quiz.id)}
            >
              Start Quiz
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default StudentDashboard;