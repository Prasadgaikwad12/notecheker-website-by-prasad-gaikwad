import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileSearch,
  FileText,
  GraduationCap,
  ScanText,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AcademicClass,
  PageId,
  StudyHubTab,
  SubjectName,
} from '../types/notes';
import { ACADEMIC_CLASSES, SUBJECTS } from '../data/syllabus';
import { cn } from '../lib/utils';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onNavigateStudyHub: (tab: StudyHubTab) => void;
  onQuickStartSubject: (academicClass: AcademicClass, subject: SubjectName) => void;
}

const FEATURES = [
  {
    index: '01',
    title: '100-Mark Rubric & Smart Correction',
    description:
      'Score notes out of 100, highlight incorrect sentences side by side with improved explanations, and check formulas, units, and dimensions.',
    icon: GraduationCap,
  },
  {
    index: '02',
    title: 'Handwritten OCR in English, Hindi & Marathi',
    description:
      'Upload JPG/PNG photos of handwritten pages, typed TXT notes, or PDF documents and view reports in your preferred language.',
    icon: ScanText,
  },
  {
    index: '03',
    title: 'Flashcards, AI Quizzes & Summarizer',
    description:
      'Turn any analyzed note into flip flashcards, Easy/Medium/Difficult MCQs with score history, and downloadable PDF revision summaries.',
    icon: FileSearch,
  },
  {
    index: '04',
    title: 'Syllabus Tracker, Answer Checker & Planner',
    description:
      'Track chapter completion, estimate handwritten exam answer marks against marking schemes, plan revision before exams, and track score trends.',
    icon: FileText,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Choose Class, Board & Language',
    detail:
      'Pick Class 11 or 12, select CBSE/NCERT or Maharashtra State Board, choose your chapter, and set English, Hindi, or Marathi.',
  },
  {
    step: '02',
    title: 'Upload & Preview Notes',
    detail:
      'Drop a handwritten photo (JPG/PNG), PDF document, or TXT file up to 10 MB and preview it immediately.',
  },
  {
    step: '03',
    title: 'Extract Text & Compare Syllabus',
    detail:
      'Tesseract OCR or PDF parsing reads your notes, flags blurry scans, and pairs your text with the chapter syllabus.',
  },
  {
    step: '04',
    title: 'Revise With Built-in Study Tools',
    detail:
      'Inspect corrections, check formulas, practice flashcards & MCQs, export PDF summaries, and track exam readiness.',
  },
];

const FAQS = [
  {
    q: 'Is NotesChecker AI really 100% free?',
    a: 'Yes. All features—including Smart Notes Correction, Flashcards, Quizzes, Summarizer, Syllabus Tracker, Answer Checker, Study Planner, Formula Checker, and Progress Analytics—are completely free with no paywalls.',
  },
  {
    q: 'Are Answer Checker marks official?',
    a: 'No. Answer Checker scores are clearly labeled as AI-generated estimates based on your uploaded marking scheme or standard board step-marking criteria, meant strictly for self-practice.',
  },
  {
    q: 'Which languages are supported for notes and reports?',
    a: 'You can analyze notes and generate AI reports, corrections, flashcards, quizzes, and summaries in English, Hindi (हिन्दी), and Marathi (मराठी).',
  },
  {
    q: 'Are there any usage limits on the free version?',
    a: 'Yes, we are transparent about limits: the free Gemini API quota enforces per-minute and daily request caps. If a quota limit is reached during heavy usage, the app informs you clearly so you can retry after a short pause.',
  },
  {
    q: 'Where are my uploaded notes, quizzes, and study plans stored?',
    a: 'Uploaded files are processed transiently in memory to extract text and run AI evaluation—they are never permanently stored on a remote server. Your reports, quiz scores, syllabus progress, and study schedules are saved locally in your browser.',
  },
];

