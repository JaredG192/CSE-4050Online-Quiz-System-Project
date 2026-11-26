import { useState } from "react";
import CreateQuizPage from "./createQuizPage";
import ViewQuizzes from "./viewQuizzes";
import StudentResults from "./studentResults";

function ProfessorDashboard({ user }) {
  const [page, setPage] = useState("dashboard");
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [message, setMessage] = useState("");

  if (page === "create") {
    return (
      <CreateQuizPage
        user={user}
        onCancel={() => setPage("dashboard")}
        onCreated={(quizId) => {
          setMessage(`Quiz created successfully. Quiz ID: ${quizId}`);
          setPage("dashboard");
        }}
      />
    );
  }

  if (page === "quizzes") {
    return (
      <ViewQuizzes
        user={user}
        onBack={() => setPage("dashboard")}
        onViewResults={(quiz) => {
          setSelectedQuiz(quiz);
          setPage("results");
        }}
      />
    );
  }

  if (page === "results") {
    return (
      <StudentResults
        quiz={selectedQuiz}
        onBack={() => setPage("quizzes")}
      />
    );
  }

  return (
    <section className="professor-dashboard">
      <h1>Professor Dashboard</h1>

      <p className="welcome-text">
        Welcome, {user.email}
      </p>

      <h2 className="professor-tools-title">
        Professor Tools
      </h2>

      {message && <p className="message">{message}</p>}

      <div className="professor-tools-grid">
        <article className="professor-tool-card">
          <h3>Create Quiz</h3>
          <p>Create a new quiz with questions and answers.</p>

          <button onClick={() => setPage("create")}>
            Create Quiz
          </button>
        </article>

        <article className="professor-tool-card">
          <h3>View Quizzes</h3>
          <p>View the quizzes you created.</p>

          <button onClick={() => setPage("quizzes")}>
            View Quizzes
          </button>
        </article>

        <article className="professor-tool-card">
          <h3>Student Results</h3>
          <p>Review student quiz attempts and scores.</p>

          <button onClick={() => setPage("quizzes")}>
            View Results
          </button>
        </article>
      </div>
    </section>
  );
}

export default ProfessorDashboard;