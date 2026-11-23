const express = require("express");
const pool = require("../config/database");

const router = express.Router();

// Get all quizzes
router.get("/", async (req, res) => {
  try {
    const [quizzes] = await pool.execute(`
      SELECT
        quizzes.id,
        quizzes.title,
        quizzes.description,
        quizzes.created_at,
        users.email AS professor_email
      FROM quizzes
      JOIN users ON quizzes.professor_id = users.id
      ORDER BY quizzes.created_at DESC
    `);

    res.json(quizzes);
  } catch (error) {
    console.error("Get quizzes error:", error);
    res.status(500).json({
      message: "Failed to retrieve quizzes.",
    });
  }
});

// Create a quiz
router.post("/", async (req, res) => {
  const { title, description, professorId, questions } = req.body;

  if (
    !title ||
    !professorId ||
    !Array.isArray(questions) ||
    questions.length === 0
  ) {
    return res.status(400).json({
      message: "Title, professor ID, and questions are required.",
    });
  }

  const connection = await pool.getConnection();

  try {
    const [professors] = await connection.execute(
      "SELECT id FROM users WHERE id = ? AND role = 'professor'",
      [professorId]
    );

    if (professors.length === 0) {
      return res.status(403).json({
        message: "Only professors can create quizzes.",
      });
    }

    await connection.beginTransaction();

    const [quizResult] = await connection.execute(
      `INSERT INTO quizzes (title, description, professor_id)
       VALUES (?, ?, ?)`,
      [title, description || null, professorId]
    );

    const quizId = quizResult.insertId;

    for (const question of questions) {
      await connection.execute(
        `INSERT INTO questions
        (
          quiz_id,
          question_text,
          option_a,
          option_b,
          option_c,
          option_d,
          correct_option
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          quizId,
          question.questionText,
          question.optionA,
          question.optionB,
          question.optionC,
          question.optionD,
          question.correctOption.toUpperCase(),
        ]
      );
    }

    await connection.commit();

    res.status(201).json({
      message: "Quiz created successfully.",
      quizId,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Create quiz error:", error);

    res.status(500).json({
      message: "Failed to create quiz.",
    });
  } finally {
    connection.release();
  }
});

// Get one quiz with questions
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [quizzes] = await pool.execute(
      `SELECT id, title, description, created_at
       FROM quizzes
       WHERE id = ?`,
      [id]
    );

    if (quizzes.length === 0) {
      return res.status(404).json({
        message: "Quiz not found.",
      });
    }

    const [questions] = await pool.execute(
      `SELECT
        id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d
       FROM questions
       WHERE quiz_id = ?
       ORDER BY id`,
      [id]
    );

    res.json({
      quiz: quizzes[0],
      questions,
    });
  } catch (error) {
    console.error("Get quiz error:", error);

    res.status(500).json({
      message: "Failed to retrieve quiz.",
    });
  }
});

// Submit a quiz
router.post("/:id/submit", async (req, res) => {
  const { id } = req.params;
  const { studentId, answers } = req.body;

  if (!studentId || !Array.isArray(answers)) {
    return res.status(400).json({
      message: "Student ID and answers are required.",
    });
  }

  const connection = await pool.getConnection();

  try {
    const [students] = await connection.execute(
      `SELECT id
       FROM users
       WHERE id = ? AND role = 'student'`,
      [studentId]
    );

    if (students.length === 0) {
      return res.status(403).json({
        message: "Only students can submit quizzes.",
      });
    }

    const [questions] = await connection.execute(
      `SELECT id, correct_option
       FROM questions
       WHERE quiz_id = ?`,
      [id]
    );

    if (questions.length === 0) {
      return res.status(404).json({
        message: "Quiz or questions not found.",
      });
    }

    const answerMap = new Map(
      answers.map((answer) => [
        Number(answer.questionId),
        String(answer.selectedOption).toUpperCase(),
      ])
    );

    let score = 0;

    for (const question of questions) {
      const selectedOption = answerMap.get(question.id);

      if (!["A", "B", "C", "D"].includes(selectedOption)) {
        return res.status(400).json({
          message: "Each answer must be A, B, C, or D.",
        });
      }

      if (selectedOption === question.correct_option) {
        score++;
      }
    }

    await connection.beginTransaction();

    const [attemptResult] = await connection.execute(
      `INSERT INTO quiz_attempts
       (quiz_id, student_id, score)
       VALUES (?, ?, ?)`,
      [id, studentId, score]
    );

    const attemptId = attemptResult.insertId;

    for (const question of questions) {
      const selectedOption = answerMap.get(question.id);
      const isCorrect = selectedOption === question.correct_option;

      await connection.execute(
        `INSERT INTO student_answers
         (attempt_id, question_id, selected_option, is_correct)
         VALUES (?, ?, ?, ?)`,
        [attemptId, question.id, selectedOption, isCorrect]
      );
    }

    await connection.commit();

    res.status(201).json({
      message: "Quiz submitted successfully.",
      attemptId,
      score,
      totalQuestions: questions.length,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Submit quiz error:", error);

    res.status(500).json({
      message: "Failed to submit quiz.",
    });
  } finally {
    connection.release();
  }
});

module.exports = router;