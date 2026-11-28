import {
  BookOpenCheck,
  Download,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { downloadSummaryPdf } from '../../lib/pdfExport';
import type {
  AnalysisRecord,
  NotesSummaryResult,
  SupportedLanguage,
} from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface SummarizerViewProps {
  record: AnalysisRecord;
  language: SupportedLanguage;
  onUpdateRecord: (patch: Partial<AnalysisRecord>) => void;
}

export function SummarizerView({
  record,
  language,
  onUpdateRecord,
}: SummarizerViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summary: NotesSummaryResult | undefined = record.notesSummary;

  const generateSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/study-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'summarizer',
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
        throw new Error(json.error || 'Could not generate notes summary.');
      }
      onUpdateRecord({ notesSummary: json as NotesSummaryResult });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to summarize notes.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!summary) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <BookOpenCheck className="h-9 w-9 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            Notes Summarizer &amp; Quick Revision Sheet
          </h2>
          <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            Condense long notes into crisp short notes, a chapter summary,
            extracted key formulas, and a printable PDF revision sheet in{' '}
            {language}.
          </p>
          {error && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}
          <Button className="mt-6" disabled={loading} onClick={generateSummary}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Summarizing Notes...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Summary Sheet ({language})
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
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Revision Summary ({summary.language})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {record.chapterTitle} · {record.subject}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={loading}
            onClick={generateSummary}
          >
            {loading ? 'Refreshing...' : `Regenerate (${language})`}
          </Button>
          <Button
            size="sm"
            onClick={() => downloadSummaryPdf(record, summary)}
          >
            <Download className="h-3.5 w-3.5" />
            Export Summary as PDF
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chapter Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {summary.chapterSummary}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Short Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {summary.shortNotes.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Extracted Formulas */}
      <Card>
        <CardHeader>
          <CardTitle>Extracted Important Formulas</CardTitle>
        </CardHeader>
        <CardContent>
          {summary.keyFormulas.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No mathematical formulas were present in this excerpt.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {summary.keyFormulas.map((f, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0B1120]"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {f.name}
                  </div>
                  <div className="mt-1 font-mono text-xs text-indigo-700 dark:text-indigo-300">
                    {f.expression}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {f.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Revision Sheet */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Revision Sheet</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {summary.quickRevisionSheet.map((block, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1120]"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {block.heading}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {block.bullets.map((b, bIdx) => (
                  <li key={bIdx}>• {b}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
