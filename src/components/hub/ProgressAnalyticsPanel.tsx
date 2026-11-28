import { BarChart3, Loader2, Sparkles, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SUBJECTS } from '../../data/syllabus';
import { getAnalysisHistory } from '../../lib/historyStorage';
import { getQuizHistory } from '../../lib/studyStorage';
import { LANGUAGE_NATIVE_LABELS, SUPPORTED_LANGUAGES } from '../../lib/uiText';
import { formatDateTime } from '../../lib/utils';
import type { PageId, SupportedLanguage } from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface ProgressAnalyticsPanelProps {
  onNavigate: (page: PageId) => void;
}

export function ProgressAnalyticsPanel({
  onNavigate,
}: ProgressAnalyticsPanelProps) {
  const analyses = useMemo(() => getAnalysisHistory(), []);
  const quizzes = useMemo(() => getQuizHistory(), []);
  const [language, setLanguage] = useState<SupportedLanguage>('English');
  const [aiRecs, setAiRecs] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chronological = useMemo(
    () => [...analyses].reverse(),
    [analyses]
  );

  const subjectStats = useMemo(() => {
    return SUBJECTS.map((subj) => {
      const list = analyses.filter((a) => a.subject === subj);
      const avg =
        list.length > 0
          ? Math.round(
              list.reduce((s, a) => s + a.scores.total, 0) / list.length
            )
          : null;
      return { subject: subj, count: list.length, average: avg };
    });
  }, [analyses]);

  const weakChapters = useMemo(
    () =>
      analyses
        .filter((a) => a.scores.total < 70)
        .sort((a, b) => a.scores.total - b.scores.total)
        .slice(0, 5),
    [analyses]
  );

  const rubricAverages = useMemo(() => {
    if (analyses.length === 0) return null;
    const n = analyses.length;
    return {
      conceptAccuracy: Number(
        (analyses.reduce((s, a) => s + a.scores.conceptAccuracy, 0) / n).toFixed(1)
      ),
      topicCompleteness: Number(
        (
          analyses.reduce((s, a) => s + a.scores.topicCompleteness, 0) / n
        ).toFixed(1)
      ),
      clarity: Number(
        (analyses.reduce((s, a) => s + a.scores.clarity, 0) / n).toFixed(1)
      ),
      examRelevance: Number(
        (analyses.reduce((s, a) => s + a.scores.examRelevance, 0) / n).toFixed(1)
      ),
    };
  }, [analyses]);

  const overallAverage =
    analyses.length > 0
      ? Math.round(
          analyses.reduce((s, a) => s + a.scores.total, 0) / analyses.length
        )
      : 0;

  const latestScore = analyses[0]?.scores.total ?? 0;
  const previousScore = analyses[1]?.scores.total;
  const scoreDelta =
    typeof previousScore === 'number' ? latestScore - previousScore : null;

  const quizAverage =
    quizzes.length > 0
      ? Math.round(
          quizzes.reduce((s, q) => s + q.percentage, 0) / quizzes.length
        )
      : null;

  const generateAiRecommendations = async () => {
    if (analyses.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/progress-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectAverages: subjectStats.filter((s) => s.average !== null),
          weakChapters: weakChapters.map((w) => ({
            subject: w.subject,
            chapter: w.chapterTitle,
            score: w.scores.total,
          })),
          rubricAverages,
          quizAverage,
          reportLanguage: language,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Could not generate recommendations.');
      }
      setAiRecs(json.recommendations ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch recommendations.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (analyses.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-12 text-center">
          <BarChart3 className="h-10 w-10 text-slate-400" />
          <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            No Analytics Data Yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Analyze at least one set of study notes to unlock score trend charts,
            subject-wise comparisons, weak-chapter detection, and study
            recommendations.
          </p>
          <Button className="mt-6" onClick={() => onNavigate('analyze')}>
            Analyze Your First Notes
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Build SVG polyline points for score trend
  const svgW = 540;
  const svgH = 160;
  const padX = 24;
  const padY = 18;
  const points = chronological
    .map((item, idx) => {
      const x =
        chronological.length === 1
          ? svgW / 2
          : padX + (idx / (chronological.length - 1)) * (svgW - padX * 2);
      const y =
        svgH - padY - (item.scores.total / 100) * (svgH - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Total Notes Analyzed
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
              {analyses.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Average Note Score
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
              {overallAverage}
              <span className="text-sm font-normal text-slate-400">/100</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Latest vs Previous
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
              {latestScore}
              {scoreDelta !== null && (
                <span
                  className={`ml-2 text-sm font-semibold ${
                    scoreDelta >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Quiz Average ({quizzes.length} taken)
            </div>
            <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
              {quizAverage !== null ? `${quizAverage}%` : '—'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Score Trend & Subject Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center gap-2">
            <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <CardTitle>Score Progression Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="h-44 w-full min-w-[340px]"
                role="img"
                aria-label="Note score progression chart"
              >
                {[0, 50, 100].map((val) => {
                  const y =
                    svgH - padY - (val / 100) * (svgH - padY * 2);
                  return (
                    <g key={val}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={svgW - padX}
                        y2={y}
                        stroke="currentColor"
                        strokeOpacity={0.12}
                        strokeDasharray="3 3"
                      />
                      <text
                        x={4}
                        y={y + 4}
                        fontSize={10}
                        fill="currentColor"
                        opacity={0.55}
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
                {chronological.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    points={points}
                  />
                )}
                {chronological.map((item, idx) => {
                  const x =
                    chronological.length === 1
                      ? svgW / 2
                      : padX +
                        (idx / (chronological.length - 1)) * (svgW - padX * 2);
                  const y =
                    svgH - padY - (item.scores.total / 100) * (svgH - padY * 2);
                  return (
                    <g key={item.id}>
                      <circle cx={x} cy={y} r={4.5} fill="#4F46E5" />
                      <text
                        x={x}
                        y={y - 9}
                        textAnchor="middle"
                        fontSize={10}
                        fontWeight={600}
                        fill="currentColor"
                      >
                        {item.scores.total}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Subject-Wise Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {subjectStats.map((s) => (
              <div key={s.subject} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {s.subject} ({s.count})
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {s.average !== null ? `${s.average}/100` : 'No data'}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full bg-indigo-600 dark:bg-indigo-400"
                    style={{ width: `${s.average ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Weak Chapters & Personalized Recommendations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chapters Needing Revision (&lt; 70/100)</CardTitle>
          </CardHeader>
          <CardContent>
            {weakChapters.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                All analyzed chapters currently score 70/100 or above.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {weakChapters.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {w.chapterTitle}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {w.subject} · {formatDateTime(w.createdAt)}
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold text-rose-600 tabular-nums dark:text-rose-400">
                      {w.scores.total}/100
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <CardTitle>Personalized Recommendations</CardTitle>
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {LANGUAGE_NATIVE_LABELS[l]}
                  </option>
                ))}
              </select>
              <Button
                size="sm"
                disabled={loading}
                onClick={generateAiRecommendations}
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Generate
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {error && (
              <p className="mb-3 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </p>
            )}
            {aiRecs ? (
              <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {aiRecs.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {rubricAverages && (
                  <p>
                    Across your {analyses.length} saved evaluation(s), Concept
                    Accuracy averages{' '}
                    <strong className="font-mono tabular-nums">
                      {rubricAverages.conceptAccuracy}/25
                    </strong>{' '}
                    and Topic Completeness averages{' '}
                    <strong className="font-mono tabular-nums">
                      {rubricAverages.topicCompleteness}/25
                    </strong>
                    .
                  </p>
                )}
                <p className="text-xs">
                  Click Generate above for tailored AI study recommendations in{' '}
                  {language}.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
