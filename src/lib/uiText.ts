import type { SupportedLanguage } from '../types/notes';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  'English',
  'Hindi',
  'Marathi',
];

export const LANGUAGE_NATIVE_LABELS: Record<SupportedLanguage, string> = {
  English: 'English',
  Hindi: 'हिन्दी (Hindi)',
  Marathi: 'मराठी (Marathi)',
};

export interface ReportUiLabels {
  overallScore: string;
  scoreBreakdown: string;
  sectionA: string;
  sectionB: string;
  sectionC: string;
  sectionD: string;
  sectionE: string;
  sectionF: string;
  analyzeAgain: string;
  downloadPdf: string;
  viewHistory: string;
  tabReport: string;
  tabCorrection: string;
  tabFormulas: string;
  tabFlashcards: string;
  tabQuiz: string;
  tabSummarizer: string;
}

export const REPORT_UI_LABELS: Record<SupportedLanguage, ReportUiLabels> = {
  English: {
    overallScore: 'Overall Score',
    scoreBreakdown: 'Score Breakdown',
    sectionA: 'A. What is good in your notes?',
    sectionB: 'B. What mistakes did AI find?',
    sectionC: 'C. Which topics are missing?',
    sectionD: 'D. Which formulas and definitions should be added?',
    sectionE: 'E. How can you improve your notes?',
    sectionF: 'F. Important exam preparation suggestions',
    analyzeAgain: 'Analyze Again',
    downloadPdf: 'Download Report as PDF',
    viewHistory: 'View History',
    tabReport: 'Evaluation Report',
    tabCorrection: 'Smart Correction',
    tabFormulas: 'Formula Checker',
    tabFlashcards: 'Flashcards',
    tabQuiz: 'AI Quiz',
    tabSummarizer: 'Summarizer',
  },
  Hindi: {
    overallScore: 'कुल स्कोर',
    scoreBreakdown: 'अंक विभाजन',
    sectionA: 'A. आपके नोट्स में क्या अच्छा है?',
    sectionB: 'B. AI ने कौन-सी गलतियाँ पाईं?',
    sectionC: 'C. कौन-से विषय छूट गए हैं?',
    sectionD: 'D. कौन-से सूत्र और परिभाषाएँ जोड़ी जानी चाहिए?',
    sectionE: 'E. आप अपने नोट्स कैसे सुधार सकते हैं?',
    sectionF: 'F. महत्वपूर्ण परीक्षा तैयारी सुझाव',
    analyzeAgain: 'फिर से जाँचें',
    downloadPdf: 'PDF रिपोर्ट डाउनलोड करें',
    viewHistory: 'इतिहास देखें',
    tabReport: 'मूल्यांकन रिपोर्ट',
    tabCorrection: 'स्मार्ट सुधार',
    tabFormulas: 'सूत्र जाँच',
    tabFlashcards: 'फ्लैशकार्ड्स',
    tabQuiz: 'AI क्विज़',
    tabSummarizer: 'सारांश',
  },
  Marathi: {
    overallScore: 'एकूण गुण',
    scoreBreakdown: 'गुण विभागणी',
    sectionA: 'A. तुमच्या नोट्समध्ये काय चांगले आहे?',
    sectionB: 'B. AI ला कोणत्या चुका आढळल्या?',
    sectionC: 'C. कोणते विषय राहिले आहेत?',
    sectionD: 'D. कोणती सूत्रे आणि व्याख्या जोडाव्यात?',
    sectionE: 'E. तुम्ही तुमच्या नोट्स कशा सुधारू शकता?',
    sectionF: 'F. परीक्षेच्या तयारीसाठी महत्त्वाच्या सूचना',
    analyzeAgain: 'पुन्हा तपासा',
    downloadPdf: 'PDF अहवाल डाउनलोड करा',
    viewHistory: 'इतिहास पहा',
    tabReport: 'मूल्यमापन अहवाल',
    tabCorrection: 'स्मार्ट दुरुस्ती',
    tabFormulas: 'सूत्र तपासणी',
    tabFlashcards: 'फ्लॅशकार्ड्स',
    tabQuiz: 'AI प्रश्नमंजुषा',
    tabSummarizer: 'सारांश',
  },
};
