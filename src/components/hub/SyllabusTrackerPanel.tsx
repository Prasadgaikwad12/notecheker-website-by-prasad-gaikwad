import { BookOpen, CheckSquare, FileSearch, Square } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ACADEMIC_CLASSES,
  BOARDS,
  SUBJECTS,
  getChaptersForSelection,
} from '../../data/syllabus';
import { getAnalysisHistory } from '../../lib/historyStorage';
import {
  getSyllabusProgress,
  saveSyllabusProgress,
} from '../../lib/studyStorage';
import type {
  AcademicClass,
  BoardName,
  SubjectName,
  SyllabusProgressMap,
} from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export function SyllabusTrackerPanel() {
  const [academicClass, setAcademicClass] = useState<AcademicClass>('Class 12');
  const [board, setBoard] = useState<BoardName>('CBSE/NCERT');
  const [subject, setSubject] = useState<SubjectName>('Physics');
  const [progress, setProgress] = useState<SyllabusProgressMap>(() =>
    getSyllabusProgress()
  );
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const chapters = useMemo(
    () => getChaptersForSelection(academicClass, board, subject),
    [academicClass, board, subject]
  );

  const history = useMemo(() => getAnalysisHistory(), []);

  const makeTopicKey = (chapterId: string, topicIndex: number) =>
    `${chapterId}::${topicIndex}`;

  const toggleTopic = (chapterId: string, topicIndex: number) => {
    const key = makeTopicKey(chapterId, topicIndex);
    const current = progress[key];
    const next: SyllabusProgressMap = {
      ...progress,
      [key]: {
        completed: !current?.completed,
        completedAt: !current?.completed ? new Date().toISOString() : undefined,
        source: 'manual',
      },
    };
    setProgress(next);
    saveSyllabusProgress(next);
  };

  // Compare uploaded notes history against reference chapter topics
  const compareWithUploadedNotes = () => {
    const relevantHistory = history.filter(
      (h) =>
        h.academicClass === academicClass &&
        h.board === board &&
        h.subject === subject
    );

    if (relevantHistory.length === 0) {
      setSyncMessage(
        `No uploaded notes found yet for ${academicClass} ${board} ${subject}. Analyze notes first or mark topics manually.`
      );
      return;
    }

    let matchedTopicsCount = 0;
    const next: SyllabusProgressMap = { ...progress };

    for (const ch of chapters) {
      const matchingAnalyses = relevantHistory.filter(
        (h) =>
          h.chapterTitle.toLowerCase().includes(ch.title.toLowerCase()) ||
          ch.title.toLowerCase().includes(h.chapterTitle.toLowerCase())
      );
      if (matchingAnalyses.length === 0) continue;

      const combinedText = matchingAnalyses
        .map(
          (a) =>
            `${a.extractedTextPreview} ${a.sections.strengths.join(' ')}`.toLowerCase()
        )
        .join(' ');

      const missingBlob = matchingAnalyses
        .map((a) => a.sections.missingTopics.join(' ').toLowerCase())
        .join(' ');

      ch.keyConcepts.forEach((concept, idx) => {
        const keywords = concept
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((w) => w.length >= 5)
          .slice(0, 4);

        const hits = keywords.filter((kw) => combinedText.includes(kw)).length;
        const flaggedMissing =
          keywords.length > 0 &&
          keywords.every((kw) => missingBlob.includes(kw));

        if (hits >= 1 && !flaggedMissing) {
          const key = makeTopicKey(ch.id, idx);
          if (!next[key]?.completed) {
            next[key] = {
              completed: true,
              completedAt: new Date().toISOString(),
              source: 'notes',
            };
            matchedTopicsCount += 1;
          }
        }
      });
    }

    setProgress(next);
    saveSyllabusProgress(next);
    setSyncMessage(
      matchedTopicsCount > 0
        ? `Matched and marked ${matchedTopicsCount} topic(s) covered in your uploaded notes.`
        : 'Checked uploaded notes against chapter references — no new completed topics detected beyond what is already marked.'
    );
  };

  const totalTopics = chapters.reduce((sum, c) => sum + c.keyConcepts.length, 0);
  const completedTopics = chapters.reduce(
    (sum, c) =>
      sum +
      c.keyConcepts.filter((_, idx) => progress[makeTopicKey(c.id, idx)]?.completed)
        .length,
    0
  );
  const overallPercent =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Filters & Overall Percentage */}
      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectName)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {subject} Syllabus Completion ({completedTopics}/{totalTopics}{' '}
                  topics)
                </span>
                <span className="font-mono font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                  {overallPercent}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full bg-indigo-600 transition-all duration-200 dark:bg-indigo-400"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={compareWithUploadedNotes}>
              <FileSearch className="h-4 w-4" />
              Compare With Uploaded Notes
            </Button>
          </div>

          {syncMessage && (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300">
              {syncMessage}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Chapter-wise Topics */}
      <div className="space-y-4">
        {chapters.map((chapter) => {
          const doneCount = chapter.keyConcepts.filter(
            (_, idx) => progress[makeTopicKey(chapter.id, idx)]?.completed
          ).length;
          const pct = Math.round(
            (doneCount / Math.max(1, chapter.keyConcepts.length)) * 100
          );

          const matchingNote = history.find(
            (h) =>
              h.academicClass === academicClass &&
              h.board === board &&
              h.subject === subject &&
              h.chapterTitle.toLowerCase().includes(chapter.title.toLowerCase())
          );

          return (
            <Card key={chapter.id}>
              <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {chapter.unit}
                    {matchingNote
                      ? ` · Latest note score: ${matchingNote.scores.total}/100`
                      : ' · No notes analyzed yet'}
                  </div>
                  <CardTitle className="mt-0.5 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    {chapter.title}
                  </CardTitle>
                </div>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {doneCount}/{chapter.keyConcepts.length} ({pct}%)
                </span>
              </CardHeader>

              <CardContent className="space-y-2">
                {chapter.keyConcepts.map((topic, idx) => {
                  const key = makeTopicKey(chapter.id, idx);
                  const entry = progress[key];
                  const isDone = Boolean(entry?.completed);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleTopic(chapter.id, idx)}
                      className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-slate-100/70 dark:border-slate-800 dark:bg-[#0B1120] dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <div className="flex items-start gap-2.5">
                        {isDone ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span
                          className={
                            isDone
                              ? 'text-slate-900 dark:text-slate-100'
                              : 'text-slate-600 dark:text-slate-400'
                          }
                        >
                          {topic}
                        </span>
                      </div>

                      <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                        {isDone
                          ? entry?.source === 'notes'
                            ? 'Matched in notes'
                            : 'Completed'
                          : 'Incomplete'}
                      </span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
