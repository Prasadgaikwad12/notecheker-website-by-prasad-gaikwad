import {
  Download,
  ExternalLink,
  FileText,
  History,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SUBJECTS } from '../data/syllabus';
import {
  clearAnalysisHistory,
  deleteAnalysisRecord,
  getAnalysisHistory,
} from '../lib/historyStorage';
import { downloadAnalysisReportPdf } from '../lib/pdfExport';
import { formatBytes, formatDateTime } from '../lib/utils';
import type { AnalysisRecord, PageId, SubjectName } from '../types/notes';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';

interface HistoryPageProps {
  onOpenReport: (record: AnalysisRecord) => void;
  onNavigate: (page: PageId) => void;
}

export function HistoryPage({ onOpenReport, onNavigate }: HistoryPageProps) {
  const [records, setRecords] = useState<AnalysisRecord[]>(() =>
    getAnalysisHistory()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectName | 'All'>('All');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (subjectFilter !== 'All' && item.subject !== subjectFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.chapterTitle.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.board.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, subjectFilter]);

  const handleDeleteOne = (id: string) => {
    setRecords(deleteAnalysisRecord(id));
  };

  const handleClearAll = () => {
    clearAnalysisHistory();
    setRecords([]);
    setConfirmClearAll(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end dark:border-slate-800">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Analysis History
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Saved locally in your browser. Reopen any full report, export a PDF,
            or delete past evaluations anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {records.length > 0 && !confirmClearAll && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmClearAll(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All History
            </Button>
          )}
          {confirmClearAll && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
              <span>Delete all saved reports?</span>
              <button
                type="button"
                onClick={handleClearAll}
                className="font-semibold underline cursor-pointer"
              >
                Yes, delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="ml-1 text-slate-600 hover:underline dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
          <Button size="sm" onClick={() => onNavigate('analyze')}>
            Analyze New Notes
          </Button>
        </div>
      </div>

      {/* Search & Subject Filter */}
      {records.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by chapter, subject, or file name..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#0F172A]">
            {(['All', ...SUBJECTS] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  subjectFilter === subj
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* History List or Empty State */}
      {records.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <History className="h-10 w-10 text-slate-400" />
            <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              No Saved Analyses Yet
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Once you analyze a PDF, handwritten photo, or text note, your score
              and full diagnostic report will appear here automatically.
            </p>
            <Button className="mt-6" onClick={() => onNavigate('analyze')}>
              Analyze Your First Notes
            </Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-slate-600 dark:text-slate-400">
            No history entries match your current filter.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      {item.subject}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.academicClass}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.board}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateTime(item.createdAt)}</span>
                  </div>

                  <h2 className="truncate font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {item.chapterTitle}
                  </h2>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.fileName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatBytes(item.fileSizeBytes)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="text-left sm:text-right">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Score
                    </div>
                    <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                      {item.scores.total}
                      <span className="text-sm font-normal text-slate-400">
                        /100
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => onOpenReport(item)}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Report
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Download PDF report for ${item.chapterTitle}`}
                      onClick={() => downloadAnalysisReportPdf(item)}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete ${item.chapterTitle}`}
                      onClick={() => handleDeleteOne(item.id)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
