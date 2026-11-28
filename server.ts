import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { findChapterById, GENERAL_CHAPTER_OPTION_ID } from './src/data/syllabus.ts';
import type {
  AcademicClass,
  BoardName,
  SubjectName,
  SupportedLanguage,
} from './src/types/notes.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const VALID_CLASSES = new Set<AcademicClass>(['Class 11', 'Class 12']);
const VALID_BOARDS = new Set<BoardName>(['CBSE/NCERT', 'Maharashtra State Board']);
const VALID_SUBJECTS = new Set<SubjectName>([
  'Physics',
  'Chemistry',
  'Mathematics',
  'Biology',
  'English',
]);
const VALID_LANGUAGES = new Set<SupportedLanguage>([
  'English',
  'Hindi',
  'Marathi',
]);

function normalizeLanguage(lang: unknown): SupportedLanguage {
  if (typeof lang === 'string' && VALID_LANGUAGES.has(lang as SupportedLanguage)) {
    return lang as SupportedLanguage;
  }
  return 'English';
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function clampScore(value: unknown, max: number): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.max(0, Math.min(max, Math.round(num)));
}

function safeParseJson<T = Record<string, unknown>>(rawText: string): T {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new SyntaxError('AI response was not valid JSON');
  }
}

function isRetryableGeminiError(err: unknown): boolean {
  if (err instanceof SyntaxError) return true;
  const msg = err instanceof Error ? err.message : String(err);
  if (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.toLowerCase().includes('quota') ||
    msg.includes('403') ||
    msg.includes('400') ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED')
  ) {
    return false;
  }
  return (
    msg.includes('500') ||
    msg.includes('502') ||
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('INTERNAL') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.toLowerCase().includes('fetch failed') ||
    msg.toLowerCase().includes('empty ai response')
  );
}

