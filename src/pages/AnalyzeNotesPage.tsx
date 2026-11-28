import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Info,
  Languages,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ACADEMIC_CLASSES,
  BOARDS,
  GENERAL_CHAPTER_OPTION_ID,
  SUBJECTS,
  getChaptersForSelection,
} from '../data/syllabus';
import { saveAnalysisRecord } from '../lib/historyStorage';
import { LANGUAGE_NATIVE_LABELS, SUPPORTED_LANGUAGES } from '../lib/uiText';
import { cn } from '../lib/utils';
import type {
  AcademicClass,
  AnalysisRecord,
  BoardName,
  SubjectName,
  SupportedLanguage,
} from '../types/notes';
import {
  ExtractionProgressBar,
  NoteFileUploader,
  extractTextFromUploadedFile,
} from '../components/NoteFileUploader';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

interface AnalyzeNotesPageProps {
  initialClass?: AcademicClass;
  initialSubject?: SubjectName;
  onAnalysisComplete: (record: AnalysisRecord) => void;
}

type ProcessingPhase =
  | 'idle'
  | 'extracting'
  | 'analyzing'
  | 'error'
  | 'low-clarity';

export function AnalyzeNotesPage({
  initialClass,
  initialSubject,
  onAnalysisComplete,
}: AnalyzeNotesPageProps) {
  const [academicClass, setAcademicClass] = useState<AcademicClass>(
    initialClass ?? 'Class 12'
  );
  const [board, setBoard] = useState<BoardName>('CBSE/NCERT');
  const [subject, setSubject] = useState<SubjectName>(
    initialSubject ?? 'Physics'
  );
  const [notesLanguage, setNotesLanguage] =
    useState<SupportedLanguage>('English');
  const [reportLanguage, setReportLanguage] =
    useState<SupportedLanguage>('English');

  const chapters = useMemo(
    () => getChaptersForSelection(academicClass, board, subject),
    [academicClass, board, subject]
  );

  const [chapterId, setChapterId] = useState<string>(
    chapters[0]?.id ?? GENERAL_CHAPTER_OPTION_ID
  );
  const [customChapterName, setCustomChapterName] = useState<string>('');

  useEffect(() => {
    if (chapters.length > 0) {
      setChapterId(chapters[0].id);
    } else {
      setChapterId(GENERAL_CHAPTER_OPTION_ID);
    }
  }, [chapters]);

  useEffect(() => {
    if (initialClass) setAcademicClass(initialClass);
    if (initialSubject) setSubject(initialSubject);
  }, [initialClass, initialSubject]);

  const selectedChapter = useMemo(
    () => chapters.find((c) => c.id === chapterId),
    [chapters, chapterId]
  );

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<ProcessingPhase>('idle');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [progressLabel, setProgressLabel] = useState<string>('');
  const [extractedText, setExtractedText] = useState<string>('');
  const [ocrConfidence, setOcrConfidence] = useState<number | undefined>(
    undefined
  );
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const submitTextToAi = async (
    textToAnalyze: string,
    confidence?: number,
    sourceType?: string
  ) => {
    setPhase('analyzing');
    setProgressPercent(85);
    setProgressLabel(
      selectedChapter
        ? `Comparing notes against ${board} ${selectedChapter.title} syllabus...`
        : 'Evaluating notes using academic knowledge...'
    );

    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        extractedText: textToAnalyze,
        academicClass,
        board,
        subject,
        chapterId,
        customChapterName,
        ocrConfidence: confidence,
        sourceType,
        notesLanguage,
        reportLanguage,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        data.error ||
          'Unable to complete AI note analysis. Please try again shortly.'
      );
    }

    setProgressPercent(100);

    const record: AnalysisRecord = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      fileName: selectedFile?.name ?? 'notes.txt',
      fileType: selectedFile?.type || 'text/plain',
      fileSizeBytes: selectedFile?.size ?? textToAnalyze.length,
      academicClass,
      board,
      subject,
      chapterTitle: data.chapterTitle,
      syllabusMatched: Boolean(data.syllabusMatched),
      syllabusNotice: String(data.syllabusNotice ?? ''),
      handwritingWarning: data.handwritingWarning,
      ocrConfidence: confidence,
      notesLanguage,
      reportLanguage,
      extractedTextPreview: textToAnalyze.slice(0, 8000),
      extractedCharCount: textToAnalyze.length,
      scores: data.scores,
      sections: data.sections,
    };

    saveAnalysisRecord(record);
    setPhase('idle');
    onAnalysisComplete(record);
  };

  const handleAnalyzeClick = async () => {
    if (!selectedFile) {
      setAnalysisError('Please upload a PDF, image, or TXT file first.');
      return;
    }

    if (
      chapterId === GENERAL_CHAPTER_OPTION_ID &&
      customChapterName.trim().length < 2
    ) {
      setAnalysisError(
        'Please enter a chapter title for your General Chapter check.'
      );
      return;
    }

    setAnalysisError(null);

    try {
      setPhase('extracting');
      const extracted = await extractTextFromUploadedFile(
        selectedFile,
        notesLanguage,
        (pct, label) => {
          setProgressPercent(Math.min(75, Math.max(10, Math.round(pct * 0.75))));
          setProgressLabel(label);
        }
      );

      setExtractedText(extracted.text);
      setOcrConfidence(extracted.ocrConfidence);

      if (extracted.text.trim().length < 25) {
        setPhase('low-clarity');
        setAnalysisError(
          'Could not extract enough readable text from this file. If this is handwritten notes, please upload a sharper, brightly lit photo with legible writing.'
        );
        return;
      }

      if (
        typeof extracted.ocrConfidence === 'number' &&
        extracted.ocrConfidence < 38
      ) {
        setPhase('low-clarity');
        setAnalysisError(
          `OCR confidence was very low (${Math.round(extracted.ocrConfidence)}%). Handwriting or image lighting may be unclear. We recommend uploading a clearer photo, or you can still continue with the extracted text below.`
        );
        return;
      }

      await submitTextToAi(
        extracted.text,
        extracted.ocrConfidence,
        extracted.sourceType
      );
    } catch (err) {
      setPhase('error');
      setAnalysisError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while processing your notes.'
      );
    }
  };

  const handleForceContinueWithLowClarity = async () => {
    if (extractedText.trim().length < 25) return;
    setAnalysisError(null);
    try {
      await submitTextToAi(extractedText, ocrConfidence, 'image-ocr');
    } catch (err) {
      setPhase('error');
      setAnalysisError(
        err instanceof Error ? err.message : 'Unable to complete AI analysis.'
      );
    }
  };

  const isBusy = phase === 'extracting' || phase === 'analyzing';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Analyze Your Study Notes
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Select your class, board, subject, chapter, and language, then upload
          handwritten or typed notes for a complete 100-mark evaluation plus
          smart corrections, flashcards, quizzes, and revision summaries.
        </p>
      </div>

      {/* Honest Free-Tier Quota Notice */}
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <p className="leading-relaxed">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Free-tier quota notice:
          </span>{' '}
          NotesChecker AI runs on the free Gemini API tier without paywalls. If
          requests exceed the free rate or daily quota, you will see a clear
          retry message rather than incomplete results.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Steps 1 - 4 Academic Context & Languages */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Steps 1–4 · Academic Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Step 1 · Select Class
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {ACADEMIC_CLASSES.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      disabled={isBusy}
                      onClick={() => setAcademicClass(cls)}
                      className={cn(
                        'h-10 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                        academicClass === cls
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300 dark:hover:bg-slate-800'
                      )}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Step 2 · Select Board
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BOARDS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      disabled={isBusy}
                      onClick={() => setBoard(b)}
                      className={cn(
                        'h-10 rounded-lg border px-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap truncate',
                        board === b
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300 dark:hover:bg-slate-800'
                      )}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="subject-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Step 3 · Select Subject
                </label>
                <select
                  id="subject-select"
                  disabled={isBusy}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectName)}
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="chapter-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Step 4 · Select Chapter
                </label>
                <select
                  id="chapter-select"
                  disabled={isBusy}
                  value={chapterId}
                  onChange={(e) => setChapterId(e.target.value)}
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                >
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title} ({ch.unit})
                    </option>
                  ))}
                  <option value={GENERAL_CHAPTER_OPTION_ID}>
                    Other / General Chapter (General Syllabus Check)
                  </option>
                </select>

                {chapterId === GENERAL_CHAPTER_OPTION_ID && (
                  <input
                    type="text"
                    disabled={isBusy}
                    value={customChapterName}
                    onChange={(e) => setCustomChapterName(e.target.value)}
                    placeholder="Enter chapter name (e.g., Rotational Motion)"
                    className="mt-3 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                  />
                )}
              </div>

              {/* Multilingual Controls */}
              <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
                <div>
                  <label
                    htmlFor="notes-lang"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <Languages className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Notes Language
                  </label>
                  <select
                    id="notes-lang"
                    disabled={isBusy}
                    value={notesLanguage}
                    onChange={(e) =>
                      setNotesLanguage(e.target.value as SupportedLanguage)
                    }
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {LANGUAGE_NATIVE_LABELS[l]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="report-lang"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <Languages className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Report Language
                  </label>
                  <select
                    id="report-lang"
                    disabled={isBusy}
                    value={reportLanguage}
                    onChange={(e) =>
                      setReportLanguage(e.target.value as SupportedLanguage)
                    }
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-100"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {LANGUAGE_NATIVE_LABELS[l]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedChapter ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#0B1120]">
                  <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                    <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Built-in Reference Syllabus Matched</span>
                  </div>
                  <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                    Checking against {selectedChapter.keyConcepts.length} core
                    concepts, {selectedChapter.coreFormulasAndDefinitions.length}{' '}
                    formulas/definitions, and {selectedChapter.expectedDiagrams.length}{' '}
                    expected diagram(s).
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <div className="font-semibold">General Knowledge Check</div>
                  <p className="mt-1 leading-relaxed">
                    No built-in chapter outline selected. The AI will check your
                    notes using general {board} {academicClass} knowledge and
                    explicitly note that it is not a complete syllabus verification.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Steps 5 - 10 Upload, Preview & Analyze */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Steps 5–7 · Upload &amp; Preview Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <NoteFileUploader
                language={notesLanguage}
                disabled={isBusy}
                selectedFile={selectedFile}
                onFileSelected={(file) => {
                  setSelectedFile(file);
                  setAnalysisError(null);
                  setPhase('idle');
                  setExtractedText('');
                }}
                onExtractionError={setAnalysisError}
              />

              {isBusy && (
                <ExtractionProgressBar
                  label={progressLabel}
                  percent={progressPercent}
                />
              )}

              {analysisError && (
                <div
                  role="alert"
                  className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p className="leading-relaxed">{analysisError}</p>
                  </div>

                  {phase === 'low-clarity' && extractedText.trim().length >= 25 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-semibold">
                        Extracted Text Preview:
                      </div>
                      <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded-lg border border-amber-200 bg-white p-2.5 font-sans text-xs text-slate-700 dark:border-amber-900/60 dark:bg-[#0B1120] dark:text-slate-300">
                        {extractedText.slice(0, 800)}
                      </pre>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button
                          size="sm"
                          onClick={handleForceContinueWithLowClarity}
                        >
                          Continue Anyway
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Files are discarded after analysis</span>
                </div>

                <Button
                  size="lg"
                  disabled={!selectedFile || isBusy}
                  onClick={handleAnalyzeClick}
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing Notes...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Analyze My Notes
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