export function HomePage({
  onNavigate,
  onNavigateStudyHub,
  onQuickStartSubject,
}: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="border-b border-slate-200/80 bg-white pt-10 pb-16 dark:border-slate-800/80 dark:bg-[#0B1120]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Free Educational Edition</span>
                <span aria-hidden="true">·</span>
                <span>English, Hindi &amp; Marathi</span>
                <span aria-hidden="true">·</span>
                <span className="text-indigo-600 dark:text-indigo-400">
                  Developed by Prasad Gaikwad
                </span>
              </div>

              <h1
                className="font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Check Your Notes. Improve Your Knowledge.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Upload your study notes and let AI check their quality, accuracy,
                completeness, and exam readiness. Completely free.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Button size="lg" onClick={() => onNavigate('analyze')}>
                  Analyze Notes
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="lg" onClick={scrollToHowItWorks}>
                  How It Works
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  PDF, JPG, PNG &amp; TXT
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  No Sign-Up or Payment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  CBSE &amp; Maharashtra Board
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#0F172A]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_study_workspace_1795881014788.jpg"
                    alt="Neat handwritten physics and calculus study notebooks on a bright desk"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-8 text-center dark:from-[#0F172A] dark:via-[#111C35] dark:to-[#1E1B4B]">
                    <BookOpen className="mb-3 h-10 w-10 text-indigo-600 dark:text-indigo-400" />
                    <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                      NotesChecker AI Workspace
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Features */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Complete Free Study Toolkit
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400">
              Everything from rubric checking and formula verification to
              flashcards, MCQs, answer grading, and exam scheduling.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => onNavigateStudyHub('syllabus')}
          >
            Open Study Hub
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.index}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {feature.index}
                    </span>
                    <Icon className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Direct Study Hub Tool Launchers */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigateStudyHub('syllabus')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-indigo-500/60 cursor-pointer"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Syllabus Tracker
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Track topic completion
              </div>
            </div>
            <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateStudyHub('answer-checker')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-indigo-500/60 cursor-pointer"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Answer Checker
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                OCR marking-scheme check
              </div>
            </div>
            <FileCheck2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateStudyHub('planner')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-indigo-500/60 cursor-pointer"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                AI Study Planner
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Exam countdown schedule
              </div>
            </div>
            <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateStudyHub('analytics')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-indigo-500/60 cursor-pointer"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Progress Analytics
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Score trends &amp; weak chapters
              </div>
            </div>
            <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </button>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800/80 dark:bg-[#0F172A]/60"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                How It Works
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-400">
                Four straightforward steps from notebook page to actionable study feedback.
              </p>
            </div>
            <Button variant="outline" onClick={() => onNavigate('analyze')}>
              Start an Evaluation
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-[#0B1120]"
              >
                <div className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  Step {item.step}
                </div>
                <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Classes & Subjects */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Supported Classes, Boards &amp; Subjects
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Built-in chapter outlines cover core topics, standard formulas, and
              expected diagrams for both CBSE/NCERT and Maharashtra State Board.
              Click any subject to launch the analyzer right away.
            </p>
            <div className="pt-2 text-sm text-slate-700 dark:text-slate-300">
              <div className="font-medium">Supported Classes</div>
              <div className="mt-1 text-slate-600 dark:text-slate-400">
                Class 11 · Class 12
              </div>
              <div className="mt-4 font-medium">Supported Boards</div>
              <div className="mt-1 text-slate-600 dark:text-slate-400">
                CBSE / NCERT · Maharashtra State Board
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {ACADEMIC_CLASSES.map((cls) => (
              <Card key={cls}>
                <CardContent className="p-6">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {cls}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    CBSE/NCERT &amp; Maharashtra State Board
                  </p>
                  <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                    {SUBJECTS.map((subj) => (
                      <button
                        key={`${cls}-${subj}`}
                        type="button"
                        onClick={() => onQuickStartSubject(cls, subj)}
                        className="flex w-full items-center justify-between py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400 cursor-pointer"
                      >
                        <span>{subj}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="space-y-2 text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Clear answers about free access, OCR accuracy, and student privacy.
          </p>
        </div>

        <div className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0F172A]">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50/70 dark:text-slate-100 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
