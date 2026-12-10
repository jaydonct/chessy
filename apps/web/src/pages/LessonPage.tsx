import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Chess } from 'chess.js';
import { Board } from '@/features/board/Board';
import { Button } from '@/components/ui/Button';
import { LESSONS } from '@/features/learn/lessons';

export default function LessonPage() {
  const { slug } = useParams();
  const lesson = LESSONS.find((l) => l.slug === slug);
  const [stepIndex, setStepIndex] = useState(0);
  const [status, setStatus] = useState<'playing' | 'correct'>('playing');

  if (!lesson) {
    return (
      <p className="p-8 text-content-muted">
        Lesson not found.{' '}
        <Link className="text-accent" to="/learn">
          Back
        </Link>
      </p>
    );
  }

  const step = lesson.steps[stepIndex];

  return (
    <LessonRunner
      key={stepIndex}
      fen={step.fen}
      required={step.move}
      prompt={step.prompt}
      status={status}
      onCorrect={() => setStatus('correct')}
      onNext={() => {
        setStepIndex((i) => i + 1);
        setStatus('playing');
      }}
      hasNext={stepIndex + 1 < lesson.steps.length}
      done={stepIndex + 1 >= lesson.steps.length && status === 'correct'}
      title={lesson.title}
    />
  );
}

function LessonRunner({
  fen,
  required,
  prompt,
  status,
  onCorrect,
  onNext,
  hasNext,
  done,
  title,
}: {
  fen: string;
  required: string;
  prompt: string;
  status: 'playing' | 'correct';
  onCorrect: () => void;
  onNext: () => void;
  hasNext: boolean;
  done: boolean;
  title: string;
}) {
  const [notice, setNotice] = useState('');
  const chess = useMemo(() => new Chess(fen), [fen]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 px-2 py-4 sm:flex-row">
      <div className="flex-1">
        <Board
          fen={
            status === 'correct'
              ? (() => {
                  const c = new Chess(fen);
                  c.move(required);
                  return c.fen();
                })()
              : fen
          }
          movable={status === 'playing' ? chess.turn() : null}
          onMove={(from, to, promo) => {
            const trial = new Chess(fen);
            const move = trial.move({ from, to, promotion: promo });
            if (!move) return false;
            if (move.san === required) {
              onCorrect();
              setNotice('');
              return true;
            }
            setNotice(
              `Not quite — ${required[0] === 'O' ? 'castling' : 'that piece'} is not right here.`,
            );
            return false;
          }}
          lastMove={null}
        />
      </div>
      <div className="w-full sm:w-72">
        <h1 className="mb-2 text-lg font-bold">{title}</h1>
        <p className="mb-3 text-sm">{prompt}</p>
        {status === 'correct' ? (
          <>
            <p className="mb-2 rounded bg-accent/20 p-2 text-sm text-accent">Correct!</p>
            {done ? (
              <Link to="/learn" className="text-accent underline">
                Finish · back to lessons
              </Link>
            ) : (
              hasNext && <Button onClick={onNext}>Next step →</Button>
            )}
          </>
        ) : (
          notice && <p className="text-xs text-red-400">{notice}</p>
        )}
        <Link
          to={`/play/computer?fen=${encodeURIComponent(fen)}`}
          className="mt-4 inline-block text-sm text-accent underline"
        >
          Practice this position vs the computer
        </Link>
      </div>
    </div>
  );
}
