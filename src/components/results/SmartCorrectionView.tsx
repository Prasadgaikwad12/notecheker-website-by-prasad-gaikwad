import {
  AlertCircle,
  Download,
  FileCheck2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { downloadCorrectedNotes } from '../../lib/pdfExport';
import type {
  AnalysisRecord,
  SmartCorrectionResult,
  SupportedLanguage,
} from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface SmartCorrectionViewProps {
  record: AnalysisRecord;
  language: SupportedLanguage;
  onUpdateRecord: (patch: Partial<AnalysisRecord>) => void;
}

export function SmartCorrectionView({
  record,
  language,
  onUpdateRecord,
}: SmartCorrectionViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const data: SmartCorrectionResult | undefined = record.smartCorrection;

  const generateCorrection = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/study-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'smart-correction',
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
        throw new Error(json.error || 'Could not generate smart corrections.');
      }
      onUpdateRecord({ smartCorrection: json as SmartCorrectionResult });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate corrections.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <FileCheck2 className="h-9 w-9 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            Smart Notes Correction
          </h2>
          <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            Highlight incorrect sentences in your notes, inspect original vs.
            corrected lines side by side with clear explanations, and download
            clean corrected study notes in {language}.
          </p>
          {error && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}
          <Button className="mt-6" disabled={loading} onClick={generateCorrection}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking Sentences...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Smart Corrections ({language})
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Smart Notes Correction ({data.language})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {data.summaryNote ||
              `Found ${data.highlights.length} sentence(s) to refine or correct.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={loading}
            onClick={generateCorrection}
          >
            {loading ? 'Refreshing...' : `Regenerate (${language})`}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => downloadCorrectedNotes(record, data, 'txt')}
          >
            <Download className="h-3.5 w-3.5" />
            Download TXT
          </Button>
          <Button
            size="sm"
            onClick={() => downloadCorrectedNotes(record, data, 'pdf')}
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Sentence-by-Sentence Side-by-Side Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Highlighted Sentence Corrections</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.highlights.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No sentence-level factual or phrasing errors were flagged in your
              extracted notes.
            </p>
          ) : (
            data.highlights.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1120]"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{item.errorType}</span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-rose-200/80 bg-rose-50/70 p-3 dark:border-rose-900/50 dark:bg-rose-950/25">
                    <div className="text-xs font-semibold text-rose-800 dark:text-rose-300">
                      Original Content
                    </div>
                    <p className="mt-1 text-sm text-slate-800 line-through decoration-rose-400/80 dark:text-slate-200">
                      {item.originalSentence}
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/25">
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      Corrected Content
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.correctedSentence}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <p>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Why it was wrong:
                    </span>{' '}
                    {item.explanation}
                  </p>
                  <p>
                    <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                      Improved explanation:
                    </span>{' '}
                    {item.improvedExplanation}
                  </p>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Full Side-by-Side Original vs Corrected Document */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Original Extracted Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1120] dark:text-slate-300">
              {record.extractedTextPreview}
            </pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Corrected &amp; Improved Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-4 font-sans text-xs leading-relaxed text-slate-800 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-slate-200">
              {data.correctedFullText}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
