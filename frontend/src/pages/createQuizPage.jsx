import { useState } from "react";
import { API_URL } from "../config/api";

function CreateQuizPage({ user, onCancel, onCreated }) {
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
    setQuestions((currentQuestions) =>
      currentQuestions.map((question, questionIndex) =>
        questionIndex === index
          ? { ...question, [field]: value }
          : question
      )
    );
  }

  function addQuestion() {
    setQuestions((currentQuestions) => [
      ...currentQuestions,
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

  function removeQuestion(index) {
    if (questions.length === 1) {
      return;
    }

    setQuestions((currentQuestions) =>
      currentQuestions.filter(
        (_, questionIndex) => questionIndex !== index
      )
    );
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
    <section className="create-quiz-page">
      <h1>Create Quiz</h1>

      <form
        className="create-quiz-form"
        onSubmit={handleSubmit}
      >
        <label htmlFor="quiz-title">Quiz Title</label>
        <input
          id="quiz-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />

        <label htmlFor="quiz-description">
          Description
        </label>
        <textarea
          id="quiz-description"
          value={description}
          onChange={(event) =>
            setDescription(event.target.value)
          }
        />

        {questions.map((question, index) => (
          <div className="question-form" key={index}>
            <div className="question-heading">
              <h2>Question {index + 1}</h2>

              {questions.length > 1 && (
                <button
                  type="button"
                  className="remove-question-button"
                  onClick={() => removeQuestion(index)}
                >
                  Remove
                </button>
              )}
            </div>

            <label>Question</label>
            <textarea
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
              value={question.optionA}
              onChange={(event) =>
                updateQuestion(
                  index,
                  "optionA",
                  event.target.value
                )
              }
              required
            />

            <label>Option B</label>
            <input
              value={question.optionB}
              onChange={(event) =>
                updateQuestion(
                  index,
                  "optionB",
                  event.target.value
                )
              }
              required
            />

            <label>Option C</label>
            <input
              value={question.optionC}
              onChange={(event) =>
                updateQuestion(
                  index,
                  "optionC",
                  event.target.value
                )
              }
              required
            />

            <label>Option D</label>
            <input
              value={question.optionD}
              onChange={(event) =>
                updateQuestion(
                  index,
                  "optionD",
                  event.target.value
                )
              }
              required
            />

            <label>Correct Option</label>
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
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>
        ))}

        <div className="create-quiz-actions">
          <button
            type="button"
            className="add-question-button"
            onClick={addQuestion}
          >
            Add Question
          </button>

          <div className="submit-cancel-buttons">
            <button
              type="button"
              className="cancel-button"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-quiz-button"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Quiz"}
            </button>
          </div>
        </div>

        {message && (
          <p className="message">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}

export default CreateQuizPage;