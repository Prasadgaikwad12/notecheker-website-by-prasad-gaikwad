import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage';
import { AnalyzeNotesPage } from './pages/AnalyzeNotesPage';
import { ContactPage } from './pages/ContactPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { StudyHubPage } from './pages/StudyHubPage';
import type {
  AcademicClass,
  AnalysisRecord,
  PageId,
  StudyHubTab,
  SubjectName,
} from './types/notes';

const THEME_STORAGE_KEY = 'noteschecker_theme_v1';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [studyHubTab, setStudyHubTab] = useState<StudyHubTab>('syllabus');
  const [activeResult, setActiveResult] = useState<AnalysisRecord | null>(null);
  const [preselectedClass, setPreselectedClass] = useState<
    AcademicClass | undefined
  >(undefined);
  const [preselectedSubject, setPreselectedSubject] = useState<
    SubjectName | undefined
  >(undefined);

  // Light mode by default, toggleable to dark navy
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  const navigateTo = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToStudyHub = (tab: StudyHubTab) => {
    setStudyHubTab(tab);
    navigateTo('study-hub');
  };

  const handleQuickStartSubject = (
    academicClass: AcademicClass,
    subject: SubjectName
  ) => {
    setPreselectedClass(academicClass);
    setPreselectedSubject(subject);
    navigateTo('analyze');
  };

  const handleAnalysisComplete = (record: AnalysisRecord) => {
    setActiveResult(record);
    navigateTo('results');
  };

  const handleOpenHistoryReport = (record: AnalysisRecord) => {
    setActiveResult(record);
    navigateTo('results');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar
        currentPage={currentPage}
        hasActiveResult={Boolean(activeResult)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onNavigate={navigateTo}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentPage === 'home' && (
              <HomePage
                onNavigate={navigateTo}
                onNavigateStudyHub={navigateToStudyHub}
                onQuickStartSubject={handleQuickStartSubject}
              />
            )}
            {currentPage === 'analyze' && (
              <AnalyzeNotesPage
                initialClass={preselectedClass}
                initialSubject={preselectedSubject}
                onAnalysisComplete={handleAnalysisComplete}
              />
            )}
            {currentPage === 'results' && (
              <AnalysisResultsPage
                record={activeResult}
                onUpdateRecord={setActiveResult}
                onNavigate={navigateTo}
              />
            )}
            {currentPage === 'study-hub' && (
              <StudyHubPage
                activeTab={studyHubTab}
                onSelectTab={setStudyHubTab}
                onNavigate={navigateTo}
              />
            )}
            {currentPage === 'history' && (
              <HistoryPage
                onOpenReport={handleOpenHistoryReport}
                onNavigate={navigateTo}
              />
            )}
            {currentPage === 'about' && <AboutPage onNavigate={navigateTo} />}
            {currentPage === 'contact' && <ContactPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        onNavigate={navigateTo}
        onNavigateStudyHub={navigateToStudyHub}
      />
    </div>
  );
}
