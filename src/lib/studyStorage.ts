import type {
  AnswerCheckRecord,
  QuizAttempt,
  StudyPlan,
  SyllabusProgressMap,
} from '../types/notes';

const QUIZ_HISTORY_KEY = 'noteschecker_quiz_history_v1';
const SYLLABUS_PROGRESS_KEY = 'noteschecker_syllabus_progress_v1';
const STUDY_PLAN_KEY = 'noteschecker_study_plan_v1';
const ANSWER_CHECK_HISTORY_KEY = 'noteschecker_answer_checks_v1';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

// Quiz History
export function getQuizHistory(): QuizAttempt[] {
  const data = readJson<QuizAttempt[]>(QUIZ_HISTORY_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveQuizAttempt(attempt: QuizAttempt): QuizAttempt[] {
  const next = [attempt, ...getQuizHistory()].slice(0, 40);
  writeJson(QUIZ_HISTORY_KEY, next);
  return next;
}

export function deleteQuizAttempt(id: string): QuizAttempt[] {
  const next = getQuizHistory().filter((q) => q.id !== id);
  writeJson(QUIZ_HISTORY_KEY, next);
  return next;
}

// Syllabus Tracker
export function getSyllabusProgress(): SyllabusProgressMap {
  const data = readJson<SyllabusProgressMap>(SYLLABUS_PROGRESS_KEY, {});
  return data && typeof data === 'object' ? data : {};
}

export function saveSyllabusProgress(progress: SyllabusProgressMap): void {
  writeJson(SYLLABUS_PROGRESS_KEY, progress);
}

// Study Planner
export function getSavedStudyPlan(): StudyPlan | null {
  return readJson<StudyPlan | null>(STUDY_PLAN_KEY, null);
}

export function saveStudyPlan(plan: StudyPlan | null): void {
  if (plan === null) {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STUDY_PLAN_KEY);
    }
    return;
  }
  writeJson(STUDY_PLAN_KEY, plan);
}

// Answer Checker History
export function getAnswerCheckHistory(): AnswerCheckRecord[] {
  const data = readJson<AnswerCheckRecord[]>(ANSWER_CHECK_HISTORY_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveAnswerCheckRecord(
  record: AnswerCheckRecord
): AnswerCheckRecord[] {
  const next = [record, ...getAnswerCheckHistory()].slice(0, 20);
  writeJson(ANSWER_CHECK_HISTORY_KEY, next);
  return next;
}

export function deleteAnswerCheckRecord(id: string): AnswerCheckRecord[] {
  const next = getAnswerCheckHistory().filter((r) => r.id !== id);
  writeJson(ANSWER_CHECK_HISTORY_KEY, next);
  return next;
}
