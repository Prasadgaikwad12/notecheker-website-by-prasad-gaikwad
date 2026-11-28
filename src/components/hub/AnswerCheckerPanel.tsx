import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ACADEMIC_CLASSES, BOARDS, SUBJECTS } from '../../data/syllabus';
import {
  deleteAnswerCheckRecord,
  getAnswerCheckHistory,
  saveAnswerCheckRecord,
} from '../../lib/studyStorage';
import { LANGUAGE_NATIVE_LABELS, SUPPORTED_LANGUAGES } from '../../lib/uiText';
import { formatDateTime } from '../../lib/utils';
import type {
  AcademicClass,
  AnswerCheckRecord,
  BoardName,
  SubjectName,
  SupportedLanguage,
} from '../../types/notes';
import {
  ExtractionProgressBar,
  NoteFileUploader,
  extractTextFromUploadedFile,
} from '../NoteFileUploader';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export function AnswerCheckerPanel() {
  const [academicClass, setAcademicClass] = useState<AcademicClass>('Class 12');
  const [board, setBoard] = useState<BoardName>('CBSE/NCERT');
  const [subject, setSubject] = useState<SubjectName>('Physics');
  const [language, setLanguage] = useState<SupportedLanguage>('English');
  const [questionText, setQuestionText] = useState('');
  const [maxMarks, setMaxMarks] = useState<number>(5);
  const [markingSchemeText, setMarkingSchemeText] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [activeResult, setActiveResult] = useState<AnswerCheckRecord | null>(
    null
  );
  const [history, setHistory] = useState<AnswerCheckRecord[]>(() =>
    getAnswerCheckHistory()
  );

  const handleCheckAnswer = async () => {
    setError(null);
    if (questionText.trim().length < 8) {
      setError('Please enter the exam question (at least 8 characters).');
      return;
    }
    if (!selectedFile) {
      setError('Please upload your handwritten answer image, PDF, or TXT file.');
      return;
    }

    setBusy(true);
    try {
      const extracted = await extractTextFromUploadedFile(
        selectedFile,
        language,
        (pct, label) => {
          setProgressPct(Math.round(pct * 0.7));
          setProgressLabel(label);
        }
      );

      if (extracted.text.trim().length < 15) {
        throw new Error(
          'Could not extract enough readable text from your answer. Please upload a clearer photo.'
        );
      }

      setProgressPct(85);
      setProgressLabel('Comparing answer against marking scheme...');

      const res = await fetch('/api/check-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          academicClass,
          board,
          subject,
          questionText: questionText.trim(),
          maxMarks,
          markingSchemeText: markingSchemeText.trim(),
          extractedAnswerText: extracted.text,
          ocrConfidence: extracted.ocrConfidence,
          reportLanguage: language,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || 'Could not evaluate this answer.');
      }

      const record: AnswerCheckRecord = {
        id: `ans-${Date.now()}`,
        createdAt: new Date().toISOString(),
          academicClass,
          board,
          subject,
          language,
          questionText: questionText.trim(),
          maxMarks: json.maxMarks,
          hasCustomMarkingScheme: Boolean(json.hasCustomMarkingScheme),
          extractedAnswerText: extracted.text,
          ocrConfidence: extracted.ocrConfidence,
          estimatedMarks: json.estimatedMarks,
          confidenceNote: json.confidenceNote,
          markingSchemeComparison: json.markingSchemeComparison ?? [],
          missingPoints: json.missingPoints ?? [],
          improvedAnswer: json.improvedAnswer ?? '',
          disclaimer:
            json.disclaimer ||
            'AI-generated mark estimate only — not official board/school marks.',
      };

      setActiveResult(record);
      setHistory(saveAnswerCheckRecord(record));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to check answer.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Question & Marking Scheme */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>1. Question &amp; Marking Scheme</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Class
                </label>
                <select
                  value={academicClass}
                  disabled={busy}
                  onChange={(e) => setAcademicClass(e.target.value as AcademicClass)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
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
                  disabled={busy}
                  onChange={(e) => setBoard(e.target.value as BoardName)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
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
                  disabled={busy}
                  onChange={(e) => setSubject(e.target.value as SubjectName)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Language
                </label>
                <select
                  value={language}
                  disabled={busy}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {LANGUAGE_NATIVE_LABELS[l]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="ans-question"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Exam Question
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Max Marks:
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    disabled={busy}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(Number(e.target.value) || 5)}
                    className="h-7 w-16 rounded border border-slate-200 bg-white px-2 font-mono text-xs text-slate-900 tabular-nums dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                  />
                </div>
              </div>
              <textarea
                id="ans-question"
                rows={3}
                disabled={busy}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="e.g., State Gauss's Law in electrostatics and derive the electric field due to an infinitely long straight uniformly charged wire."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="ans-scheme"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Verified Marking Scheme (Optional)
              </label>
              <textarea
                id="ans-scheme"
                rows={3}
                disabled={busy}
                value={markingSchemeText}
                onChange={(e) => setMarkingSchemeText(e.target.value)}
                placeholder="Paste official marking scheme points (e.g., Statement 1 mark, Gaussian cylinder diagram 1 mark, Flux calculation 2 marks, Final expression 1 mark). Leave blank to use standard board step-marking."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
              />
            </div>
          </CardContent>
        </Card>

        {/* Right: Upload Handwritten Answer */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>2. Upload Handwritten Answer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <NoteFileUploader
              language={language}
              disabled={busy}
              label="Upload photo or PDF of your written answer"
              selectedFile={selectedFile}
              onFileSelected={setSelectedFile}
              onExtractionError={setError}
            />

            {busy && (
              <ExtractionProgressBar label={progressLabel} percent={progressPct} />
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button disabled={busy || !selectedFile} onClick={handleCheckAnswer}>
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking Answer...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Check My Answer
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Evaluation Result */}
      {activeResult && (
        <Card>
          <CardHeader className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                {activeResult.disclaimer}
              </div>
              <CardTitle className="mt-1">
                AI-Estimated Score: {activeResult.estimatedMarks} /{' '}
                {activeResult.maxMarks} Marks
              </CardTitle>
            </div>
            <span className="font-mono text-2xl font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
              {activeResult.estimatedMarks}/{activeResult.maxMarks}
            </span>
          </CardHeader>

          <CardContent className="space-y-6 pt-5">
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <span className="font-semibold">AI Uncertainty &amp; Scheme Note:</span>{' '}
              {activeResult.confidenceNote}
            </div>

            {/* Step-marking comparison */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Step-Marking Breakdown
              </h3>
              <div className="space-y-2">
                {activeResult.markingSchemeComparison.map((c, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0B1120]"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {c.criterion}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {c.feedback}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs font-semibold ${
                          c.status === 'Covered'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : c.status === 'Partial'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {c.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-900 tabular-nums dark:text-slate-100">
                        {c.marksAwarded}/{c.maxCriterionMarks}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Missing Marking Points
                </h3>
                {activeResult.missingPoints.length === 0 ? (
                  <p className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    All major marking points were addressed.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                    {activeResult.missingPoints.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Suggested Improved Answer
                </h3>
                <div className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-200">
                  {activeResult.improvedAnswer}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Answer Checks */}
      {history.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <ClipboardList className="h-4 w-4 text-slate-500" />
            <CardTitle>Recent Answer Checks</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <button
                  type="button"
                  onClick={() => setActiveResult(item)}
                  className="min-w-0 flex-1 text-left cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <div className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {item.questionText}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {item.subject} · {item.academicClass} ·{' '}
                    {formatDateTime(item.createdAt)}
                  </div>
                </button>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                    AI Est: {item.estimatedMarks}/{item.maxMarks}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete answer check"
                    onClick={() =>
                      setHistory(deleteAnswerCheckRecord(item.id))
                    }
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
