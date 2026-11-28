import {
  Calendar,
  CheckSquare,
  Loader2,
  Plus,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ACADEMIC_CLASSES,
  BOARDS,
  SUBJECTS,
  getChaptersForSelection,
} from '../../data/syllabus';
import { getAnalysisHistory } from '../../lib/historyStorage';
import {
  getSavedStudyPlan,
  getSyllabusProgress,
  saveStudyPlan,
} from '../../lib/studyStorage';
import { LANGUAGE_NATIVE_LABELS, SUPPORTED_LANGUAGES } from '../../lib/uiText';
import type {
  AcademicClass,
  BoardName,
  StudyPlan,
  SubjectName,
  SupportedLanguage,
} from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

function defaultFutureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export function StudyPlannerPanel() {
  const [plan, setPlan] = useState<StudyPlan | null>(() => getSavedStudyPlan());
  const [academicClass, setAcademicClass] = useState<AcademicClass>('Class 12');
  const [board, setBoard] = useState<BoardName>('CBSE/NCERT');
  const [examDate, setExamDate] = useState<string>(
    plan?.examDate ?? defaultFutureDate(14)
  );
  const [dailyHours, setDailyHours] = useState<number>(plan?.dailyHours ?? 3);
  const [language, setLanguage] = useState<SupportedLanguage>('English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quick manual task addition state
  const [addingDayIdx, setAddingDayIdx] = useState<number | null>(null);
  const [newTaskSubject, setNewTaskSubject] = useState<SubjectName>('Physics');
  const [newTaskText, setNewTaskText] = useState('');

  // Derive weak subjects & incomplete chapters automatically from history + syllabus tracker
  const { weakSubjects, incompleteChapters } = useMemo(() => {
    const history = getAnalysisHistory();
    const progress = getSyllabusProgress();

    const bySubject: Record<string, number[]> = {};
    for (const item of history) {
      if (!bySubject[item.subject]) bySubject[item.subject] = [];
      bySubject[item.subject].push(item.scores.total);
    }

    const weak: SubjectName[] = [];
    for (const subj of SUBJECTS) {
      const scores = bySubject[subj];
      if (scores && scores.length > 0) {
        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
        if (avg < 75) weak.push(subj);
      }
    }

    const incomplete: string[] = [];
    for (const subj of SUBJECTS) {
      const chs = getChaptersForSelection(academicClass, board, subj);
      for (const ch of chs) {
        const allDone = ch.keyConcepts.every(
          (_, idx) => progress[`${ch.id}::${idx}`]?.completed
        );
        if (!allDone) {
          incomplete.push(`${subj}: ${ch.title}`);
        }
      }
    }

    return { weakSubjects: weak, incompleteChapters: incomplete };
  }, [academicClass, board]);

  const handleGeneratePlan = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examDate,
          academicClass,
          board,
          dailyHours,
          weakSubjects,
          incompleteChapters,
          reportLanguage: language,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Could not generate study schedule.');
      }

      const nextPlan: StudyPlan = {
        id: `plan-${Date.now()}`,
        createdAt: new Date().toISOString(),
        examDate,
        academicClass,
        board,
        dailyHours,
        weakSubjects,
        days: json.days ?? [],
      };
      setPlan(nextPlan);
      saveStudyPlan(nextPlan);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate study plan.'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (dayIdx: number, taskId: string) => {
    if (!plan) return;
    const nextDays = plan.days.map((day, idx) =>
      idx !== dayIdx
        ? day
        : {
            ...day,
            tasks: day.tasks.map((t) =>
              t.id === taskId ? { ...t, completed: !t.completed } : t
            ),
          }
    );
    const updated = { ...plan, days: nextDays };
    setPlan(updated);
    saveStudyPlan(updated);
  };

  const deleteTask = (dayIdx: number, taskId: string) => {
    if (!plan) return;
    const nextDays = plan.days.map((day, idx) =>
      idx !== dayIdx
        ? day
        : { ...day, tasks: day.tasks.filter((t) => t.id !== taskId) }
    );
    const updated = { ...plan, days: nextDays };
    setPlan(updated);
    saveStudyPlan(updated);
  };

  const addTaskToDay = (dayIdx: number) => {
    if (!plan || newTaskText.trim().length < 2) return;
    const nextDays = plan.days.map((day, idx) =>
      idx !== dayIdx
        ? day
        : {
            ...day,
            tasks: [
              ...day.tasks,
              {
                id: `custom-${Date.now()}`,
                subject: newTaskSubject,
                chapter: 'Custom Revision',
                activity: newTaskText.trim(),
                durationMinutes: 45,
                priority: 'Medium' as const,
                completed: false,
              },
            ],
          }
    );
    const updated = { ...plan, days: nextDays };
    setPlan(updated);
    saveStudyPlan(updated);
    setNewTaskText('');
    setAddingDayIdx(null);
  };

  const totalTasks = plan
    ? plan.days.reduce((sum, d) => sum + d.tasks.length, 0)
    : 0;
  const completedTasks = plan
    ? plan.days.reduce(
        (sum, d) => sum + d.tasks.filter((t) => t.completed).length,
        0
      )
    : 0;
  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Study Planner Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target Exam Date
              </label>
              <input
                type="date"
                value={examDate}
                min={defaultFutureDate(1)}
                onChange={(e) => setExamDate(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Class
              </label>
              <select
                value={academicClass}
                onChange={(e) => setAcademicClass(e.target.value as AcademicClass)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              >
                {ACADEMIC_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Board
              </label>
              <select
                value={board}
                onChange={(e) => setBoard(e.target.value as BoardName)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              >
                {BOARDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Daily Study Hours
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value) || 3)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Plan Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {LANGUAGE_NATIVE_LABELS[l]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center dark:border-slate-800">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              <span>
                Weak subjects detected from your analyses:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {weakSubjects.length > 0
                    ? weakSubjects.join(', ')
                    : 'None flagged yet'}
                </strong>
              </span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>
                Incomplete syllabus chapters: {incompleteChapters.length}
              </span>
            </div>

            <Button disabled={loading} onClick={handleGeneratePlan}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building Schedule...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {plan ? 'Regenerate Schedule' : 'Generate Study Schedule'}
                </>
              )}
            </Button>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Active Schedule */}
      {plan && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Study Progress ({completedTasks}/{totalTasks} tasks completed)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Target exam: {plan.examDate} · {plan.dailyHours} hrs/day
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-lg font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                {completionPct}%
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setPlan(null);
                  saveStudyPlan(null);
                }}
              >
                Clear Plan
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {plan.days.map((day, dayIdx) => (
              <Card key={day.date}>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                  <div>
                    <div className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                      {day.date}
                    </div>
                    <CardTitle className="mt-0.5 text-base">
                      {day.focusLabel}
                    </CardTitle>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAddingDayIdx(addingDayIdx === dayIdx ? null : dayIdx)
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Task
                  </button>
                </CardHeader>

                <CardContent className="space-y-2.5 pt-2">
                  {addingDayIdx === dayIdx && (
                    <div className="flex flex-col gap-2 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 dark:border-indigo-900/60 dark:bg-indigo-950/30">
                      <select
                        value={newTaskSubject}
                        onChange={(e) =>
                          setNewTaskSubject(e.target.value as SubjectName)
                        }
                        className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                      >
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="e.g., Revise Ohm's Law numericals"
                        className="h-8 rounded border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setAddingDayIdx(null)}
                        >
                          Cancel
                        </Button>
                        <Button size="sm" onClick={() => addTaskToDay(dayIdx)}>
                          Save Task
                        </Button>
                      </div>
                    </div>
                  )}

                  {day.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#0B1120]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(dayIdx, task.id)}
                        className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                      >
                        {task.completed ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <div className="space-y-0.5">
                          <div
                            className={`text-xs font-semibold ${
                              task.completed
                                ? 'line-through text-slate-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {task.subject} · {task.chapter}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {task.activity} ({task.durationMinutes} min ·{' '}
                            {task.priority})
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label="Remove study task"
                        onClick={() => deleteTask(dayIdx, task.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
