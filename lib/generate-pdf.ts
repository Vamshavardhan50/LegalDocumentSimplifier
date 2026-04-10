import jsPDF from 'jspdf';
import { AnalysisResult, DocumentInput } from './types';

export function generatePdfReport(result: AnalysisResult, input?: DocumentInput | null): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let yPos = 20;

  const addNewPageIfNeeded = (requiredSpace: number = 30) => {
    if (yPos + requiredSpace > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      yPos = 20;
    }
  };

  const addTitle = (text: string, size: number = 16) => {
    addNewPageIfNeeded(20);
    doc.setFontSize(size);
    doc.setFont('helvetica', 'bold');
    doc.text(text, margin, yPos);
    yPos += size / 2 + 4;
  };

  const addText = (text: string, indent: number = 0) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(text, contentWidth - indent);
    lines.forEach((line: string) => {
      addNewPageIfNeeded(8);
      doc.text(line, margin + indent, yPos);
      yPos += 6;
    });
  };

  const addBullet = (text: string) => {
    addNewPageIfNeeded(8);
    doc.setFontSize(10);
    doc.text('•', margin + 4, yPos);
    const lines = doc.splitTextToSize(text, contentWidth - 12);
    lines.forEach((line: string, i: number) => {
      if (i > 0) addNewPageIfNeeded(8);
      doc.text(line, margin + 12, yPos);
      yPos += 6;
    });
  };

  const addSection = (title: string) => {
    yPos += 8;
    addTitle(title, 14);
    yPos += 2;
  };

  // Header
  doc.setFillColor(30, 64, 175); // Primary blue
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('LegalEase AI Analysis Report', margin, 25);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, margin, 35);
  doc.setTextColor(0, 0, 0);
  yPos = 55;

  // Quick Verdict
  addTitle('Quick Verdict', 16);
  yPos += 2;
  
  const verdictText = result.verdict.should_sign === 'YES' 
    ? 'SAFE TO SIGN' 
    : result.verdict.should_sign === 'NO' 
    ? 'DO NOT SIGN WITHOUT CHANGES' 
    : 'SIGN WITH CAUTION';
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  if (result.verdict.should_sign === 'YES') {
    doc.setTextColor(16, 185, 129);
  } else if (result.verdict.should_sign === 'NO') {
    doc.setTextColor(239, 68, 68);
  } else {
    doc.setTextColor(245, 158, 11);
  }
  doc.text(verdictText, margin, yPos);
  doc.setTextColor(0, 0, 0);
  yPos += 10;

  addText(`Fairness Score: ${result.fairness_score}/100`);
  addText(`Power Balance: You ${result.power_balance.user_percentage}% - Other Party ${result.power_balance.other_party_percentage}%`);
  yPos += 4;

  // Document Overview
  addSection('Document Overview');
  addText(`Type: ${result.document_overview.type}`);
  addText(`Governing Law: ${result.document_overview.governing_law || 'Not specified'}`);
  addText(`Total Clauses: ${result.document_overview.total_clauses}`);
  yPos += 2;
  addText(`Purpose: ${result.document_overview.purpose_simple}`);

  // Red Flags
  if (result.red_flags.length > 0) {
    addSection('Red Flags & Risks');
    result.red_flags.forEach((flag, index) => {
      addNewPageIfNeeded(40);
      doc.setFont('helvetica', 'bold');
      addText(`${index + 1}. ${flag.clause_reference}`);
      doc.setFont('helvetica', 'normal');
      addText(`Problem: "${flag.problem}"`, 4);
      addText(`Why risky: ${flag.why_risky}`, 4);
      addText(`Worst case: ${flag.worst_case}`, 4);
      addText(`Suggested fix: ${flag.fair_alternative}`, 4);
      yPos += 4;
    });
  }

  // Key Obligations
  addSection('Key Obligations');
  addText('Your Obligations:');
  result.obligations.user.forEach(obligation => addBullet(obligation));
  yPos += 4;
  addText('Their Obligations:');
  result.obligations.other_party.forEach(obligation => addBullet(obligation));
  if (result.obligations.imbalance_note) {
    yPos += 2;
    doc.setTextColor(245, 158, 11);
    addText(`Note: ${result.obligations.imbalance_note}`);
    doc.setTextColor(0, 0, 0);
  }

  // Critical Dates
  if (result.critical_dates.length > 0) {
    addSection('Critical Dates');
    result.critical_dates.forEach(date => {
      addNewPageIfNeeded(30);
      doc.setFont('helvetica', 'bold');
      const priorityColor = date.priority === 'CRITICAL' ? [239, 68, 68] : 
                           date.priority === 'IMPORTANT' ? [245, 158, 11] : [16, 185, 129];
      doc.setTextColor(priorityColor[0], priorityColor[1], priorityColor[2]);
      addText(`[${date.priority}] ${date.date}`);
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
      addText(`Event: ${date.event}`, 4);
      addText(`Action Required: ${date.action_required}`, 4);
      addText(`If Missed: ${date.consequence}`, 4);
      yPos += 4;
    });
  }

  // Top Changes to Request
  addSection('Top Changes to Request');
  result.verdict.top_changes.forEach((change, index) => {
    addBullet(`${index + 1}. ${change}`);
  });

  // Questions to Ask
  addSection('Questions to Ask');
  result.verdict.questions_to_ask.forEach((question, index) => {
    addBullet(`${index + 1}. ${question}`);
  });

  // When to Get a Lawyer
  addSection('When to Consult a Lawyer');
  addText(result.verdict.when_to_lawyer);

  // Disclaimer
  yPos += 10;
  addNewPageIfNeeded(40);
  doc.setFillColor(254, 243, 199);
  doc.rect(margin - 5, yPos - 5, contentWidth + 10, 35, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('DISCLAIMER', margin, yPos + 4);
  doc.setFont('helvetica', 'normal');
  const disclaimer = 'This is AI-generated educational information, not legal advice. Consult a qualified lawyer before making legal decisions. LegalEase AI is not responsible for any actions taken based on this analysis.';
  const disclaimerLines = doc.splitTextToSize(disclaimer, contentWidth);
  disclaimerLines.forEach((line: string, i: number) => {
    doc.text(line, margin, yPos + 12 + (i * 5));
  });

  // Save
  doc.save('LegalEase-Analysis-Report.pdf');
}