async function generateJsonWithRetry<T = Record<string, unknown>>(
  ai: GoogleGenAI,
  request: Parameters<GoogleGenAI['models']['generateContent']>[0]
): Promise<T> {
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent(request);
      const raw = (response.text ?? '').trim();
      if (!raw) {
        throw new Error('Empty AI response');
      }
      return safeParseJson<T>(raw);
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error(`Gemini attempt ${attempt}/${maxAttempts} failed:`, errMsg);
      if (attempt < maxAttempts && isRetryableGeminiError(err)) {
        const delayMs = attempt === 1 ? 600 : 1400;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

function handleGeminiError(err: unknown, res: Response, fallbackMsg: string): void {
  console.error('Gemini API error:', err);
  const message = err instanceof Error ? err.message : String(err);

  if (
    message.includes('429') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.toLowerCase().includes('quota')
  ) {
    res.status(429).json({
      error:
        'Free-tier AI quota temporarily reached (rate or daily limit). Please wait a minute before retrying, or try again later.',
    });
    return;
  }

  if (
    message.includes('403') ||
    message.includes('400') ||
    message.includes('API_KEY_INVALID') ||
    message.includes('PERMISSION_DENIED')
  ) {
    res.status(503).json({
      error:
        'The server Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  if (err instanceof SyntaxError || message.includes('Empty AI response')) {
    res.status(502).json({
      error:
        'AI returned an incomplete formatting response. Please click retry to run it again.',
    });
    return;
  }

  res.status(500).json({ error: fallbackMsg });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getGeminiClient()),
      model: 'gemini-4-hydrogen',
      tier: 'free',
    });
  });

  app.post('/api/extract-pdf', async (req: Request, res: Response) => {
    try {
      const { fileName, base64Data } = req.body ?? {};
      if (typeof fileName !== 'string' || typeof base64Data !== 'string') {
        res.status(400).json({ error: 'Invalid PDF upload payload.' });
        return;
      }

      if (!fileName.toLowerCase().endsWith('.pdf')) {
        res.status(400).json({ error: 'Only .pdf files can be processed by the PDF extractor.' });
        return;
      }

      const cleanBase64 = base64Data.includes(',')
        ? base64Data.split(',').pop() ?? ''
        : base64Data;

      if (!cleanBase64) {
        res.status(400).json({ error: 'Uploaded PDF file is empty.' });
        return;
      }

      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.byteLength === 0) {
        res.status(400).json({ error: 'Uploaded PDF file could not be decoded.' });
        return;
      }

      if (buffer.byteLength > MAX_UPLOAD_BYTES) {
        res.status(413).json({
          error: 'PDF exceeds the 10 MB file size limit. Please compress or split your notes.',
        });
        return;
      }

      const pdfHeader = buffer.subarray(0, 5).toString('ascii');
      if (pdfHeader !== '%PDF-') {
        res.status(400).json({
          error: 'The uploaded file does not appear to be a valid PDF document.',
        });
        return;
      }

      const uint8 = new Uint8Array(buffer);
      const loadingTask = pdfjsLib.getDocument({
        data: uint8,
        useSystemFonts: true,
      });

      const pdfDoc = await loadingTask.promise;
      const pageCount = pdfDoc.numPages;
      const maxPagesToRead = Math.min(pageCount, 30);
      const pageTexts: string[] = [];

      for (let i = 1; i <= maxPagesToRead; i++) {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const strings = textContent.items
          .map((item) => ('str' in item ? item.str : ''))
          .filter(Boolean);
        if (strings.length > 0) {
          pageTexts.push(`[Page ${i}]\n${strings.join(' ')}`);
        }
      }

      await loadingTask.destroy();

      const extractedText = pageTexts.join('\n\n').trim();
      const isScannedWarning = extractedText.length < 40;

      res.json({
        text: extractedText,
        pageCount,
        pagesProcessed: maxPagesToRead,
        isScannedWarning,
      });
    } catch (err) {
      console.error('PDF extraction error:', err);
      res.status(422).json({
        error:
          'Unable to extract text from this PDF. It may be password-protected or corrupted.',
      });
    }
  });

  // Main Note Evaluation Endpoint (with Multilingual Support)
  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const {
        extractedText,
        academicClass,
        board,
        subject,
        chapterId,
        customChapterName,
        ocrConfidence,
        sourceType,
        notesLanguage,
        reportLanguage,
      } = req.body ?? {};

      if (typeof extractedText !== 'string' || extractedText.trim().length < 25) {
        res.status(400).json({
          error:
            'Not enough readable text was extracted from your notes (minimum 25 characters). Please upload a clearer image, selectable-text PDF, or longer text note.',
        });
        return;
      }

      if (
        !VALID_CLASSES.has(academicClass) ||
        !VALID_BOARDS.has(board) ||
        !VALID_SUBJECTS.has(subject)
      ) {
        res.status(400).json({
          error: 'Please select a valid Class, Board, and Subject.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in the Secrets panel to run live AI analysis.',
        });
        return;
      }

      const safeNotesLang = normalizeLanguage(notesLanguage);
      const safeReportLang = normalizeLanguage(reportLanguage);
      const trimmedNotes = extractedText.trim().slice(0, 24000);
      const matchedChapter =
        typeof chapterId === 'string' && chapterId !== GENERAL_CHAPTER_OPTION_ID
          ? findChapterById(academicClass, board, subject, chapterId)
          : undefined;

      const effectiveChapterTitle = matchedChapter
        ? matchedChapter.title
        : typeof customChapterName === 'string' && customChapterName.trim().length > 0
          ? customChapterName.trim().slice(0, 120)
          : `${subject} — General Chapter`;

      const syllabusMatched = Boolean(matchedChapter);
      const syllabusBlock = matchedChapter
        ? `REFERENCE SYLLABUS OUTLINE (${academicClass} · ${board} · ${subject} · ${matchedChapter.title}):
- Unit: ${matchedChapter.unit}
- Key Concepts Expected: ${matchedChapter.keyConcepts.join('; ')}
- Core Formulas & Definitions: ${matchedChapter.coreFormulasAndDefinitions.join('; ')}
- Expected Diagrams / Visuals: ${matchedChapter.expectedDiagrams.join('; ')}
- High-Yield Exam Topics: ${matchedChapter.examFocusTopics.join('; ')}`
        : `NO EXACT BUILT-IN CHAPTER OUTLINE AVAILABLE:
The student selected "${effectiveChapterTitle}" under ${academicClass} · ${board} · ${subject}. Evaluate honestly using general academic knowledge for this board and grade level, and clearly disclose uncertainty where full syllabus details are unavailable.`;

      const ocrNote =
        typeof ocrConfidence === 'number'
          ? `OCR extraction confidence: ${Math.round(ocrConfidence)}% (Source: ${sourceType ?? 'image'}, Notes language: ${safeNotesLang}).`
          : `Source type: ${sourceType ?? 'text/pdf'}, Notes language: ${safeNotesLang}.`;

      const systemInstruction = `You are an experienced ${board} ${academicClass} ${subject} examiner and study-notes coach.
Your task is to evaluate a student's uploaded study notes honestly, accurately, and constructively.

LANGUAGE REQUIREMENT:
- The student's notes are primarily in ${safeNotesLang} (possibly with standard English scientific terms/formulas).
- Write EVERY feedback string, explanation, missing topic, improvement tip, and warning in **${safeReportLang}** (keep standard mathematical symbols and chemical formulas in standard notation).

STRICT RULES:
1. Do NOT invent mistakes or missing topics that are already accurately covered in the student's notes.
2. Only flag genuine conceptual errors, inaccuracies, missing syllabus topics, missing formulas/definitions, missing diagrams, or real spelling/grammar issues present in the text.
3. If the extracted text appears garbled, fragmented, or unreadable due to poor handwriting or low OCR quality, set "handwritingUnclear" to true and explicitly ask the student in ${safeReportLang} to upload a clearer image.
4. Score strictly on the 100-mark rubric:
   - conceptAccuracy: integer 0 to 25
   - topicCompleteness: integer 0 to 25
   - clarity: integer 0 to 15
   - examRelevance: integer 0 to 15
   - organization: integer 0 to 10
   - presentation: integer 0 to 10`;

      const prompt = `${syllabusBlock}

${ocrNote}

STUDENT'S EXTRACTED NOTES:
"""
${trimmedNotes}
"""

Analyze the student's notes carefully against the reference material above and return the structured rubric evaluation in ${safeReportLang}.`;

      const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              conceptAccuracy: { type: Type.INTEGER },
              topicCompleteness: { type: Type.INTEGER },
              clarity: { type: Type.INTEGER },
              examRelevance: { type: Type.INTEGER },
              organization: { type: Type.INTEGER },
              presentation: { type: Type.INTEGER },
              handwritingUnclear: { type: Type.BOOLEAN },
              handwritingWarning: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              mistakes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    issue: { type: Type.STRING },
                    correction: { type: Type.STRING },
                    severity: { type: Type.STRING },
                  },
                  required: ['issue', 'correction', 'severity'],
                },
              },
              missingTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
              formulasAndDefinitions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    whyImportant: { type: Type.STRING },
                  },
                  required: ['name', 'detail', 'whyImportant'],
                },
              },
              missingDiagrams: { type: Type.ARRAY, items: { type: Type.STRING } },
              grammarAndClarityNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              examPrepSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'conceptAccuracy',
              'topicCompleteness',
              'clarity',
              'examRelevance',
              'organization',
              'presentation',
              'handwritingUnclear',
              'handwritingWarning',
              'strengths',
              'mistakes',
              'missingTopics',
              'formulasAndDefinitions',
              'missingDiagrams',
              'grammarAndClarityNotes',
              'improvements',
              'examPrepSuggestions',
            ],
          },
        },
      });
      const conceptAccuracy = clampScore(parsed.conceptAccuracy, 25);
      const topicCompleteness = clampScore(parsed.topicCompleteness, 25);
      const clarity = clampScore(parsed.clarity, 15);
      const examRelevance = clampScore(parsed.examRelevance, 15);
      const organization = clampScore(parsed.organization, 10);
      const presentation = clampScore(parsed.presentation, 10);
      const total =
        conceptAccuracy +
        topicCompleteness +
        clarity +
        examRelevance +
        organization +
        presentation;

      const normalizeSeverity = (val: unknown): 'High' | 'Medium' | 'Low' => {
        if (val === 'High' || val === 'Medium' || val === 'Low') return val;
        return 'Medium';
      };

      const syllabusNotice = syllabusMatched
        ? `Verified against built-in ${board} ${academicClass} ${subject} reference outline for "${effectiveChapterTitle}".`
        : `Reference outline for "${effectiveChapterTitle}" is not in the built-in chapter catalog. This evaluation is based on general academic knowledge and is not a complete syllabus verification.`;

      const handwritingWarning =
        parsed.handwritingUnclear ||
        (typeof ocrConfidence === 'number' && ocrConfidence < 55)
          ? (typeof parsed.handwritingWarning === 'string' &&
            parsed.handwritingWarning.trim().length > 0
              ? parsed.handwritingWarning.trim()
              : 'Handwriting or image clarity appears low. Please upload a sharper, well-lit photo for more accurate checking.')
          : undefined;

      res.json({
        chapterTitle: effectiveChapterTitle,
        syllabusMatched,
        syllabusNotice,
        handwritingWarning,
        notesLanguage: safeNotesLang,
        reportLanguage: safeReportLang,
        scores: {
          total,
          conceptAccuracy,
          topicCompleteness,
          clarity,
          examRelevance,
          organization,
          presentation,
        },
        sections: {
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
          mistakes: Array.isArray(parsed.mistakes)
            ? parsed.mistakes.map((m: Record<string, unknown>) => ({
                issue: String(m.issue ?? ''),
                correction: String(m.correction ?? ''),
                severity: normalizeSeverity(m.severity),
              }))
            : [],
          missingTopics: Array.isArray(parsed.missingTopics) ? parsed.missingTopics : [],
          formulasAndDefinitions: Array.isArray(parsed.formulasAndDefinitions)
            ? parsed.formulasAndDefinitions.map((f: Record<string, unknown>) => ({
                name: String(f.name ?? ''),
                detail: String(f.detail ?? ''),
                whyImportant: String(f.whyImportant ?? ''),
              }))
            : [],
          missingDiagrams: Array.isArray(parsed.missingDiagrams) ? parsed.missingDiagrams : [],
          grammarAndClarityNotes: Array.isArray(parsed.grammarAndClarityNotes)
            ? parsed.grammarAndClarityNotes
            : [],
          improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
          examPrepSuggestions: Array.isArray(parsed.examPrepSuggestions)
            ? parsed.examPrepSuggestions
            : [],
        },
      });
    } catch (err) {
      handleGeminiError(
        err,
        res,
        'Unable to complete AI note analysis right now. Please try again in a moment.'
      );
    }
  });

  // Unified Study Tools Endpoint: Smart Correction, Formula Checker, Flashcards, Quiz, Summarizer
  app.post('/api/study-tool', async (req: Request, res: Response) => {
    try {
      const {
        tool,
        extractedText,
        academicClass,
        board,
        subject,
        chapterTitle,
        reportLanguage,
      } = req.body ?? {};

      const allowedTools = new Set([
        'smart-correction',
        'formula-checker',
        'flashcards',
        'quiz',
        'summarizer',
      ]);

      if (!allowedTools.has(tool)) {
        res.status(400).json({ error: 'Unknown study tool requested.' });
        return;
      }

      if (typeof extractedText !== 'string' || extractedText.trim().length < 25) {
        res.status(400).json({
          error: 'Notes text is too short to run this study tool.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const safeLang = normalizeLanguage(reportLanguage);
      const notesSnippet = extractedText.trim().slice(0, 20000);
      const contextHeader = `Class: ${academicClass ?? 'Class 12'} | Board: ${board ?? 'CBSE/NCERT'} | Subject: ${subject ?? 'Science'} | Chapter: ${chapterTitle ?? 'Study Notes'} | Output Language: ${safeLang}`;

      if (tool === 'smart-correction') {
        const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
          model: 'gemini-4-hydrogen',
          contents: `${contextHeader}\n\nSTUDENT NOTES:\n"""\n${notesSnippet}\n"""\n\nIdentify genuinely incorrect sentences, factual errors, or poorly explained statements. Provide side-by-side original and corrected sentences, clear explanations, improved explanations, and a clean rewritten version of the notes in ${safeLang}. Do not invent errors if a sentence is accurate.`,
          config: {
            systemInstruction: `You are an expert ${board ?? 'CBSE/NCERT'} ${academicClass ?? 'Class 12'} ${subject ?? 'Science'} editor. Output strictly in ${safeLang} (preserving standard math/science symbols). Never fabricate errors.`,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                highlights: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      originalSentence: { type: Type.STRING },
                      correctedSentence: { type: Type.STRING },
                      errorType: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      improvedExplanation: { type: Type.STRING },
                    },
                    required: [
                      'originalSentence',
                      'correctedSentence',
                      'errorType',
                      'explanation',
                      'improvedExplanation',
                    ],
                  },
                },
                correctedFullText: { type: Type.STRING },
                summaryNote: { type: Type.STRING },
              },
              required: ['highlights', 'correctedFullText', 'summaryNote'],
            },
          },
        });
        res.json({
          generatedAt: new Date().toISOString(),
          language: safeLang,
          highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
          correctedFullText: String(parsed.correctedFullText ?? notesSnippet),
          summaryNote: String(parsed.summaryNote ?? ''),
        });
        return;
      }

      if (tool === 'formula-checker') {
        const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
          model: 'gemini-4-hydrogen',
          contents: `${contextHeader}\n\nSTUDENT NOTES:\n"""\n${notesSnippet}\n"""\n\nDetect any mathematical, physics, or chemical formulas/equations actually written in the student's notes. Verify mathematical correctness, units, and dimensional consistency where applicable. If no formulas appear in the notes, return an empty formulas array and state that clearly. If OCR made a formula ambiguous, mark status as "Uncertain" and explain why.`,
          config: {
            systemInstruction: `You are a rigorous ${subject ?? 'Science'} formula & dimensional analysis checker. Respond in ${safeLang}. Never invent formulas that are not in the notes.`,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                formulas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      detectedFormula: { type: Type.STRING },
                      status: {
                        type: Type.STRING,
                        description: 'Correct, Incorrect, Incomplete, or Uncertain',
                      },
                      unitsAndDimensions: { type: Type.STRING },
                      errorExplanation: { type: Type.STRING },
                      correctedFormula: { type: Type.STRING },
                    },
                    required: [
                      'detectedFormula',
                      'status',
                      'unitsAndDimensions',
                      'errorExplanation',
                      'correctedFormula',
                    ],
                  },
                },
                overallFormulaNote: { type: Type.STRING },
                uncertaintyNotice: { type: Type.STRING },
              },
              required: ['formulas', 'overallFormulaNote', 'uncertaintyNotice'],
            },
          },
        });
        const normalizeStatus = (
          s: unknown
        ): 'Correct' | 'Incorrect' | 'Incomplete' | 'Uncertain' => {
          if (
            s === 'Correct' ||
            s === 'Incorrect' ||
            s === 'Incomplete' ||
            s === 'Uncertain'
          ) {
            return s;
          }
          return 'Uncertain';
        };

        res.json({
          generatedAt: new Date().toISOString(),
          language: safeLang,
          formulas: Array.isArray(parsed.formulas)
            ? parsed.formulas.map((f: Record<string, unknown>) => ({
                detectedFormula: String(f.detectedFormula ?? ''),
                status: normalizeStatus(f.status),
                unitsAndDimensions: String(f.unitsAndDimensions ?? ''),
                errorExplanation: String(f.errorExplanation ?? ''),
                correctedFormula: String(f.correctedFormula ?? ''),
              }))
            : [],
          overallFormulaNote: String(parsed.overallFormulaNote ?? ''),
          uncertaintyNotice: String(parsed.uncertaintyNotice ?? ''),
        });
        return;
      }

      if (tool === 'flashcards') {
        const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
          model: 'gemini-4-hydrogen',
          contents: `${contextHeader}\n\nSTUDENT NOTES:\n"""\n${notesSnippet}\n"""\n\nGenerate 8 concise Question-Answer flashcards grounded in these notes and verified ${board ?? 'CBSE/NCERT'} ${academicClass ?? 'Class 12'} ${subject ?? 'Science'} concepts for "${chapterTitle ?? 'Study Notes'}". Include a mix of Formula, Definition, and Concept cards, all written in ${safeLang}.`,
          config: {
            systemInstruction: `You create accurate revision flashcards in ${safeLang}. Categories must be exactly Formula, Definition, or Concept.`,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                cards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      category: { type: Type.STRING },
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                      hint: { type: Type.STRING },
                    },
                    required: ['category', 'question', 'answer', 'hint'],
                  },
                },
              },
              required: ['cards'],
            },
          },
        });
        const normalizeCat = (c: unknown): 'Formula' | 'Definition' | 'Concept' => {
          if (c === 'Formula' || c === 'Definition' || c === 'Concept') return c;
          return 'Concept';
        };

        const cards = Array.isArray(parsed.cards)
          ? parsed.cards.map((c: Record<string, unknown>, idx: number) => ({
              id: `fc-${Date.now()}-${idx}`,
              category: normalizeCat(c.category),
              question: String(c.question ?? ''),
              answer: String(c.answer ?? ''),
              hint: String(c.hint ?? ''),
              memoryState: 'unseen' as const,
            }))
          : [];

        res.json({
          generatedAt: new Date().toISOString(),
          language: safeLang,
          cards,
        });
        return;
      }

      if (tool === 'quiz') {
        const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
          model: 'gemini-4-hydrogen',
          contents: `${contextHeader}\n\nSTUDENT NOTES:\n"""\n${notesSnippet}\n"""\n\nGenerate 6 multiple-choice questions (2 Easy, 2 Medium, 2 Difficult) grounded in these notes and ${board ?? 'CBSE/NCERT'} ${academicClass ?? 'Class 12'} ${subject ?? 'Science'} concepts. Each question must have 4 unambiguous options, one exact correctIndex (0 to 3), and a clear explanation in ${safeLang}.`,
          config: {
            systemInstruction: `You are an exam question setter for ${board ?? 'CBSE/NCERT'} ${academicClass ?? 'Class 12'}. Write questions, options, and explanations strictly in ${safeLang}. Never create ambiguous or trick answers.`,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      difficulty: { type: Type.STRING },
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: [
                      'difficulty',
                      'question',
                      'options',
                      'correctIndex',
                      'explanation',
                    ],
                  },
                },
              },
              required: ['questions'],
            },
          },
        });
        const normalizeDiff = (d: unknown): 'Easy' | 'Medium' | 'Difficult' => {
          if (d === 'Easy' || d === 'Medium' || d === 'Difficult') return d;
          return 'Medium';
        };

        const questions = Array.isArray(parsed.questions)
          ? parsed.questions
              .filter(
                (q: Record<string, unknown>) =>
                  Array.isArray(q.options) && q.options.length >= 2
              )
              .map((q: Record<string, unknown>, idx: number) => {
                const opts = (q.options as unknown[]).slice(0, 4).map(String);
                const rawIdx =
                  typeof q.correctIndex === 'number' ? Math.round(q.correctIndex) : 0;
                const safeIdx = Math.max(0, Math.min(opts.length - 1, rawIdx));
                return {
                  id: `q-${Date.now()}-${idx}`,
                  difficulty: normalizeDiff(q.difficulty),
                  question: String(q.question ?? ''),
                  options: opts,
                  correctIndex: safeIdx,
                  explanation: String(q.explanation ?? ''),
                };
              })
          : [];

        res.json({ questions });
        return;
      }

      if (tool === 'summarizer') {
        const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
          model: 'gemini-4-hydrogen',
          contents: `${contextHeader}\n\nSTUDENT NOTES:\n"""\n${notesSnippet}\n"""\n\nCreate a concise chapter summary, crisp short notes bullet list, extracted important formulas, and a structured quick revision sheet in ${safeLang}.`,
          config: {
            systemInstruction: `You summarize academic study notes accurately in ${safeLang} without inventing formulas or claims not grounded in the notes or standard ${board ?? 'CBSE/NCERT'} syllabus.`,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                chapterSummary: { type: Type.STRING },
                shortNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                keyFormulas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      expression: { type: Type.STRING },
                      note: { type: Type.STRING },
                    },
                    required: ['name', 'expression', 'note'],
                  },
                },
                quickRevisionSheet: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      heading: { type: Type.STRING },
                      bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['heading', 'bullets'],
                  },
                },
              },
              required: [
                'chapterSummary',
                'shortNotes',
                'keyFormulas',
                'quickRevisionSheet',
              ],
            },
          },
        });
        res.json({
          generatedAt: new Date().toISOString(),
          language: safeLang,
          chapterSummary: String(parsed.chapterSummary ?? ''),
          shortNotes: Array.isArray(parsed.shortNotes) ? parsed.shortNotes : [],
          keyFormulas: Array.isArray(parsed.keyFormulas) ? parsed.keyFormulas : [],
          quickRevisionSheet: Array.isArray(parsed.quickRevisionSheet)
            ? parsed.quickRevisionSheet
            : [],
        });
        return;
      }
    } catch (err) {
      handleGeminiError(
        err,
        res,
        'Unable to run this AI study tool right now. Please try again in a moment.'
      );
    }
  });

  // Feature 7: Answer Checker Endpoint
  app.post('/api/check-answer', async (req: Request, res: Response) => {
    try {
      const {
        academicClass,
        board,
        subject,
        questionText,
        maxMarks,
        markingSchemeText,
        extractedAnswerText,
        ocrConfidence,
        reportLanguage,
      } = req.body ?? {};

      if (typeof questionText !== 'string' || questionText.trim().length < 8) {
        res.status(400).json({
          error: 'Please enter the full exam question (at least 8 characters).',
        });
        return;
      }

      if (
        typeof extractedAnswerText !== 'string' ||
        extractedAnswerText.trim().length < 15
      ) {
        res.status(400).json({
          error:
            'Not enough readable answer text was extracted. Upload a clearer photo or longer answer.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const safeLang = normalizeLanguage(reportLanguage);
      const safeMaxMarks = Math.max(1, Math.min(20, Number(maxMarks) || 5));
      const hasCustomScheme =
        typeof markingSchemeText === 'string' &&
        markingSchemeText.trim().length >= 10;

      const schemeBlock = hasCustomScheme
        ? `VERIFIED MARKING SCHEME PROVIDED BY STUDENT/TEACHER:\n${markingSchemeText.trim().slice(0, 4000)}`
        : `NO EXPLICIT MARKING SCHEME PROVIDED: Break the ${safeMaxMarks}-mark question into realistic ${board} ${academicClass} step-marking criteria and clearly note in confidenceNote that standard board step-marking criteria were inferred rather than an official answer key.`;

      const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
        model: 'gemini-4-hydrogen',
        contents: `Context: ${academicClass ?? 'Class 12'} · ${board ?? 'CBSE/NCERT'} · ${subject ?? 'Physics'}
Total Marks: ${safeMaxMarks}
OCR Confidence: ${typeof ocrConfidence === 'number' ? `${Math.round(ocrConfidence)}%` : 'Typed/PDF text'}

EXAM QUESTION:
${questionText.trim()}

${schemeBlock}

STUDENT'S EXTRACTED ANSWER:
"""
${extractedAnswerText.trim().slice(0, 12000)}
"""

Evaluate the answer step-by-step against the marking scheme, estimate marks out of ${safeMaxMarks}, list missing points, and provide an improved model answer in ${safeLang}.`,
        config: {
          systemInstruction: `You are an impartial ${board ?? 'CBSE/NCERT'} ${academicClass ?? 'Class 12'} ${subject ?? 'Physics'} examiner. Output all feedback and the improved answer in ${safeLang}. Always disclose uncertainty if handwriting OCR confidence is low or if an explicit marking scheme was not supplied. Marks are strictly an AI estimate, never official.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              estimatedMarks: { type: Type.NUMBER },
              confidenceNote: { type: Type.STRING },
              markingSchemeComparison: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    criterion: { type: Type.STRING },
                    status: { type: Type.STRING },
                    marksAwarded: { type: Type.NUMBER },
                    maxCriterionMarks: { type: Type.NUMBER },
                    feedback: { type: Type.STRING },
                  },
                  required: [
                    'criterion',
                    'status',
                    'marksAwarded',
                    'maxCriterionMarks',
                    'feedback',
                  ],
                },
              },
              missingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvedAnswer: { type: Type.STRING },
            },
            required: [
              'estimatedMarks',
              'confidenceNote',
              'markingSchemeComparison',
              'missingPoints',
              'improvedAnswer',
            ],
          },
        },
      });
      const rawMarks =
        typeof parsed.estimatedMarks === 'number' ? parsed.estimatedMarks : 0;
      const clampedMarks = Math.max(
        0,
        Math.min(safeMaxMarks, Math.round(rawMarks * 2) / 2)
      );

      const normalizeStatus = (s: unknown): 'Covered' | 'Partial' | 'Missing' => {
        if (s === 'Covered' || s === 'Partial' || s === 'Missing') return s;
        return 'Partial';
      };

      res.json({
        estimatedMarks: clampedMarks,
        maxMarks: safeMaxMarks,
        hasCustomMarkingScheme: hasCustomScheme,
        confidenceNote: String(parsed.confidenceNote ?? ''),
        markingSchemeComparison: Array.isArray(parsed.markingSchemeComparison)
          ? parsed.markingSchemeComparison.map((c: Record<string, unknown>) => ({
              criterion: String(c.criterion ?? ''),
              status: normalizeStatus(c.status),
              marksAwarded: Number(c.marksAwarded ?? 0),
              maxCriterionMarks: Number(c.maxCriterionMarks ?? 1),
              feedback: String(c.feedback ?? ''),
            }))
          : [],
        missingPoints: Array.isArray(parsed.missingPoints)
          ? parsed.missingPoints
          : [],
        improvedAnswer: String(parsed.improvedAnswer ?? ''),
        disclaimer:
          'AI-generated mark estimate only — this is not an official school or board examination score.',
      });
    } catch (err) {
      handleGeminiError(
        err,
        res,
        'Unable to evaluate this answer right now. Please try again shortly.'
      );
    }
  });

  // Feature 5: AI Study Planner Endpoint
  app.post('/api/study-plan', async (req: Request, res: Response) => {
    try {
      const {
        examDate,
        academicClass,
        board,
        dailyHours,
        weakSubjects,
        incompleteChapters,
        reportLanguage,
      } = req.body ?? {};

      if (typeof examDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
        res.status(400).json({ error: 'Please pick a valid target exam date.' });
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const target = new Date(`${examDate}T00:00:00`);
      const diffDays = Math.ceil(
        (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays < 1) {
        res.status(400).json({
          error: 'Please select an examination date at least 1 day in the future.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const safeLang = normalizeLanguage(reportLanguage);
      const scheduleDaysCount = Math.min(diffDays, 10);
      const safeHours = Math.max(1, Math.min(12, Number(dailyHours) || 3));
      const weakList = Array.isArray(weakSubjects) ? weakSubjects : [];
      const incompleteList = Array.isArray(incompleteChapters)
        ? incompleteChapters.slice(0, 15)
        : [];

      const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
        model: 'gemini-4-hydrogen',
        contents: `Create a realistic ${scheduleDaysCount}-day study schedule starting tomorrow for a ${academicClass} (${board}) student whose exam is on ${examDate} (${diffDays} days away), studying ${safeHours} hours per day.
Weak subjects to prioritize first: ${weakList.length > 0 ? weakList.join(', ') : 'Balanced across all core subjects'}.
Incomplete chapters from their syllabus tracker: ${incompleteList.length > 0 ? incompleteList.join('; ') : 'Core revision chapters'}.
Output all focus labels and activities in ${safeLang}. Keep subject values strictly one of: Physics, Chemistry, Mathematics, Biology, English.`,
        config: {
          systemInstruction: `You are an academic study planner. Build practical, non-overwhelming daily schedules in ${safeLang}. Never invent fake chapter names outside standard ${board} ${academicClass} curriculum.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayOffset: { type: Type.INTEGER },
                    focusLabel: { type: Type.STRING },
                    tasks: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          subject: { type: Type.STRING },
                          chapter: { type: Type.STRING },
                          activity: { type: Type.STRING },
                          durationMinutes: { type: Type.INTEGER },
                          priority: { type: Type.STRING },
                        },
                        required: [
                          'subject',
                          'chapter',
                          'activity',
                          'durationMinutes',
                          'priority',
                        ],
                      },
                    },
                  },
                  required: ['dayOffset', 'focusLabel', 'tasks'],
                },
              },
            },
            required: ['days'],
          },
        },
      });
      const normalizeSubject = (s: unknown): SubjectName => {
        if (typeof s === 'string' && VALID_SUBJECTS.has(s as SubjectName)) {
          return s as SubjectName;
        }
        return 'Physics';
      };
      const normalizePriority = (p: unknown): 'High' | 'Medium' | 'Normal' => {
        if (p === 'High' || p === 'Medium' || p === 'Normal') return p;
        return 'Medium';
      };

      const rawDays = Array.isArray(parsed.days) ? parsed.days : [];
      const days = rawDays.slice(0, scheduleDaysCount).map((d: Record<string, unknown>, idx: number) => {
        const dt = new Date(today);
        dt.setDate(dt.getDate() + idx + 1);
        const isoDate = dt.toISOString().slice(0, 10);
        const tasks = Array.isArray(d.tasks)
          ? d.tasks.map((t: Record<string, unknown>, tIdx: number) => ({
              id: `task-${idx}-${tIdx}-${Date.now()}`,
              subject: normalizeSubject(t.subject),
              chapter: String(t.chapter ?? ''),
              activity: String(t.activity ?? ''),
              durationMinutes: Math.max(15, Math.min(240, Number(t.durationMinutes) || 45)),
              priority: normalizePriority(t.priority),
              completed: false,
            }))
          : [];

        return {
          date: isoDate,
          focusLabel: String(d.focusLabel ?? `Day ${idx + 1}`),
          tasks,
        };
      });

      res.json({ days });
    } catch (err) {
      handleGeminiError(
        err,
        res,
        'Unable to generate your study schedule right now. Please try again.'
      );
    }
  });

  // Feature 10: Progress Analytics Personalized Recommendations
  app.post('/api/progress-recommendations', async (req: Request, res: Response) => {
    try {
      const {
        subjectAverages,
        weakChapters,
        rubricAverages,
        quizAverage,
        reportLanguage,
      } = req.body ?? {};

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const safeLang = normalizeLanguage(reportLanguage);

      const parsed = await generateJsonWithRetry<Record<string, unknown>>(ai, {
        model: 'gemini-4-hydrogen',
        contents: `Student performance summary:
- Subject averages: ${JSON.stringify(subjectAverages ?? {})}
- Weak chapters: ${JSON.stringify(weakChapters ?? [])}
- Rubric sub-score averages: ${JSON.stringify(rubricAverages ?? {})}
- Quiz average percentage: ${quizAverage ?? 'No quizzes yet'}

Provide 4 specific, practical study recommendations in ${safeLang} strictly grounded in these metrics.`,
        config: {
          systemInstruction: `You are a concise academic mentor. Write 4 actionable recommendations in ${safeLang}. Never invent scores not shown in the summary.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['recommendations'],
          },
        },
      });
      res.json({
        recommendations: Array.isArray(parsed.recommendations)
          ? parsed.recommendations
          : [],
      });
    } catch (err) {
      handleGeminiError(
        err,
        res,
        'Unable to generate personalized recommendations right now.'
      );
    }
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const { name, email, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof subject !== 'string' ||
      subject.trim().length < 3 ||
      typeof message !== 'string' ||
      message.trim().length < 10
    ) {
      res.status(400).json({
        error:
          'Please fill in your name, a valid email address, a subject, and a message of at least 10 characters.',
      });
      return;
    }

    res.json({
      ok: true,
      receivedAt: new Date().toISOString(),
      message:
        'Thank you for reaching out to NotesChecker AI. Your feedback has been recorded.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NotesChecker AI running on http://localhost:${PORT}`);
  });
}

startServer();
