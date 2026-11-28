import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AnalysisRecord,
  FlashcardDeck,
  SupportedLanguage,
} from '../../types/notes';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

interface FlashcardsViewProps {
  record: AnalysisRecord;
  language: SupportedLanguage;
  onUpdateRecord: (patch: Partial<AnalysisRecord>) => void;
}

export function FlashcardsView({
  record,
  language,
  onUpdateRecord,
}: FlashcardsViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'forgotten'>('all');

  const deck: FlashcardDeck | undefined = record.flashcardDeck;

  const generateFlashcards = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/study-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'flashcards',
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
        throw new Error(json.error || 'Could not generate flashcards.');
      }
      setCurrentIdx(0);
      setFlipped(false);
      setFilterMode('all');
      onUpdateRecord({ flashcardDeck: json as FlashcardDeck });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate flashcards.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!deck || deck.cards.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <Layers className="h-9 w-9 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            AI Flashcard Generator
          </h2>
          <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            Turn your uploaded notes into interactive Question-Answer flashcards
            covering formulas, definitions, and core concepts with revision tracking.
          </p>
          {error && (
            <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}
          <Button className="mt-6" disabled={loading} onClick={generateFlashcards}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating Flashcards...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Flashcards ({language})
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const rememberedCount = deck.cards.filter(
    (c) => c.memoryState === 'remembered'
  ).length;
  const forgottenCount = deck.cards.filter(
    (c) => c.memoryState === 'forgotten'
  ).length;

  const visibleCards =
    filterMode === 'forgotten'
      ? deck.cards.filter((c) => c.memoryState === 'forgotten')
      : deck.cards;

  const safeIdx = Math.min(currentIdx, Math.max(0, visibleCards.length - 1));
  const activeCard = visibleCards[safeIdx];

  const markCard = (cardId: string, state: 'remembered' | 'forgotten') => {
    const nextCards = deck.cards.map((c) =>
      c.id === cardId ? { ...c, memoryState: state } : c
    );
    onUpdateRecord({
      flashcardDeck: { ...deck, cards: nextCards },
    });
    setFlipped(false);
    if (safeIdx < visibleCards.length - 1) {
      setCurrentIdx(safeIdx + 1);
    }
  };

  const resetProgress = () => {
    const nextCards = deck.cards.map((c) => ({ ...c, memoryState: 'unseen' as const }));
    onUpdateRecord({
      flashcardDeck: { ...deck, cards: nextCards },
    });
    setFilterMode('all');
    setCurrentIdx(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Revision Flashcards ({deck.language})
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span>{deck.cards.length} Total</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-400">
              {rememberedCount} Remembered
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-rose-700 dark:text-rose-400">
              {forgottenCount} Forgotten
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#0B1120]">
            <button
              type="button"
              onClick={() => {
                setFilterMode('all');
                setCurrentIdx(0);
                setFlipped(false);
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All ({deck.cards.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterMode('forgotten');
                setCurrentIdx(0);
                setFlipped(false);
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                filterMode === 'forgotten'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Review Forgotten ({forgottenCount})
            </button>
          </div>

          <Button size="sm" variant="outline" onClick={resetProgress}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={loading}
            onClick={generateFlashcards}
          >
            {loading ? 'Creating...' : `Regenerate (${language})`}
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {visibleCards.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            <p className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
              No forgotten cards right now. Switch to All Cards to keep revising.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Interactive Flip Card */}
          <Card>
            <CardContent className="p-8">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {activeCard.category} · Card {safeIdx + 1} of{' '}
                  {visibleCards.length}
                </span>
                <span className="font-medium capitalize">
                  {activeCard.memoryState === 'unseen'
                    ? 'Not rated yet'
                    : activeCard.memoryState}
                </span>
              </div>

              <div
                onClick={() => setFlipped((prev) => !prev)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((prev) => !prev);
                  }
                }}
                className="mt-5 flex min-h-[200px] cursor-pointer flex-col justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-[#0B1120] dark:hover:border-indigo-500/60"
              >
                <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {flipped ? 'Answer' : 'Question (Click to reveal answer)'}
                </div>
                <p className="mt-3 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                  {flipped ? activeCard.answer : activeCard.question}
                </p>
                {!flipped && activeCard.hint && (
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Hint: {activeCard.hint}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={safeIdx === 0}
                    onClick={() => {
                      setCurrentIdx((i) => Math.max(0, i - 1));
                      setFlipped(false);
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={safeIdx >= visibleCards.length - 1}
                    onClick={() => {
                      setCurrentIdx((i) =>
                        Math.min(visibleCards.length - 1, i + 1)
                      );
                      setFlipped(false);
                    }}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => markCard(activeCard.id, 'forgotten')}
                  >
                    <XCircle className="h-4 w-4" />
                    Forgot
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => markCard(activeCard.id, 'remembered')}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Remembered
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
