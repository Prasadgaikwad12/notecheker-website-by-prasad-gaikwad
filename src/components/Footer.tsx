import type { PageId, StudyHubTab } from '../types/notes';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onNavigateStudyHub: (tab: StudyHubTab) => void;
}

export function Footer({ onNavigate, onNavigateStudyHub }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-[#0B1120]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-2">
            <div className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              NotesChecker AI
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Free educational notes evaluation and study toolkit for Class 11 and
              Class 12 students across CBSE/NCERT and Maharashtra State Board.
              Available in English, Hindi, and Marathi.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Powered by free-tier Gemini API (subject to standard rate &amp; daily quotas).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analyze')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              Analyze Notes
            </button>
            <button
              type="button"
              onClick={() => onNavigateStudyHub('syllabus')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              Syllabus Tracker
            </button>
            <button
              type="button"
              onClick={() => onNavigateStudyHub('answer-checker')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              Answer Checker
            </button>
            <button
              type="button"
              onClick={() => onNavigateStudyHub('planner')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              Study Planner
            </button>
            <button
              type="button"
              onClick={() => onNavigateStudyHub('analytics')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              Progress Analytics
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              My Analysis History
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="text-left text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800/80 dark:text-slate-400">
          <p>NotesChecker AI · Free Educational Project</p>
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Developed by Prasad Gaikwad
          </p>
        </div>
      </div>
    </footer>
  );
}
