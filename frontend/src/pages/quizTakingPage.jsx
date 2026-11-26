import { useEffect, useState } from "react";
import { API_URL } from "../config/api";

function QuizTakingPage({ quizId, user, onBack }) {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [message, setMessage] = useState("Loading quiz...");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const response = await fetch(
          `${API_URL}/api/quizzes/${quizId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error();
        }

        setQuiz(data);
        setMessage("");
      } catch {
        setMessage("Unable to load this quiz.");
      }
    }

    loadQuiz();
  }, [quizId]);

  function selectAnswer(questionId, selectedOption) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionId]: selectedOption,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!quiz || !quiz.questions) {
      return;
    }

    const unansweredQuestion = quiz.questions.some(
      (question) => !answers[question.id]
    );

    if (unansweredQuestion) {
      setMessage("Please answer every question before submitting.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    const formattedAnswers = quiz.questions.map((question) => ({
      questionId: question.id,
      selectedOption: answers[question.id],
    }));

    try {
      const response = await fetch(
        `${API_URL}/api/quizzes/${quizId}/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            studentId: user.id,
            answers: formattedAnswers,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to submit quiz.");
        return;
      }

      setResult(data);
    } catch {
      setMessage("Unable to connect to the backend.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <section className="quiz-taking-page">
        <div className="quiz-result-card">
          <h1>Quiz Complete</h1>

          <h2>{quiz.quiz.title}</h2>

          <p className="quiz-score">
  Score: {result.score} / {result.totalQuestions}
</p>

<p className="quiz-percentage">
  Percentage:{" "}
  {Math.round(
    (result.score / result.totalQuestions) * 100
  )}
%
</p>

          <button onClick={onBack}>
            Return to Dashboard
          </button>
        </div>
      </section>
    );
  }

  if (!quiz) {
    return (
      <section className="quiz-taking-page">
        <p className="message">{message}</p>
        <button onClick={onBack}>Back to Dashboard</button>
      </section>
    );
  }

  return (
    <section className="quiz-taking-page">
      <button
        type="button"
        className="back-button"
        onClick={onBack}
      >
        Back to Dashboard
      </button>

      <h1>{quiz.quiz.title}</h1>

      <p className="quiz-description">
        {quiz.quiz.description}
      </p>

      {message && <p className="message">{message}</p>}

      <form onSubmit={handleSubmit}>
        {quiz.questions.map((question, index) => (
          <article
            className="taking-question-card"
            key={question.id}
          >
            <h2>
              {index + 1}. {question.question_text}
            </h2>

            <label className="answer-option">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="A"
                checked={answers[question.id] === "A"}
                onChange={() =>
                  selectAnswer(question.id, "A")
                }
              />
              {question.option_a}
            </label>

            <label className="answer-option">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="B"
                checked={answers[question.id] === "B"}
                onChange={() =>
                  selectAnswer(question.id, "B")
                }
              />
              {question.option_b}
            </label>

            <label className="answer-option">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="C"
                checked={answers[question.id] === "C"}
                onChange={() =>
                  selectAnswer(question.id, "C")
                }
              />
              {question.option_c}
            </label>

            <label className="answer-option">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="D"
                checked={answers[question.id] === "D"}
                onChange={() =>
                  selectAnswer(question.id, "D")
                }
              />
              {question.option_d}
            </label>
          </article>
        ))}

        <button
          type="submit"
          className="submit-quiz-button"
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Submit Quiz"}
        </button>
      </form>
    </section>
  );
}

export default QuizTakingPage;