import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Banner, Button, Spinner } from "../../components/ui";
import type {
  GameFinishedPayload,
  TriviaAnswerProgress,
  TriviaQuestionPayload,
  TriviaRoundResultPayload,
} from "./types";

interface TriviaViewProps {
  currentUserId?: string;
  question: TriviaQuestionPayload | null;
  selectedChoice: number | null;
  answerProgress: TriviaAnswerProgress | null;
  roundResult: TriviaRoundResultPayload | null;
  finished: GameFinishedPayload | null;
  submitting: boolean;
  onAnswer: (choiceIndex: number) => void;
}

export function TriviaView({
  currentUserId,
  question,
  selectedChoice,
  answerProgress,
  roundResult,
  finished,
  submitting,
  onAnswer,
}: TriviaViewProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!question || roundResult || finished) return;
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, [question, roundResult, finished]);

  const remaining = question
    ? Math.max(0, Math.ceil((question.startedAt + question.durationMs - now) / 1000))
    : 0;

    if (finished) {
    return (
      <section className="card stack">
        <h2>Final Rankings</h2>
        <ul className="list">
          {finished.rankings.map((entry) => (
            <li key={entry.playerId} className="list-item">
              <span>
                <strong>#{entry.rank}</strong> {entry.nickname}{" "}
                {entry.playerId === currentUserId && (
                  <span className="muted small">(you)</span>
                )}
              </span>
              <strong>{entry.score} pts</strong>
            </li>
          ))}
        </ul>
        <div>
          <Link to="/play" className="btn btn-primary">
            Play again
          </Link>
        </div>
      </section>
    );
  }

  if (roundResult) {
    const myResult = roundResult.results.find(
      (r) => r.playerId === currentUserId,
    );
    const correctAnswerText = question?.choices[roundResult.correctIndex];

    return (
      <section className="card stack">
        <div className="row between">
          <h2>
            Round {roundResult.questionIndex + 1} of {roundResult.totalQuestions}
          </h2>
          <Badge>Next question coming up…</Badge>
        </div>

        {myResult && (
          <Banner kind={myResult.correct ? "success" : "error"}>
            {myResult.correct
              ? `Correct! +${myResult.pointsEarned} pts`
              : myResult.choiceIndex === null
                ? "Time's up! +0 pts"
                : "Wrong answer! +0 pts"}
          </Banner>
        )}

        {correctAnswerText && (
          <p>
            Correct answer: <strong>{correctAnswerText}</strong>
          </p>
        )}

        <ul className="list">
          {roundResult.rankings.map((entry) => (
            <li key={entry.playerId} className="list-item">
              <span>
                #{entry.rank} {entry.nickname}
              </span>
              <span>{entry.score} pts</span>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (!question) {
    return <Spinner label="Waiting for next question…" />;
  }

  const locked = selectedChoice !== null || submitting || remaining === 0;

  return (
    <section className="card stack">
      <div className="row between">
        <span className="muted small">
          Question {question.questionIndex + 1} of {question.totalQuestions}
        </span>
        <Badge tone={remaining <= 5 ? "bad" : "good"}>{remaining}s</Badge>
      </div>

      <h2>{question.question}</h2>

      <div className="stack">
        {question.choices.map((choice, idx) => (
          <Button
            key={idx}
            type="button"
            variant={selectedChoice === idx ? "primary" : "secondary"}
            disabled={locked}
            onClick={() => onAnswer(idx)}
          >
            {choice}
          </Button>
        ))}
      </div>

      {selectedChoice !== null && (
        <p className="muted small">Answer locked in! Waiting for other players…</p>
      )}

      {answerProgress && (
        <p className="muted small">
          Answered: {answerProgress.answeredCount} / {answerProgress.totalPlayers}
        </p>
      )}
    </section>
  );
}