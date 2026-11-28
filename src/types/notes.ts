export type PageId =
  | 'home'
  | 'analyze'
  | 'results'
  | 'study-hub'
  | 'history'
  | 'about'
  | 'contact';

export type StudyHubTab =
  | 'syllabus'
  | 'answer-checker'
  | 'planner'
  | 'analytics';

export type AnalysisTab =
  | 'report'
  | 'correction'
  | 'formulas'
  | 'flashcards'
  | 'quiz'
  | 'summarizer';

export type SupportedLanguage = 'English' | 'Hindi' | 'Marathi';

export type AcademicClass = 'Class 11' | 'Class 12';

export type BoardName = 'CBSE/NCERT' | 'Maharashtra State Board';

export type SubjectName =
  | 'Physics'
  | 'Chemistry'
  | 'Mathematics'
  | 'Biology'
  | 'English';

export interface ChapterSyllabus {
  id: string;
  title: string;
  unit: string;
  keyConcepts: string[];
  coreFormulasAndDefinitions: string[];
  expectedDiagrams: string[];
  examFocusTopics: string[];
}

export interface RubricScores {
  total: number;
  conceptAccuracy: number; // /25
  topicCompleteness: number; // /25
  clarity: number; // /15
  examRelevance: number; // /15
  organization: number; // /10
  presentation: number; // /10
}

export interface MistakeItem {
  issue: string;
  correction: string;
  severity: 'High' | 'Medium' | 'Low';
}

export interface FormulaDefinitionItem {
  name: string;
  detail: string;
  whyImportant: string;
}

export interface AnalysisSections {
  strengths: string[];
  mistakes: MistakeItem[];
  missingTopics: string[];
  formulasAndDefinitions: FormulaDefinitionItem[];
  missingDiagrams: string[];
  grammarAndClarityNotes: string[];
  improvements: string[];
  examPrepSuggestions: string[];
}

// Feature 1: Smart Notes Correction
export interface SentenceCorrection {
  originalSentence: string;
  correctedSentence: string;
  errorType: string;
  explanation: string;
  improvedExplanation: string;
}

export interface SmartCorrectionResult {
  generatedAt: string;
  language: SupportedLanguage;
  highlights: SentenceCorrection[];
  correctedFullText: string;
  summaryNote: string;
}

// Feature 8: Formula Checker
export interface CheckedFormula {
  detectedFormula: string;
  status: 'Correct' | 'Incorrect' | 'Incomplete' | 'Uncertain';
  unitsAndDimensions: string;
  errorExplanation: string;
  correctedFormula: string;
}

export interface FormulaCheckResult {
  generatedAt: string;
  language: SupportedLanguage;
  formulas: CheckedFormula[];
  overallFormulaNote: string;
  uncertaintyNotice: string;
}

// Feature 3: AI Flashcards
export interface FlashcardItem {
  id: string;
  category: 'Formula' | 'Definition' | 'Concept';
  question: string;
  answer: string;
  hint: string;
  memoryState: 'unseen' | 'remembered' | 'forgotten';
}

export interface FlashcardDeck {
  generatedAt: string;
  language: SupportedLanguage;
  cards: FlashcardItem[];
}

// Feature 4: AI Quiz Generator
export interface QuizQuestion {
  id: string;
  difficulty: 'Easy' | 'Medium' | 'Difficult';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  createdAt: string;
  analysisId: string;
  academicClass: AcademicClass;
  board: BoardName;
  subject: SubjectName;
  chapterTitle: string;
  language: SupportedLanguage;
  score: number;
  totalQuestions: number;
  percentage: number;
  questions: QuizQuestion[];
  userAnswers: number[];
}

// Feature 6: Notes Summarizer
export interface NotesSummaryResult {
  generatedAt: string;
  language: SupportedLanguage;
  chapterSummary: string;
  shortNotes: string[];
  keyFormulas: Array<{ name: string; expression: string; note: string }>;
  quickRevisionSheet: Array<{ heading: string; bullets: string[] }>;
}

export interface AnalysisRecord {
  id: string;
  createdAt: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  academicClass: AcademicClass;
  board: BoardName;
  subject: SubjectName;
  chapterTitle: string;
  syllabusMatched: boolean;
  syllabusNotice: string;
  handwritingWarning?: string;
  ocrConfidence?: number;
  notesLanguage?: SupportedLanguage;
  reportLanguage?: SupportedLanguage;
  extractedTextPreview: string;
  extractedCharCount: number;
  scores: RubricScores;
  sections: AnalysisSections;
  smartCorrection?: SmartCorrectionResult;
  formulaCheck?: FormulaCheckResult;
  flashcardDeck?: FlashcardDeck;
  notesSummary?: NotesSummaryResult;
}

// Feature 2: Syllabus Tracker
export interface TopicCompletionEntry {
  completed: boolean;
  completedAt?: string;
  source: 'manual' | 'notes';
}

export type SyllabusProgressMap = Record<string, TopicCompletionEntry>;

// Feature 5: AI Study Planner
export interface StudyTask {
  id: string;
  subject: SubjectName;
  chapter: string;
  activity: string;
  durationMinutes: number;
  priority: 'High' | 'Medium' | 'Normal';
  completed: boolean;
}

export interface StudyDayPlan {
  date: string;
  focusLabel: string;
  tasks: StudyTask[];
}

export interface StudyPlan {
  id: string;
  createdAt: string;
  examDate: string;
  academicClass: AcademicClass;
  board: BoardName;
  dailyHours: number;
  weakSubjects: SubjectName[];
  days: StudyDayPlan[];
}

// Feature 7: Answer Checker
export interface MarkingSchemeCriterion {
  criterion: string;
  status: 'Covered' | 'Partial' | 'Missing';
  marksAwarded: number;
  maxCriterionMarks: number;
  feedback: string;
}

export interface AnswerCheckRecord {
  id: string;
  createdAt: string;
  academicClass: AcademicClass;
  board: BoardName;
  subject: SubjectName;
  language: SupportedLanguage;
  questionText: string;
  maxMarks: number;
  hasCustomMarkingScheme: boolean;
  extractedAnswerText: string;
  ocrConfidence?: number;
  estimatedMarks: number;
  confidenceNote: string;
  markingSchemeComparison: MarkingSchemeCriterion[];
  missingPoints: string[];
  improvedAnswer: string;
  disclaimer: string;
}
