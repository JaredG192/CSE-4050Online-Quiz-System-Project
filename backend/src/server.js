const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
require("dotenv").config();

const pool = require("./config/database");
const quizRoutes = require("./routes/quizRoutes");

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware must come after app is created
app.use(cors());
app.use(express.json());

// Routes
app.get("/api/health", (req, res) => {
  res.json({
    message: "Backend is running",
  });
});

app.get("/api/db-test", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      message: "Database connection works",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({
      message: "Email, password, and role are required.",
    });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT id, email, password_hash, role
       FROM users
       WHERE email = ? AND role = ?`,
      [email, role]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email, password, or role.",
      });
    }

    const user = rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email, password, or role.",
      });
    }

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Server error during login.",
    });
  }
});

// Quiz routes
app.use("/api/quizzes", quizRoutes);

app.post("/api/register", async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({
      message: "Email, password, and role are required.",
    });
  }

  if (!["student", "professor"].includes(role)) {
    return res.status(400).json({
      message: "Role must be student or professor.",
    });
  }

  try {
    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: "An account with that email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.execute(
      `INSERT INTO users (email, password_hash, role)
       VALUES (?, ?, ?)`,
      [email, passwordHash, role]
    );

    res.status(201).json({
      message: "Account created successfully.",
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Server error during registration.",
    });
  }
});

app.get("/api/attempts/student/:studentId", async (req, res) => {
  const { studentId } = req.params;

  try {
    const [attempts] = await pool.execute(
      `
      SELECT
        attempts.id,
        attempts.quiz_id,
        attempts.score,
        COUNT(questions.id) AS total_questions,
        attempts.submitted_at AS completed_at
      FROM quiz_attempts AS attempts
      JOIN questions
        ON questions.quiz_id = attempts.quiz_id
      WHERE attempts.student_id = ?
      GROUP BY
        attempts.id,
        attempts.quiz_id,
        attempts.score,
        attempts.submitted_at
      ORDER BY attempts.submitted_at DESC
      `,
      [studentId]
    );

    res.json(attempts);
  } catch (error) {
    console.error("Get student attempts error:", error);

    res.status(500).json({
      message: "Failed to retrieve student attempts.",
    });
  }
});

app.get("/api/attempts/quiz/:quizId", async (req, res) => {
  const { quizId } = req.params;

  try {
    const [results] = await pool.execute(
      `
      SELECT
        attempts.id,
        attempts.quiz_id,
        users.email AS student_email,
        attempts.score,
        COUNT(questions.id) AS total_questions,
        attempts.submitted_at AS completed_at
      FROM quiz_attempts AS attempts
      JOIN users
        ON users.id = attempts.student_id
      JOIN questions
        ON questions.quiz_id = attempts.quiz_id
      WHERE attempts.quiz_id = ?
      GROUP BY
        attempts.id,
        attempts.quiz_id,
        users.email,
        attempts.score,
        attempts.submitted_at
      ORDER BY attempts.submitted_at DESC
      `,
      [quizId]
    );

    res.json(results);
  } catch (error) {
    console.error("Get quiz results error:", error);

    res.status(500).json({
      message: "Failed to retrieve quiz results.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});