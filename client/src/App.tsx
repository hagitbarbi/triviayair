import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(30);

  const loadQuestion = async () => {
    const res = await axios.get("http://localhost:3001/api/question");

    setQuestion(res.data);
    setSelected(null);
    setTime(30);
  };

  useEffect(() => {
    loadQuestion();
  }, []);

  // ⏱️ טיימר
  useEffect(() => {
    if (!question) return;

    if (time === 0) {
      loadQuestion();
      return;
    }

    const timer = setTimeout(() => {
      setTime(time - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [time, question]);

  const checkAnswer = (answer) => {
    setSelected(answer.id);

    if (answer.is_correct) {
      setScore(score + 10);
    }

    setTimeout(() => {
      loadQuestion();
    }, 1000);
  };

  if (!question) return <h2>טוען...</h2>;

  return (
    <div className="app">

      <div className="top-bar">
        <h3>⏱️ {time}</h3>
        <h3>🏆 {score}</h3>
      </div>

      <div className="card">
        <h2>{question.question}</h2>

        {question.answers.map((a) => (
          <button
            key={a.id}
            onClick={() => checkAnswer(a)}
            className={`
              answer-btn
              ${selected === a.id && a.is_correct ? "correct" : ""}
              ${selected === a.id && !a.is_correct ? "wrong" : ""}
            `}
          >
            {a.answer_text}
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;