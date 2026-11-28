import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Download,
  FileCheck2,
  FileText,
  History,
  Info,
  Languages,
  Layers,
  Lightbulb,
  RotateCcw,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { updateAnalysisRecord } from '../lib/historyStorage';
import { downloadAnalysisReportPdf } from '../lib/pdfExport';
import {
  LANGUAGE_NATIVE_LABELS,
  REPORT_UI_LABELS,
  SUPPORTED_LANGUAGES,
} from '../lib/uiText';
import { cn, formatBytes, formatDateTime } from '../lib/utils';
import type {
  AnalysisRecord,
  AnalysisTab,
  PageId,
  SupportedLanguage,
} from '../types/notes';
import { FlashcardsView } from '../components/results/FlashcardsView';
import { FormulaCheckerView } from '../components/results/FormulaCheckerView';
import { QuizView } from '../components/results/QuizView';
import { SmartCorrectionView } from '../components/results/SmartCorrectionView';
import { SummarizerView } from '../components/results/SummarizerView';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

interface AnalysisResultsPageProps {
  record: AnalysisRecord | null;
  onUpdateRecord: (updated: AnalysisRecord) => void;
  onNavigate: (page: PageId) => void;
}

function getScoreTier(score: number): { label: string; toneClass: string } {
  if (score >= 85) {
    return {
      label: 'Exam Ready',
      toneClass: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  if (score >= 65) {
    return {
      label: 'Good Foundation',
      toneClass: 'text-indigo-700 dark:text-indigo-400',
    };
  }
  if (score >= 45) {
    return {
      label: 'Needs Focused Revision',
      toneClass: 'text-amber-700 dark:text-amber-400',
    };
  }
  return {
    label: 'Major Gaps Found',
    toneClass: 'text-rose-700 dark:text-rose-400',
  };
}

export function AnalysisResultsPage({
  record,
  onUpdateRecord,
  onNavigate,
}: AnalysisResultsPageProps) {
  const [activeTab, setActiveTab] = useState<AnalysisTab>('report');
  const [showExtractedText, setShowExtractedText] = useState(false);
  const [toolLanguage, setToolLanguage] = useState<SupportedLanguage>(
    record?.reportLanguage ?? 'English'
  );

  if (!record) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Card>
          <CardContent className="space-y-4 p-10">
            <FileText className="mx-auto h-10 w-10 text-slate-400" />
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              No Analysis Report Selected
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Upload study notes to generate a fresh 100-mark evaluation, or open a
              saved report from your analysis history.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button onClick={() => onNavigate('analyze')}>Analyze Notes</Button>
              <Button variant="outline" onClick={() => onNavigate('history')}>
                View History
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ui = REPORT_UI_LABELS[toolLanguage];
  const tier = getScoreTier(record.scores.total);
  const rubricItems = [
    { label: 'Concept Accuracy', value: record.scores.conceptAccuracy, max: 25 },
    { label: 'Topic Completeness', value: record.scores.topicCompleteness, max: 25 },
    { label: 'Clarity', value: record.scores.clarity, max: 15 },
    { label: 'Exam Relevance', value: record.scores.examRelevance, max: 15 },
    { label: 'Organization', value: record.scores.organization, max: 10 },
    { label: 'Presentation & Language', value: record.scores.presentation, max: 10 },
  ];

  const handlePatchRecord = (patch: Partial<AnalysisRecord>) => {
    const updated = updateAnalysisRecord(record.id, patch) ?? {
      ...record,
      ...patch,
    };
    onUpdateRecord(updated);
  };

  const tabs: Array<{
    id: AnalysisTab;
    label: string;
    icon: typeof FileText;
  }> = [
    { id: 'report', label: ui.tabReport, icon: FileText },
    { id: 'correction', label: ui.tabCorrection, icon: FileCheck2 },
    { id: 'formulas', label: ui.tabFormulas, icon: Calculator },
    { id: 'flashcards', label: ui.tabFlashcards, icon: Layers },
    { id: 'quiz', label: ui.tabQuiz, icon: ClipboardList },
    { id: 'summarizer', label: ui.tabSummarizer, icon: BookOpenCheck },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header & Action Bar */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end dark:border-slate-800">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{record.academicClass}</span>
            <span aria-hidden="true">·</span>
            <span>{record.board}</span>
            <span aria-hidden="true">·</span>
            <span>{record.subject}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateTime(record.createdAt)}</span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {record.chapterTitle}
          </h1>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Source file: {record.fileName} ({formatBytes(record.fileSizeBytes)})
            {typeof record.ocrConfidence === 'number'
              ? ` · OCR confidence ${Math.round(record.ocrConfidence)}%`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-[#0F172A]">
            <Languages className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <select
              aria-label="Preferred study language"
              value={toolLanguage}
              onChange={(e) =>
                setToolLanguage(e.target.value as SupportedLanguage)
              }
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none dark:text-slate-200"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option
                  key={l}
                  value={l}
                  className="bg-white text-slate-900 dark:bg-[#0F172A] dark:text-slate-100"
                >
                  {LANGUAGE_NATIVE_LABELS[l]}
                </option>
              ))}
            </select>
          </div>

          <Button variant="outline" onClick={() => onNavigate('analyze')}>
            <RotateCcw className="h-4 w-4" />
            {ui.analyzeAgain}
          </Button>
          <Button onClick={() => downloadAnalysisReportPdf(record)}>
            <Download className="h-4 w-4" />
            {ui.downloadPdf}
          </Button>
          <Button variant="ghost" onClick={() => onNavigate('history')}>
            <History className="h-4 w-4" />
            {ui.viewHistory}
          </Button>
        </div>
      </div>

      {/* Segmented Study Tools Tab Bar */}
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0F172A]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                active
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'correction' && (
        <SmartCorrectionView
          record={record}
          language={toolLanguage}
          onUpdateRecord={handlePatchRecord}
        />
      )}

      {activeTab === 'formulas' && (
        <FormulaCheckerView
          record={record}
          language={toolLanguage}
          onUpdateRecord={handlePatchRecord}
        />
      )}

      {activeTab === 'flashcards' && (
        <FlashcardsView
          record={record}
          language={toolLanguage}
          onUpdateRecord={handlePatchRecord}
        />
      )}

      {activeTab === 'quiz' && (
        <QuizView record={record} language={toolLanguage} />
      )}

      {activeTab === 'summarizer' && (
        <SummarizerView
          record={record}
          language={toolLanguage}
          onUpdateRecord={handlePatchRecord}
        />
      )}

      {activeTab === 'report' && (
        <>
          <div className="space-y-3">
            <div
              className={cn(
                'flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed',
                record.syllabusMatched
                  ? 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300'
                  : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200'
              )}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <span>{record.syllabusNotice}</span>
            </div>

            {record.handwritingWarning && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{record.handwritingWarning}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-4">
              <CardContent className="flex h-full flex-col justify-between p-6">
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {ui.overallScore}
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-mono text-5xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                      {record.scores.total}
                    </span>
                    <span className="font-mono text-lg text-slate-400 tabular-nums">
                      / 100
                    </span>
                  </div>
                  <p className={cn('mt-2 text-sm font-semibold', tier.toneClass)}>
                    {tier.label}
                  </p>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full bg-indigo-600 dark:bg-indigo-400"
                      style={{ width: `${record.scores.total}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Calculated from 6 weighted academic criteria.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardHeader>
                <CardTitle>{ui.scoreBreakdown}</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                {rubricItems.map((item) => {
                  const pct = Math.round((item.value / item.max) * 100);
                  return (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {item.label}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {item.value} / {item.max}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full bg-indigo-600 dark:bg-indigo-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <CardTitle>{ui.sectionA}</CardTitle>
              </CardHeader>
              <CardContent>
                {record.sections.strengths.length > 0 ? (
                  <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {record.sections.strengths.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No specific strong points were identified in the extracted snippet.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2.5">
                <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <CardTitle>{ui.sectionB}</CardTitle>
              </CardHeader>
              <CardContent>
                {record.sections.mistakes.length > 0 ? (
                  <div className="space-y-4">
                    {record.sections.mistakes.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-sm dark:border-slate-800 dark:bg-[#0B1120]"
                      >
                        <div className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                          {m.severity} Priority Issue
                        </div>
                        <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                          {m.issue}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Correction:
                          </span>{' '}
                          {m.correction}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No conceptual errors were detected in the extracted text.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <CardTitle>{ui.sectionC}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {record.sections.missingTopics.length > 0 ? (
                  <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {record.sections.missingTopics.map((topic, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600 dark:bg-amber-400" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    All major syllabus topics for this chapter appear represented.
                  </p>
                )}

                {record.sections.missingDiagrams.length > 0 && (
                  <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Suggested Diagrams to Include
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {record.sections.missingDiagrams.map((diag, idx) => (
                        <li key={idx}>• {diag}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2.5">
                <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <CardTitle>{ui.sectionD}</CardTitle>
              </CardHeader>
              <CardContent>
                {record.sections.formulasAndDefinitions.length > 0 ? (
                  <div className="space-y-3">
                    {record.sections.formulasAndDefinitions.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-sm dark:border-slate-800 dark:bg-[#0B1120]"
                      >
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.name}
                        </div>
                        <div className="mt-1 font-mono text-xs text-indigo-700 dark:text-indigo-300">
                          {item.detail}
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                          {item.whyImportant}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Core formulas and key definitions are adequately included.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2.5">
                <Lightbulb className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <CardTitle>{ui.sectionE}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {record.sections.improvements.length > 0 ? (
                  <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {record.sections.improvements.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-600 dark:bg-purple-400" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your note layout and clarity are well organized.
                  </p>
                )}

                {record.sections.grammarAndClarityNotes.length > 0 && (
                  <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Spelling, Grammar &amp; Notation Notes
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {record.sections.grammarAndClarityNotes.map((g, idx) => (
                        <li key={idx}>• {g}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2.5">
                <Target className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <CardTitle>{ui.sectionF}</CardTitle>
              </CardHeader>
              <CardContent>
                {record.sections.examPrepSuggestions.length > 0 ? (
                  <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {record.sections.examPrepSuggestions.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Practice board-style short and long questions for this chapter.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <button
              type="button"
              onClick={() => setShowExtractedText((prev) => !prev)}
              aria-expanded={showExtractedText}
              className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50/70 dark:text-slate-100 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <span>
                Extracted Text Inspected by AI (
                {record.extractedCharCount.toLocaleString()} characters)
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-slate-500 transition-transform duration-150',
                  showExtractedText && 'rotate-180'
                )}
              />
            </button>
            {showExtractedText && (
              <CardContent className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300">
                  {record.extractedTextPreview}
                </pre>
              </CardContent>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
