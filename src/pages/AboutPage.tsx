import { BookOpen, CheckCircle2, Cpu, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { PageId } from '../types/notes';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const RUBRIC_BREAKDOWN = [
  { criterion: 'Concept Accuracy', marks: '25 Marks', detail: 'Verifies scientific, mathematical, or literary correctness against standard board concepts.' },
  { criterion: 'Topic Completeness', marks: '25 Marks', detail: 'Checks coverage of core subtopics, derivations, and key points expected in the chapter.' },
  { criterion: 'Clarity', marks: '15 Marks', detail: 'Evaluates how clearly ideas, steps, and explanations are written for quick revision.' },
  { criterion: 'Exam Relevance', marks: '15 Marks', detail: 'Assesses inclusion of high-yield definitions, formulas, and board-exam focus areas.' },
  { criterion: 'Organization', marks: '10 Marks', detail: 'Reviews headings, bullet structure, and logical progression from concept to example.' },
  { criterion: 'Language & Presentation', marks: '10 Marks', detail: 'Checks grammar, spelling, notation consistency, and overall readability.' },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            About NotesChecker AI · Developed by Prasad Gaikwad
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Free, Honest Study-Note Feedback for Every Student
          </h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            NotesChecker AI was built so Class 11 and Class 12 students preparing
            for CBSE/NCERT and Maharashtra State Board exams can verify their own
            handwritten or typed notes without facing subscriptions, paywalls, or
            locked diagnostic sections.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Instead of giving vague praise, the analyzer extracts text using
            Tesseract OCR or PDF parsing, compares it against built-in chapter
            outlines, and delivers a transparent 100-point rubric report you can
            export as a PDF for revision.
          </p>
          <div className="pt-2">
            <Button onClick={() => onNavigate('analyze')}>
              Try Analyzing Your Notes
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#0F172A]">
            {!imgFailed ? (
              <img
                src="/src/assets/images/about_study_notes_1795881014406.jpg"
                alt="Class 12 NCERT reference textbooks beside structured handwritten study notes"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <BookOpen className="h-10 w-10 text-indigo-600 dark:text-indigo-400" />
                <p className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Built for Board Exam Clarity
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 100-Mark Rubric Transparency */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            How the 100-Mark Rubric Works
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Every score is computed deterministically from six weighted criteria.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RUBRIC_BREAKDOWN.map((item) => (
            <Card key={item.criterion}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.criterion}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                    {item.marks}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Free-Tier Transparency & Limitations */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2.5">
            <Cpu className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <CardTitle>AI &amp; Free Quota Limitations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <p>
              AI evaluation is powered by the free-tier Gemini API (`gemini-4-hydrogen`)
              on the server. Free API tiers enforce rate limits (requests per minute)
              and daily token quotas.
            </p>
            <p>
              We never simulate fake AI feedback if a quota is exceeded—if rate
              limits are reached, the interface informs you honestly so you can
              wait briefly and retry.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <CardTitle>OCR &amp; Syllabus Accuracy Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <p>
              Handwritten notes depend on photo sharpness, lighting, and neatness.
              If Tesseract OCR detects very low confidence, the app asks for a
              clearer image instead of fabricating corrections.
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                Uploaded files are processed transiently and never permanently
                stored on any remote server.
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
