import {
  CheckCircle2,
  ClipboardCheck,
  History,
  Loader2,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
  deleteQuizAttempt,
  getQuizHistory,
  saveQuizAttempt,
} from '../../lib/studyStorage';
import { cn, formatDateTime } from '../../lib/utils';
import type {
  AnalysisRecord,
  QuizAttempt,
  QuizQuestion,
  SupportedLanguage,
} from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface QuizViewProps {
  record: AnalysisRecord;
  language: SupportedLanguage;
}

export function QuizView({ record, language }: QuizViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [quizHistory, setQuizHistory] = useState<QuizAttempt[]>(() =>
    getQuizHistory()
  );

  const generateQuiz = async () => {
    setLoading(true);
    setError(null);
    setSubmitted(false);
    try {
      const res = await fetch('/api/study-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'quiz',
          extractedText: record.extractedTextPreview,
          academicClass: record.academicClass,
          board: record.board,
          subject: record.subject,
          chapterTitle: record.chapterTitle,
          reportLanguage: language,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Could not generate quiz questions.');
      }
      const generated = Array.isArray(json.questions)
        ? (json.questions as QuizQuestion[])
        : [];
      setQuestions(generated);
      setUserAnswers(new Array(generated.length).fill(-1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create quiz.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    if (submitted) return;
    setUserAnswers((prev) => {
      const next = [...prev];
      next[qIdx] = optIdx;
      return next;
    });
  };

  const handleSubmitQuiz = () => {
    if (questions.length === 0) return;
    const score = questions.reduce(
      (acc, q, idx) => (userAnswers[idx] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const percentage = Math.round((score / questions.length) * 100);
    setSubmitted(true);

    const attempt: QuizAttempt = {
      id: `quiz-${Date.now()}`,
      createdAt: new Date().toISOString(),
      analysisId: record.id,
      academicClass: record.academicClass,
      board: record.board,
      subject: record.subject,
      chapterTitle: record.chapterTitle,
      language,
      score,
      totalQuestions: questions.length,
      percentage,
      questions,
      userAnswers,
    };
    setQuizHistory(saveQuizAttempt(attempt));
  };

  const scoreCount = questions.reduce(
    (acc, q, idx) => (userAnswers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            AI Practice Quiz ({language})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Generates Easy, Medium, and Difficult MCQs from your notes with
            explanations and saves your quiz scores.
          </p>
        </div>

        <Button disabled={loading} onClick={generateQuiz}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating MCQs...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {questions.length > 0 ? 'New Quiz' : `Generate Quiz (${language})`}
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {questions.length > 0 && (
        <div className="space-y-5">
          {submitted && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/40">
              <div className="flex items-center gap-3">
                <ClipboardCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <div className="font-display text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                    Score: {scoreCount} / {questions.length} (
                    {Math.round((scoreCount / questions.length) * 100)}%)
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Saved to your Quiz History automatically.
                  </div>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={generateQuiz}>
                Try Another Set
              </Button>
            </div>
          )}

          {questions.map((q, qIdx) => {
            const chosen = userAnswers[qIdx];
            return (
              <Card key={q.id}>
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold">
                      Question {qIdx + 1}
                    </span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {q.difficulty}
                    </span>
                  </div>

                  <p className="text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                    {q.question}
                  </p>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                          className={cn(
                            'flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition-colors cursor-pointer',
                            !submitted && isSelected
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-100'
                              : !submitted
                                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300 dark:hover:bg-slate-800'
                                : isCorrect
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/70 dark:bg-emerald-950/40 dark:text-emerald-200'
                                  : isSelected
                                    ? 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/70 dark:bg-rose-950/40 dark:text-rose-200'
                                    : 'border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-400'
                          )}
                        >
                          <span>{opt}</span>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {submitted && isSelected && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300">
                      <span className="font-semibold">Explanation:</span>{' '}
                      {q.explanation}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {!submitted && (
            <div className="flex justify-end">
              <Button
                size="lg"
                disabled={userAnswers.some((a) => a === -1)}
                onClick={handleSubmitQuiz}
              >
                Submit Quiz &amp; View Score
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Saved Quiz History */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <History className="h-4 w-4 text-slate-500" />
          <CardTitle>Saved Quiz History</CardTitle>
        </CardHeader>
        <CardContent>
          {quizHistory.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Complete a quiz above to track your scores here.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {quizHistory.slice(0, 10).map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {attempt.subject} · {attempt.chapterTitle}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {attempt.academicClass} · {attempt.language} ·{' '}
                      {formatDateTime(attempt.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                      {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                    </span>
                    <button
                      type="button"
                      aria-label="Delete quiz attempt"
                      onClick={() =>
                        setQuizHistory(deleteQuizAttempt(attempt.id))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
