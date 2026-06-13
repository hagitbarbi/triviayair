const express = require("express");
const cors = require("cors");
const session = require("express-session");
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env")
});

const { Pool } = require("pg");

const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "triviadb",
  user: "postgres",
  password: "12345678"
});

pool.connect()
  .then(() => console.log("DB connected"))
  .catch(err => console.error("DB error:", err));


const app = express();

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

app.use(
  session({
    secret: "trivia_secret",
    resave: false,
    saveUninitialized: false
  })
);




app.get("/", (req, res) => {
  res.send("Trivia Server Running");
});

app.get("/api/question", async (req, res) => {
  try {
    const questionResult = await pool.query(`
      SELECT *
      FROM questions
      ORDER BY RANDOM()
      LIMIT 1
    `);

    const question = questionResult.rows[0];
    if (!question) {
  return res.status(404).json({
    error: "No questions found"
  });
}

   const answersResult = await pool.query(
  `SELECT id, answer_text, is_correct
   FROM answers
   WHERE question_id = $1
   ORDER BY RANDOM()`,
  [question.id]
);

    res.json({
      id: question.id,
      question: question.question,
      difficulty: question.difficulty,
      points: question.points,
      answers: answersResult.rows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
});

app.get("/api/test", (req, res) => {
  res.json({ message: "API works!" });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${3001}`);
});