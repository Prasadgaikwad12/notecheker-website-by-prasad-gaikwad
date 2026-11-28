import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { PageId, StudyHubTab } from '../types/notes';
import { AnswerCheckerPanel } from '../components/hub/AnswerCheckerPanel';
import { ProgressAnalyticsPanel } from '../components/hub/ProgressAnalyticsPanel';
import { StudyPlannerPanel } from '../components/hub/StudyPlannerPanel';
import { SyllabusTrackerPanel } from '../components/hub/SyllabusTrackerPanel';

interface StudyHubPageProps {
  activeTab: StudyHubTab;
  onSelectTab: (tab: StudyHubTab) => void;
  onNavigate: (page: PageId) => void;
}

const HUB_TABS: Array<{
  id: StudyHubTab;
  label: string;
  icon: typeof BookOpen;
}> = [
  { id: 'syllabus', label: 'Syllabus Tracker', icon: BookOpen },
  { id: 'answer-checker', label: 'Answer Checker', icon: CheckCircle2 },
  { id: 'planner', label: 'AI Study Planner', icon: Calendar },
  { id: 'analytics', label: 'Progress Analytics', icon: BarChart3 },
];

export function StudyHubPage({
  activeTab,
  onSelectTab,
  onNavigate,
}: StudyHubPageProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end dark:border-slate-800">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Student Study Hub
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Track chapter syllabus completion, grade handwritten exam answers,
            plan your revision schedule, and monitor progress analytics—100% free.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0F172A]">
          {HUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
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
      </div>

      {activeTab === 'syllabus' && <SyllabusTrackerPanel />}
      {activeTab === 'answer-checker' && <AnswerCheckerPanel />}
      {activeTab === 'planner' && <StudyPlannerPanel />}
      {activeTab === 'analytics' && (
        <ProgressAnalyticsPanel onNavigate={onNavigate} />
      )}
    </div>
  );
}
