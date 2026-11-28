import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  HelpCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AnalysisRecord,
  FormulaCheckResult,
  SupportedLanguage,
} from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface FormulaCheckerViewProps {
  record: AnalysisRecord;
  language: SupportedLanguage;
  onUpdateRecord: (patch: Partial<AnalysisRecord>) => void;
}

export function FormulaCheckerView({
  record,
  language,
  onUpdateRecord,
}: FormulaCheckerViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const data: FormulaCheckResult | undefined = record.formulaCheck;

  const runFormulaCheck = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/study-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'formula-checker',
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
        throw new Error(json.error || 'Could not run formula verification.');
      }
      onUpdateRecord({ formulaCheck: json as FormulaCheckResult });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to check formulas.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <Calculator className="h-9 w-9 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            Formula, Units &amp; Dimensions Checker
          </h2>
          <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            Detect mathematical and scientific formulas in your uploaded notes,
            verify units and dimensional consistency, and see corrected equations
            in {language}.
          </p>
          {error && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}
          <Button className="mt-6" disabled={loading} onClick={runFormulaCheck}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking Formulas...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Check Formulas ({language})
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
            Formula Verification ({data.language})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {data.overallFormulaNote}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          disabled={loading}
          onClick={runFormulaCheck}
        >
          {loading ? 'Re-checking...' : `Re-check (${language})`}
        </Button>
      </div>

      {data.uncertaintyNotice && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{data.uncertaintyNotice}</span>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Detected Formulas &amp; Dimensional Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.formulas.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No explicit formulas or equations were detected in the extracted text.
              If your notes contain handwritten symbols that OCR missed, try a
              higher-contrast image.
            </p>
          ) : (
            data.formulas.map((item, idx) => {
              const isOk = item.status === 'Correct';
              const isUncertain = item.status === 'Uncertain';
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1120]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.detectedFormula}
                    </code>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        isOk
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : isUncertain
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isOk ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : isUncertain ? (
                        <HelpCircle className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Units &amp; Dimensions:
                      </span>{' '}
                      {item.unitsAndDimensions}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Check Notes:
                      </span>{' '}
                      {item.errorExplanation}
                    </p>
                    {!isOk && item.correctedFormula && (
                      <p className="pt-1">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Corrected Formula:
                        </span>{' '}
                        <code className="font-mono text-slate-900 dark:text-slate-100">
                          {item.correctedFormula}
                        </code>
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
