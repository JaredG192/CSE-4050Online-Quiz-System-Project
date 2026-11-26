import { useEffect, useState } from "react";
import { API_URL } from "../config/api";

function StudentResults({ quiz, onBack }) {
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("Loading results...");

  useEffect(() => {
    async function loadResults() {
      try {
        const response = await fetch(
          `${API_URL}/api/attempts/quiz/${quiz.id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error();
        }

        setResults(data);
        setMessage("");
      } catch {
        setMessage("Unable to load student results.");
      }
    }

    loadResults();
  }, [quiz.id]);

  return (
    <section className="professor-page">
      <button className="back-button" onClick={onBack}>
        Back to Quizzes
      </button>

      <h1>Student Results</h1>
      <h2 className="results-quiz-title">{quiz.title}</h2>

      {message && <p className="message">{message}</p>}

      {results.length > 0 && (
        <div className="results-table-container">
          <table className="results-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Score</th>
                <th>Total Questions</th>
                <th>Date Completed</th>
              </tr>
            </thead>

            <tbody>
              {results.map((result) => (
                <tr key={result.id}>
                  <td>{result.student_email}</td>
                  <td>{result.score}</td>
                  <td>{result.total_questions}</td>
                  <td>
                    {new Date(result.completed_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default StudentResults;