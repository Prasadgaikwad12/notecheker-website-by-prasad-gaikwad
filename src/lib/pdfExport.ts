import { jsPDF } from 'jspdf';
import type {
  AnalysisRecord,
  NotesSummaryResult,
  SmartCorrectionResult,
} from '../types/notes';
import { formatDateTime } from './utils';

function containsNonLatinScript(text: string): boolean {
  return /[^\u0000-\u024F\u2000-\u206F\s]/.test(text);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function printUnicodeDocument(title: string, bodyHtml: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "Noto Sans Devanagari", system-ui, -apple-system, sans-serif; color: #0f172a; line-height: 1.55; margin: 32px; font-size: 13px; }
    h1 { font-size: 20px; color: #4338ca; margin: 0 0 4px; }
    h2 { font-size: 14px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 18px 0 8px; }
    .meta { font-size: 11px; color: #475569; margin-bottom: 16px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 14px; }
    ul { margin: 6px 0 10px 18px; padding: 0; }
    li { margin-bottom: 5px; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 12px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 6px 4px; text-align: left; }
    .right { text-align: right; font-weight: 600; }
    pre { white-space: pre-wrap; font-family: inherit; background: #f8fafc; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px; }
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  }, 250);
}

export function downloadAnalysisReportPdf(record: AnalysisRecord): void {
  const combined = `${record.chapterTitle} ${record.syllabusNotice} ${record.sections.strengths.join(' ')} ${record.sections.improvements.join(' ')}`;

  // Built-in jsPDF Helvetica cannot render Devanagari glyphs; use clean Unicode print-to-PDF sheet for Hindi/Marathi
  if (containsNonLatinScript(combined)) {
    const html = `
      <h1>NotesChecker AI — Study Notes Report</h1>
      <div class="meta">Developed by Prasad Gaikwad · ${escapeHtml(formatDateTime(record.createdAt))}</div>
      <div class="box">
        <strong>${escapeHtml(record.academicClass)} · ${escapeHtml(record.board)} · ${escapeHtml(record.subject)}</strong><br/>
        Chapter: ${escapeHtml(record.chapterTitle)}<br/>
        File: ${escapeHtml(record.fileName)} · Overall Score: <strong>${record.scores.total}/100</strong>
      </div>
      <h2>Score Breakdown</h2>
      <table>
        <tr><td>Concept Accuracy</td><td class="right">${record.scores.conceptAccuracy} / 25</td></tr>
        <tr><td>Topic Completeness</td><td class="right">${record.scores.topicCompleteness} / 25</td></tr>
        <tr><td>Clarity</td><td class="right">${record.scores.clarity} / 15</td></tr>
        <tr><td>Exam Relevance</td><td class="right">${record.scores.examRelevance} / 15</td></tr>
        <tr><td>Organization</td><td class="right">${record.scores.organization} / 10</td></tr>
        <tr><td>Presentation</td><td class="right">${record.scores.presentation} / 10</td></tr>
      </table>
      <p class="meta">${escapeHtml(record.syllabusNotice)}</p>
      <h2>A. Strengths</h2>
      <ul>${record.sections.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
      <h2>B. Mistakes Found</h2>
      <ul>${record.sections.mistakes.map((m) => `<li><strong>[${escapeHtml(m.severity)}]</strong> ${escapeHtml(m.issue)} — ${escapeHtml(m.correction)}</li>`).join('') || '<li>None detected</li>'}</ul>
      <h2>C. Missing Topics &amp; Diagrams</h2>
      <ul>${[...record.sections.missingTopics, ...record.sections.missingDiagrams].map((t) => `<li>${escapeHtml(t)}</li>`).join('') || '<li>None</li>'}</ul>
      <h2>D. Formulas &amp; Definitions</h2>
      <ul>${record.sections.formulasAndDefinitions.map((f) => `<li><strong>${escapeHtml(f.name)}:</strong> ${escapeHtml(f.detail)} (${escapeHtml(f.whyImportant)})</li>`).join('') || '<li>None</li>'}</ul>
      <h2>E. Improvements</h2>
      <ul>${[...record.sections.improvements, ...record.sections.grammarAndClarityNotes].map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
      <h2>F. Exam Preparation Suggestions</h2>
      <ul>${record.sections.examPrepSuggestions.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>
    `;
    printUnicodeDocument(`NotesChecker-${record.subject}`, html);
    return;
  }

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 52) {
      doc.addPage();
      y = 48;
    }
  };

  const addSectionHeading = (title: string) => {
    ensureSpace(34);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addBullets = (items: string[], emptyFallback: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);

    if (items.length === 0) {
      ensureSpace(18);
      doc.text(emptyFallback, margin, y);
      y += 16;
      return;
    }

    for (const item of items) {
      const wrapped = doc.splitTextToSize(`• ${item}`, contentWidth);
      ensureSpace(wrapped.length * 14 + 4);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 14 + 4;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(79, 70, 229);
  doc.text('NotesChecker AI — Study Notes Report', margin, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Free Educational Report · Developed by Prasad Gaikwad · Generated ${formatDateTime(record.createdAt)}`,
    margin,
    y
  );
  y += 16;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 64, 6, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`${record.academicClass} · ${record.board} · ${record.subject}`, margin + 12, y + 20);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Chapter: ${record.chapterTitle}`, margin + 12, y + 36);
  doc.text(`File: ${record.fileName}`, margin + 12, y + 51);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(79, 70, 229);
  doc.text(`${record.scores.total}/100`, pageWidth - margin - 12, y + 40, {
    align: 'right',
  });
  y += 82;

  addSectionHeading('Rubric Score Breakdown (100 Marks)');
  const rubricRows: Array<[string, string]> = [
    ['Concept Accuracy', `${record.scores.conceptAccuracy} / 25`],
    ['Topic Completeness', `${record.scores.topicCompleteness} / 25`],
    ['Clarity of Explanation', `${record.scores.clarity} / 15`],
    ['Exam Relevance', `${record.scores.examRelevance} / 15`],
    ['Organization & Structure', `${record.scores.organization} / 10`],
    ['Language & Presentation', `${record.scores.presentation} / 10`],
  ];

  doc.setFontSize(10);
  for (const [label, val] of rubricRows) {
    ensureSpace(18);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(label, margin, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(val, pageWidth - margin, y, { align: 'right' });
    y += 16;
  }

  ensureSpace(32);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  const noticeLines = doc.splitTextToSize(record.syllabusNotice, contentWidth);
  doc.text(noticeLines, margin, y + 4);
  y += noticeLines.length * 12 + 8;

  addSectionHeading('A. What Is Good in Your Notes');
  addBullets(record.sections.strengths, 'No specific strengths were highlighted.');

  addSectionHeading('B. Mistakes Found by AI');
  if (record.sections.mistakes.length === 0) {
    addBullets([], 'No major conceptual mistakes were detected in the extracted text.');
  } else {
    const formattedMistakes = record.sections.mistakes.map(
      (m) => `[${m.severity}] ${m.issue} — Correction: ${m.correction}`
    );
    addBullets(formattedMistakes, '');
  }

  addSectionHeading('C. Missing Topics & Diagrams');
  addBullets(
    [
      ...record.sections.missingTopics,
      ...record.sections.missingDiagrams.map((d) => `Suggested diagram: ${d}`),
    ],
    'No major syllabus topics or diagrams appear missing.'
  );

  addSectionHeading('D. Formulas and Definitions to Add');
  if (record.sections.formulasAndDefinitions.length === 0) {
    addBullets([], 'Core formulas and definitions appear adequately covered.');
  } else {
    const formattedFormulas = record.sections.formulasAndDefinitions.map(
      (f) => `${f.name}: ${f.detail} (${f.whyImportant})`
    );
    addBullets(formattedFormulas, '');
  }

  addSectionHeading('E. How You Can Improve Your Notes');
  addBullets(
    [
      ...record.sections.improvements,
      ...record.sections.grammarAndClarityNotes.map((g) => `Language / clarity: ${g}`),
    ],
    'Your notes are cleanly structured.'
  );

  addSectionHeading('F. Important Exam Preparation Suggestions');
  addBullets(
    record.sections.examPrepSuggestions,
    'Revise solved numericals and previous board questions from this chapter.'
  );

  const safeSubject = record.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`NotesChecker-${safeSubject}-${record.scores.total}.pdf`);
}

export function downloadSummaryPdf(
  record: AnalysisRecord,
  summary: NotesSummaryResult
): void {
  const combined = `${summary.chapterSummary} ${summary.shortNotes.join(' ')}`;
  if (containsNonLatinScript(combined)) {
    const html = `
      <h1>NotesChecker AI — Quick Revision Summary</h1>
      <div class="meta">${escapeHtml(record.academicClass)} · ${escapeHtml(record.board)} · ${escapeHtml(record.subject)} · ${escapeHtml(record.chapterTitle)} · Developed by Prasad Gaikwad</div>
      <h2>Chapter Summary</h2>
      <p>${escapeHtml(summary.chapterSummary)}</p>
      <h2>Short Notes</h2>
      <ul>${summary.shortNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
      <h2>Key Formulas</h2>
      <ul>${summary.keyFormulas.map((f) => `<li><strong>${escapeHtml(f.name)}:</strong> ${escapeHtml(f.expression)} — ${escapeHtml(f.note)}</li>`).join('') || '<li>None listed</li>'}</ul>
      <h2>Quick Revision Sheet</h2>
      ${summary.quickRevisionSheet
        .map(
          (sec) =>
            `<div class="box"><strong>${escapeHtml(sec.heading)}</strong><ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul></div>`
        )
        .join('')}
    `;
    printUnicodeDocument(`Summary-${record.chapterTitle}`, html);
    return;
  }

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 48;
    }
  };

  const addHeading = (text: string) => {
    ensureSpace(32);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text(text, margin, y);
    y += 6;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(79, 70, 229);
  doc.text('NotesChecker AI — Revision Summary Sheet', margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `${record.academicClass} · ${record.board} · ${record.subject} · ${record.chapterTitle} · Developed by Prasad Gaikwad`,
    margin,
    y
  );
  y += 18;

  addHeading('Chapter Summary');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const sumLines = doc.splitTextToSize(summary.chapterSummary, contentWidth);
  ensureSpace(sumLines.length * 14 + 8);
  doc.text(sumLines, margin, y);
  y += sumLines.length * 14 + 8;

  addHeading('Short Notes');
  for (const note of summary.shortNotes) {
    const lines = doc.splitTextToSize(`• ${note}`, contentWidth);
    ensureSpace(lines.length * 14 + 4);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 4;
  }

  addHeading('Important Formulas');
  if (summary.keyFormulas.length === 0) {
    doc.text('No mathematical formulas detected for this chapter excerpt.', margin, y);
    y += 16;
  } else {
    for (const f of summary.keyFormulas) {
      const lines = doc.splitTextToSize(
        `• ${f.name}: ${f.expression} (${f.note})`,
        contentWidth
      );
      ensureSpace(lines.length * 14 + 4);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 4;
    }
  }

  addHeading('Quick Revision Sheet');
  for (const sec of summary.quickRevisionSheet) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(sec.heading, margin, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    for (const b of sec.bullets) {
      const lines = doc.splitTextToSize(`  - ${b}`, contentWidth);
      ensureSpace(lines.length * 14 + 3);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 3;
    }
    y += 4;
  }

  const safeSlug = record.chapterTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`Summary-${safeSlug}.pdf`);
}

