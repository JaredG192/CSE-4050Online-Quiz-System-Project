import { useEffect, useState } from "react";
import { API_URL } from "../config/api";

function ViewQuizzes({ user, onBack, onViewResults }) {
  const [quizzes, setQuizzes] = useState([]);
  const [message, setMessage] = useState("Loading quizzes...");

  useEffect(() => {
    async function loadQuizzes() {
      try {
        const response = await fetch(`${API_URL}/api/quizzes`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error();
        }

        const professorQuizzes = data.filter(
          (quiz) => quiz.professor_email === user.email
        );

        setQuizzes(professorQuizzes);
        setMessage("");
      } catch {
        setMessage("Unable to load quizzes.");
      }
    }

    loadQuizzes();
  }, [user.email]);

  return (
    <section className="professor-page">
      <button className="back-button" onClick={onBack}>
        Back to Dashboard
      </button>

      <h1>My Quizzes</h1>

      {message && <p className="message">{message}</p>}

      <div className="professor-quiz-grid">
        {quizzes.map((quiz) => (
          <article className="professor-quiz-card" key={quiz.id}>
            <h2>{quiz.title}</h2>
            <p>{quiz.description}</p>
            <p>Created by: {quiz.professor_email}</p>

            <button onClick={() => onViewResults(quiz)}>
              View Student Results
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ViewQuizzes;