export function downloadCorrectedNotes(
  record: AnalysisRecord,
  correction: SmartCorrectionResult,
  format: 'txt' | 'pdf'
): void {
  const headerText = `NotesChecker AI — Corrected Notes\n${record.academicClass} · ${record.board} · ${record.subject} · ${record.chapterTitle}\nDeveloped by Prasad Gaikwad\n\n`;

  if (format === 'txt') {
    const correctionsLog = correction.highlights
      .map(
        (h, i) =>
          `${i + 1}. [${h.errorType}]\n   Original: ${h.originalSentence}\n   Corrected: ${h.correctedSentence}\n   Explanation: ${h.explanation}`
      )
      .join('\n\n');

    const fullContent = `${headerText}=== CORRECTED NOTES ===\n\n${correction.correctedFullText}\n\n=== ERROR EXPLANATIONS ===\n\n${correctionsLog}`;
    const blob = new Blob([fullContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Corrected-Notes-${record.subject.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  if (containsNonLatinScript(correction.correctedFullText)) {
    const html = `
      <h1>NotesChecker AI — Corrected Study Notes</h1>
      <div class="meta">${escapeHtml(record.academicClass)} · ${escapeHtml(record.board)} · ${escapeHtml(record.subject)} · ${escapeHtml(record.chapterTitle)} · Developed by Prasad Gaikwad</div>
      <h2>Corrected Notes</h2>
      <pre>${escapeHtml(correction.correctedFullText)}</pre>
      <h2>Corrections &amp; Explanations</h2>
      <ul>${correction.highlights.map((h) => `<li><strong>[${escapeHtml(h.errorType)}]</strong> Original: "${escapeHtml(h.originalSentence)}" → Corrected: "${escapeHtml(h.correctedSentence)}"<br/><em>${escapeHtml(h.explanation)}</em></li>`).join('')}</ul>
    `;
    printUnicodeDocument(`Corrected-Notes-${record.subject}`, html);
    return;
  }

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 48;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(79, 70, 229);
  doc.text('NotesChecker AI — Corrected Study Notes', margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `${record.academicClass} · ${record.board} · ${record.subject} · ${record.chapterTitle} · Developed by Prasad Gaikwad`,
    margin,
    y
  );
  y += 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Corrected Notes', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const bodyLines = doc.splitTextToSize(correction.correctedFullText, contentWidth);
  for (const line of bodyLines) {
    ensureSpace(15);
    doc.text(line, margin, y);
    y += 14;
  }

  if (correction.highlights.length > 0) {
    y += 12;
    ensureSpace(28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('Sentence-by-Sentence Error Explanations', margin, y);
    y += 16;

    doc.setFontSize(9.5);
    for (const h of correction.highlights) {
      const block = doc.splitTextToSize(
        `• [${h.errorType}] Original: "${h.originalSentence}" | Corrected: "${h.correctedSentence}" | Why: ${h.explanation}`,
        contentWidth
      );
      ensureSpace(block.length * 13 + 6);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(block, margin, y);
      y += block.length * 13 + 6;
    }
  }

  doc.save(`Corrected-Notes-${record.subject.toLowerCase()}.pdf`);
}
