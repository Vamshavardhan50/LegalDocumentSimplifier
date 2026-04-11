import jsPDF from "jspdf";
import { AnalysisResult, Clause, DocumentInput, RedFlag } from "./types";

type RGB = [number, number, number];

interface RiskDistribution {
  green: number;
  yellow: number;
  red: number;
  total: number;
}

interface DerivedMetrics {
  trustScore: number;
  trapScore: number;
  financialExposure: number;
  riskLevel: "VERY HIGH" | "HIGH" | "MEDIUM" | "LOW";
  negotiationConfidence: number;
  emotionalPressure: number;
  lawsViolated: number;
  totalLaws: number;
  moneySaveable: number;
  vulnerability: number;
  chainReactions: number;
  contradictions: number;
  silentRights: number;
  clausesToNegotiate: number;
  bestCaseCost: number;
  expectedCaseCost: number;
  worstCaseCost: number;
  projectionYear1: number;
  projectionYear2: number;
  projectionYear3: number;
  projectionTotal: number;
  overpayment3y: number;
}

interface DashboardTile {
  title: string;
  value: string;
  hint: string;
  tone: "neutral" | "good" | "warn" | "danger";
}

interface FinancialItem {
  item: string;
  amount: number;
  clause: string;
  likelihood: "HIGH" | "MEDIUM" | "LOW";
}

const COLORS = {
  ink: [15, 23, 42] as RGB,
  subInk: [71, 85, 105] as RGB,
  line: [203, 213, 225] as RGB,
  bgMuted: [248, 250, 252] as RGB,
  blue: [30, 64, 175] as RGB,
  green: [22, 163, 74] as RGB,
  yellow: [217, 119, 6] as RGB,
  red: [185, 28, 28] as RGB,
  slate: [51, 65, 85] as RGB,
};

const PAGE_MARGIN = 14;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function roundTo(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function toLines(doc: jsPDF, text: string, maxWidth: number): string[] {
  const split = doc.splitTextToSize(text, maxWidth);
  return Array.isArray(split) ? split.map(String) : [String(split)];
}

function formatCurrency(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-IN")}`;
}

function riskColor(risk: Clause["risk_rating"]): RGB {
  if (risk === "RED") {
    return COLORS.red;
  }
  if (risk === "YELLOW") {
    return COLORS.yellow;
  }
  return COLORS.green;
}

function getRiskDistribution(result: AnalysisResult): RiskDistribution {
  const distribution: RiskDistribution = {
    green: 0,
    yellow: 0,
    red: 0,
    total: result.clauses.length,
  };

  result.clauses.forEach((clause) => {
    if (clause.risk_rating === "RED") {
      distribution.red += 1;
    } else if (clause.risk_rating === "YELLOW") {
      distribution.yellow += 1;
    } else {
      distribution.green += 1;
    }
  });

  return distribution;
}

function getDocumentRole(documentType?: string): string {
  if (!documentType) {
    return "Signer";
  }

  if (documentType.includes("Rental")) {
    return "Tenant";
  }
  if (documentType.includes("Employment")) {
    return "Employee";
  }
  if (documentType.includes("Loan")) {
    return "Borrower";
  }
  if (documentType.includes("Freelancer")) {
    return "Freelancer";
  }
  if (documentType.includes("NDA")) {
    return "Contracting Party";
  }

  return "Signer";
}

function cityCode(location?: string): string {
  const source = (location ?? "GEN").match(/[A-Za-z]+/g) ?? [];
  if (source.length === 0) {
    return "GEN";
  }
  const firstToken = source[0] ?? "GEN";
  return firstToken.slice(0, 3).toUpperCase().padEnd(3, "X");
}

function docTypeCode(documentType?: string): string {
  if (!documentType) {
    return "DOC";
  }
  const letters = documentType
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return (letters.slice(0, 3) || "DOC").padEnd(3, "X");
}

function buildReference(input: DocumentInput | null | undefined): string {
  const now = new Date();
  const year = now.getFullYear();
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const random = String(Math.floor(1000 + Math.random() * 9000));
  return `LEA-${year}-${cityCode(input?.location)}-${day}${month}-${docTypeCode(input?.documentType)}-${random}`;
}

function extractCurrencyAmounts(text: string): number[] {
  const regex = /(?:rs\.?|₹)\s*([0-9][0-9,]*(?:\.[0-9]+)?)/gi;
  const values: number[] = [];
  let match: RegExpExecArray | null = regex.exec(text);
  while (match) {
    const raw = match[1]?.replace(/,/g, "") ?? "";
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      values.push(parsed);
    }
    match = regex.exec(text);
  }
  return values;
}

function extractFirst(text: string, regex: RegExp): string | null {
  const match = text.match(regex);
  if (!match || !match[1]) {
    return null;
  }
  return match[1].trim();
}

function estimateMonthlyBase(
  result: AnalysisResult,
  input: DocumentInput | null | undefined,
  amounts: number[],
): number {
  const source = input?.documentText ?? "";
  const explicitMonthly = extractFirst(
    source,
    /(?:monthly(?:\s+rent|\s+payment)?|rent(?:\s+per\s+month)?)\s*[:\-]?\s*(?:rs\.?|₹)\s*([0-9][0-9,]*)/i,
  );
  if (explicitMonthly) {
    const parsed = Number(explicitMonthly.replace(/,/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  const sorted = amounts
    .filter((amount) => amount <= 500000)
    .sort((a, b) => a - b);
  if (sorted.length > 0) {
    return sorted[Math.floor(sorted.length / 2)];
  }

  return clamp(
    Math.round((result.fairness_score + result.red_flags.length * 8) * 900),
    12000,
    75000,
  );
}

function deriveMetrics(
  result: AnalysisResult,
  input: DocumentInput | null | undefined,
  distribution: RiskDistribution,
): DerivedMetrics {
  const combinedText = [
    input?.documentText ?? "",
    ...result.red_flags.map((flag) => `${flag.problem} ${flag.worst_case}`),
    ...result.clauses.map((clause) => clause.original_text),
    ...result.missing_clauses.map(
      (item) => `${item.what_is_missing} ${item.why_it_matters}`,
    ),
  ].join("\n");

  const amounts = extractCurrencyAmounts(combinedText);
  const highHidden = result.hidden_terms.filter(
    (term) => term.risk_level === "HIGH",
  ).length;
  const criticalDates = result.critical_dates.filter(
    (date) => date.priority === "CRITICAL",
  ).length;
  const imbalanceGap = Math.max(
    0,
    result.power_balance.other_party_percentage -
      result.power_balance.user_percentage,
  );

  const trapRaw =
    distribution.red * 0.9 +
    distribution.yellow * 0.35 +
    highHidden * 1.1 +
    Math.max(0, 55 - result.fairness_score) / 10 +
    imbalanceGap / 24;
  const trapScore = clamp(roundTo(trapRaw, 1), 1, 10);

  const trustScore = clamp(
    Math.round(
      result.fairness_score -
        distribution.red * 6 -
        highHidden * 4 +
        distribution.green * 2,
    ),
    0,
    100,
  );

  let estimatedExposure = 0;
  if (amounts.length > 0) {
    const uniqueSorted = [...new Set(amounts)].sort((a, b) => b - a);
    estimatedExposure = uniqueSorted
      .slice(0, 5)
      .reduce((sum, value) => sum + value, 0);
  }
  if (estimatedExposure <= 0) {
    estimatedExposure =
      distribution.red * 65000 +
      distribution.yellow * 25000 +
      result.missing_clauses.length * 18000 +
      highHidden * 30000;
  }

  const financialExposure = Math.max(estimatedExposure, 30000);
  const moneySaveable = Math.round(
    financialExposure *
      clamp(0.16 + distribution.red * 0.03 + highHidden * 0.04, 0.15, 0.45),
  );

  let riskLevel: DerivedMetrics["riskLevel"] = "LOW";
  if (
    trapScore >= 8 ||
    result.verdict.should_sign === "NO" ||
    result.fairness_score <= 35
  ) {
    riskLevel = "VERY HIGH";
  } else if (trapScore >= 6 || distribution.red >= 2) {
    riskLevel = "HIGH";
  } else if (trapScore >= 4 || distribution.yellow >= 2) {
    riskLevel = "MEDIUM";
  }

  const negotiationConfidence = clamp(
    Math.round(
      100 -
        distribution.red * 8 -
        Math.max(0, imbalanceGap - 10) +
        result.rights_awareness.key_rights.length * 3 +
        result.verdict.top_changes.length * 2,
    ),
    18,
    96,
  );

  const emotionalPressure = clamp(
    Math.round(
      distribution.red * 1.2 +
        highHidden * 1.4 +
        (result.verdict.should_sign === "NO" ? 2 : 0),
    ),
    0,
    10,
  );

  const totalLaws = Math.max(3, result.rights_awareness.applicable_laws.length);
  const lawsViolated = clamp(
    Math.round(
      distribution.red / 2 + highHidden + result.missing_clauses.length / 3,
    ),
    0,
    totalLaws,
  );

  const vulnerability = clamp(
    (input?.isFirstTime ? 4 : 2) +
      (riskLevel === "VERY HIGH" ? 3 : riskLevel === "HIGH" ? 2 : 1) +
      (result.fairness_score < 45 ? 2 : 0),
    1,
    10,
  );

  const monthlyBase = estimateMonthlyBase(result, input, amounts);
  const annualBase = monthlyBase * 12;
  const bestCaseCost = Math.round(annualBase + financialExposure * 0.2);
  const expectedCaseCost = Math.round(annualBase + financialExposure * 0.55);
  const worstCaseCost = Math.round(annualBase + financialExposure * 1.15);

  const projectionYear1 = expectedCaseCost;
  const projectionYear2 = Math.round(projectionYear1 * 1.08);
  const projectionYear3 = Math.round(projectionYear2 * 1.08);
  const projectionTotal = projectionYear1 + projectionYear2 + projectionYear3;
  const fairTotal = Math.round(
    projectionYear1 + projectionYear1 * 1.05 + projectionYear1 * 1.1025,
  );
  const overpayment3y = Math.max(0, projectionTotal - fairTotal);

  return {
    trustScore,
    trapScore,
    financialExposure,
    riskLevel,
    negotiationConfidence,
    emotionalPressure,
    lawsViolated,
    totalLaws,
    moneySaveable,
    vulnerability,
    chainReactions: clamp(Math.round(distribution.red / 2), 0, 4),
    contradictions: clamp(
      Math.round((result.missing_clauses.length + highHidden) / 2),
      0,
      4,
    ),
    silentRights: Math.min(result.rights_awareness.key_rights.length, 6),
    clausesToNegotiate: distribution.red + distribution.yellow,
    bestCaseCost,
    expectedCaseCost,
    worstCaseCost,
    projectionYear1,
    projectionYear2,
    projectionYear3,
    projectionTotal,
    overpayment3y,
  };
}

function buildFinancialItems(
  result: AnalysisResult,
  fallbackExposure: number,
): FinancialItem[] {
  const items: FinancialItem[] = result.red_flags
    .slice(0, 6)
    .map((flag, index) => {
      const amounts = extractCurrencyAmounts(
        `${flag.problem} ${flag.worst_case}`,
      );
      return {
        item: flag.problem,
        amount:
          amounts[0] ?? Math.round(fallbackExposure * (0.18 - index * 0.015)),
        clause: flag.clause_reference,
        likelihood: index < 2 ? "HIGH" : index < 4 ? "MEDIUM" : "LOW",
      };
    });

  if (items.length === 0) {
    return [
      {
        item: "Deposit or advance amount exposure",
        amount: Math.round(fallbackExposure * 0.42),
        clause: "Derived",
        likelihood: "HIGH",
      },
      {
        item: "Early exit or penalty costs",
        amount: Math.round(fallbackExposure * 0.28),
        clause: "Derived",
        likelihood: "MEDIUM",
      },
      {
        item: "Dispute and compliance costs",
        amount: Math.round(fallbackExposure * 0.18),
        clause: "Derived",
        likelihood: "LOW",
      },
    ];
  }

  return items;
}

function findRelatedFlag(
  clause: Clause,
  redFlags: RedFlag[],
): RedFlag | undefined {
  const headingToken = clause.heading.toLowerCase().slice(0, 18);
  const clauseToken = clause.number.toLowerCase();
  return redFlags.find((flag) => {
    const source = flag.clause_reference.toLowerCase();
    return source.includes(clauseToken) || source.includes(headingToken);
  });
}

export function generatePdfReport(
  result: AnalysisResult,
  input?: DocumentInput | null,
): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - PAGE_MARGIN * 2;
  const hotlineNumber =
    process.env.NEXT_PUBLIC_LEGALEASE_TOLL_FREE ?? "1800-11-4000";
  const distribution = getRiskDistribution(result);
  const metrics = deriveMetrics(result, input, distribution);
  const financialItems = buildFinancialItems(result, metrics.financialExposure);
  const referenceCode = buildReference(input);
  const generatedOn = new Date();
  const role = getDocumentRole(
    input?.documentType ?? result.document_overview.type,
  );

  const fullDocText = input?.documentText ?? "";
  const extractedTerms = {
    monthlyPayment:
      extractFirst(
        fullDocText,
        /(?:monthly(?:\s+rent|\s+payment)?|rent)\s*[:\-]?\s*(?:rs\.?|₹)\s*([0-9][0-9,]*)/i,
      ) ?? "Not clearly specified",
    securityDeposit:
      extractFirst(
        fullDocText,
        /security\s+deposit\s*[:\-]?\s*(?:rs\.?|₹)\s*([0-9][0-9,]*)/i,
      ) ?? "Not clearly specified",
    lockIn:
      extractFirst(
        fullDocText,
        /lock\s*-?in[^\n.]{0,30}([0-9]{1,2}\s*(?:month|year)s?)/i,
      ) ?? "Not clearly specified",
    notice:
      extractFirst(
        fullDocText,
        /notice\s+period[^\n.]{0,30}([0-9]{1,3}\s*(?:day|month)s?)/i,
      ) ?? "Not clearly specified",
  };

  let y = 16;

  const ensureSpace = (required: number) => {
    if (y + required > pageHeight - PAGE_MARGIN) {
      doc.addPage();
      y = PAGE_MARGIN;
    }
  };

  const setTextColor = (color: RGB) => {
    doc.setTextColor(color[0], color[1], color[2]);
  };

  const addParagraph = (
    text: string,
    options?: {
      width?: number;
      indent?: number;
      fontSize?: number;
      color?: RGB;
      lineGap?: number;
      bold?: boolean;
    },
  ) => {
    const width = options?.width ?? contentWidth;
    const indent = options?.indent ?? 0;
    const fontSize = options?.fontSize ?? 10;
    const color = options?.color ?? COLORS.ink;
    const lineGap = options?.lineGap ?? 4.6;
    const lines = toLines(doc, text, width);

    doc.setFontSize(fontSize);
    doc.setFont("helvetica", options?.bold ? "bold" : "normal");
    setTextColor(color);
    lines.forEach((line) => {
      ensureSpace(lineGap + 2);
      doc.text(line, PAGE_MARGIN + indent, y);
      y += lineGap;
    });
    setTextColor(COLORS.ink);
  };

  const addSectionHeader = (
    index: string,
    title: string,
    subtitle?: string,
  ) => {
    ensureSpace(16);
    doc.setFillColor(COLORS.blue[0], COLORS.blue[1], COLORS.blue[2]);
    doc.roundedRect(PAGE_MARGIN, y - 4, contentWidth, 9, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    setTextColor([255, 255, 255]);
    doc.text(`SECTION ${index}: ${title}`, PAGE_MARGIN + 3, y + 1.8);
    setTextColor(COLORS.ink);
    y += 9;
    if (subtitle) {
      addParagraph(subtitle, { fontSize: 9, color: COLORS.subInk });
      y += 1;
    }
  };

  const drawScaleBar = (
    label: string,
    value: number,
    maxValue: number,
    color: RGB,
    note?: string,
  ) => {
    ensureSpace(15);
    const barX = PAGE_MARGIN;
    const barY = y + 1;
    const barWidth = contentWidth;
    const barHeight = 4.5;

    addParagraph(label, { fontSize: 9, bold: true, color: COLORS.slate });
    doc.setFillColor(COLORS.bgMuted[0], COLORS.bgMuted[1], COLORS.bgMuted[2]);
    doc.roundedRect(barX, barY, barWidth, barHeight, 1.5, 1.5, "F");
    const clamped = clamp(value, 0, maxValue);
    const ratio = maxValue === 0 ? 0 : clamped / maxValue;
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(barX, barY, barWidth * ratio, barHeight, 1.5, 1.5, "F");
    y += 8;
    if (note) {
      addParagraph(note, { fontSize: 8.5, color: COLORS.subInk });
    }
  };

  const drawDashboardTiles = (tiles: DashboardTile[]) => {
    const columns = 3;
    const gap = 4;
    const tileWidth = (contentWidth - gap * (columns - 1)) / columns;
    const tileHeight = 26;

    for (let start = 0; start < tiles.length; start += columns) {
      const row = tiles.slice(start, start + columns);
      ensureSpace(tileHeight + 4);
      const rowY = y;

      row.forEach((tile, idx) => {
        const x = PAGE_MARGIN + idx * (tileWidth + gap);
        let fill: RGB = COLORS.bgMuted;
        if (tile.tone === "good") {
          fill = [236, 253, 245];
        } else if (tile.tone === "warn") {
          fill = [255, 251, 235];
        } else if (tile.tone === "danger") {
          fill = [254, 242, 242];
        }

        doc.setFillColor(fill[0], fill[1], fill[2]);
        doc.setDrawColor(COLORS.line[0], COLORS.line[1], COLORS.line[2]);
        doc.roundedRect(x, rowY, tileWidth, tileHeight, 1.8, 1.8, "FD");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.2);
        setTextColor(COLORS.slate);
        const titleLines = toLines(doc, tile.title, tileWidth - 4);
        titleLines.slice(0, 2).forEach((line, lineIndex) => {
          doc.text(line, x + 2, rowY + 5 + lineIndex * 3.4);
        });

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11.8);
        setTextColor(COLORS.ink);
        doc.text(tile.value, x + 2, rowY + 14.8);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.4);
        setTextColor(COLORS.subInk);
        const hintLines = toLines(doc, tile.hint, tileWidth - 4);
        hintLines.slice(0, 2).forEach((line, lineIndex) => {
          doc.text(line, x + 2, rowY + 20 + lineIndex * 3.1);
        });
      });

      y += tileHeight + 4;
    }
    setTextColor(COLORS.ink);
  };

  const drawTable = (
    headers: string[],
    rows: string[][],
    columnFractions: number[],
  ) => {
    const normalized = columnFractions.reduce((sum, value) => sum + value, 0);
    const widths = columnFractions.map(
      (fraction) => (contentWidth * fraction) / normalized,
    );

    const drawRow = (cells: string[], isHeader: boolean) => {
      const lineBlocks = cells.map((cell, idx) =>
        toLines(doc, cell, widths[idx] - 3),
      );
      const maxLines = Math.max(...lineBlocks.map((block) => block.length));
      const rowHeight = maxLines * 4 + 3;
      ensureSpace(rowHeight + 1);

      let x = PAGE_MARGIN;
      cells.forEach((_, idx) => {
        if (isHeader) {
          doc.setFillColor(241, 245, 249);
          doc.rect(x, y, widths[idx], rowHeight, "FD");
        } else {
          doc.setDrawColor(COLORS.line[0], COLORS.line[1], COLORS.line[2]);
          doc.rect(x, y, widths[idx], rowHeight, "S");
        }

        doc.setFont("helvetica", isHeader ? "bold" : "normal");
        doc.setFontSize(isHeader ? 8.6 : 8.4);
        setTextColor(isHeader ? COLORS.slate : COLORS.ink);
        lineBlocks[idx].forEach((line, lineIdx) => {
          doc.text(line, x + 1.5, y + 3.5 + lineIdx * 4);
        });
        x += widths[idx];
      });

      y += rowHeight;
    };

    drawRow(headers, true);
    rows.forEach((row) => drawRow(row, false));
    y += 2;
    setTextColor(COLORS.ink);
  };

  const drawHeader = () => {
    doc.setFillColor(COLORS.ink[0], COLORS.ink[1], COLORS.ink[2]);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    setTextColor([255, 255, 255]);
    doc.text("LEGAL DOCUMENT ANALYSIS REPORT", PAGE_MARGIN, 14);
    doc.setFontSize(10.5);
    doc.text("Powered by LegalEase AI", PAGE_MARGIN, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.text(`Reference: ${referenceCode}`, PAGE_MARGIN, 26);
    doc.text(
      `Analysis Date: ${generatedOn.toLocaleString()}`,
      PAGE_MARGIN,
      30.5,
    );
    setTextColor(COLORS.ink);
    y = 46;
  };

  const addDisclaimerBand = () => {
    ensureSpace(16);
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(PAGE_MARGIN, y - 2, contentWidth, 12, 1.5, 1.5, "F");
    addParagraph(
      "DISCLAIMER: This is an AI-generated educational summary, not legal advice. Always consult a qualified lawyer before legal decisions.",
      { fontSize: 8.6, color: [120, 53, 15], bold: true },
    );
    y += 2;
  };

  drawHeader();

  addParagraph(
    `Document Type: ${input?.documentType ?? result.document_overview.type}`,
    {
      fontSize: 9,
    },
  );
  addParagraph(
    `Parties: ${result.document_overview.parties.length > 0 ? result.document_overview.parties.join(", ") : "Not clearly identified"}`,
    { fontSize: 9 },
  );
  addParagraph(`Location: ${input?.location ?? "Not specified"}`, {
    fontSize: 9,
  });
  addParagraph(`Prepared For: ${role}`, { fontSize: 9 });
  addDisclaimerBand();

  addSectionHeader(
    "1",
    "EXECUTIVE DASHBOARD",
    "Visual scorecards and risk intelligence",
  );
  const dashboardTiles: DashboardTile[] = [
    {
      title: "FAIRNESS SCORE",
      value: `${Math.round(result.fairness_score)}/100`,
      hint: "Clause fairness benchmark",
      tone:
        result.fairness_score >= 70
          ? "good"
          : result.fairness_score >= 45
            ? "warn"
            : "danger",
    },
    {
      title: "POWER BALANCE",
      value: `You ${result.power_balance.user_percentage}%`,
      hint: `Other ${result.power_balance.other_party_percentage}%`,
      tone:
        Math.abs(result.power_balance.user_percentage - 50) <= 10
          ? "good"
          : "warn",
    },
    {
      title: "TRUST SCORE",
      value: `${metrics.trustScore}/100`,
      hint: "Combined confidence signal",
      tone:
        metrics.trustScore >= 70
          ? "good"
          : metrics.trustScore >= 45
            ? "warn"
            : "danger",
    },
    {
      title: "TRAP SCORE",
      value: `${metrics.trapScore}/10`,
      hint: "1-3 standard, 8+ deceptive",
      tone:
        metrics.trapScore >= 7
          ? "danger"
          : metrics.trapScore >= 4
            ? "warn"
            : "good",
    },
    {
      title: "FINANCIAL EXPOSURE",
      value: formatCurrency(metrics.financialExposure),
      hint: "Estimated money at risk",
      tone: metrics.financialExposure > 300000 ? "danger" : "warn",
    },
    {
      title: "RISK LEVEL",
      value: metrics.riskLevel,
      hint: "Overall contract risk",
      tone:
        metrics.riskLevel === "LOW"
          ? "good"
          : metrics.riskLevel === "MEDIUM"
            ? "warn"
            : "danger",
    },
    {
      title: "NEGOTIATION CONFIDENCE",
      value: `${metrics.negotiationConfidence}/100`,
      hint: "Preparedness for negotiation",
      tone: metrics.negotiationConfidence >= 65 ? "good" : "warn",
    },
    {
      title: "EMOTIONAL PRESSURE",
      value: `${metrics.emotionalPressure}/10`,
      hint: "Urgency or pressure patterns",
      tone:
        metrics.emotionalPressure >= 7
          ? "danger"
          : metrics.emotionalPressure >= 4
            ? "warn"
            : "good",
    },
    {
      title: "LEGAL COMPLIANCE",
      value: `${metrics.lawsViolated} of ${metrics.totalLaws} violated`,
      hint: "Mandatory law checks",
      tone: metrics.lawsViolated >= 2 ? "danger" : "warn",
    },
  ];
  drawDashboardTiles(dashboardTiles);

  const verdictText =
    result.verdict.should_sign === "NO"
      ? "DO NOT SIGN"
      : result.verdict.should_sign === "MAYBE"
        ? "NEGOTIATE FIRST"
        : "SAFE TO SIGN";
  addParagraph(`OVERALL VERDICT: ${verdictText}`, {
    fontSize: 10.8,
    bold: true,
    color:
      result.verdict.should_sign === "NO"
        ? COLORS.red
        : result.verdict.should_sign === "MAYBE"
          ? COLORS.yellow
          : COLORS.green,
  });
  addParagraph(`MONEY AT RISK: ${formatCurrency(metrics.financialExposure)}`, {
    fontSize: 10,
    bold: true,
  });
  addParagraph(
    `MONEY SAVEABLE BY NEGOTIATING: ${formatCurrency(metrics.moneySaveable)}`,
    { fontSize: 10, bold: true, color: COLORS.green },
  );

  addSectionHeader("2", "RISK DISTRIBUTION — CLAUSE SUMMARY");
  const total = Math.max(1, distribution.total);
  const greenPct = Math.round((distribution.green / total) * 100);
  const yellowPct = Math.round((distribution.yellow / total) * 100);
  const redPct = Math.round((distribution.red / total) * 100);

  addParagraph(`Total Clauses Analyzed: ${distribution.total}`, {
    fontSize: 9.6,
    bold: true,
  });
  drawScaleBar(
    "GREEN - SAFE",
    greenPct,
    100,
    COLORS.green,
    `${distribution.green} clauses (${greenPct}%)`,
  );
  drawScaleBar(
    "YELLOW - CAUTION",
    yellowPct,
    100,
    COLORS.yellow,
    `${distribution.yellow} clauses (${yellowPct}%)`,
  );
  drawScaleBar(
    "RED - DANGER",
    redPct,
    100,
    COLORS.red,
    `${distribution.red} clauses (${redPct}%)`,
  );

  const mostDangerous =
    result.clauses.find((clause) => clause.risk_rating === "RED") ??
    result.clauses[0];
  const safest =
    result.clauses.find((clause) => clause.risk_rating === "GREEN") ??
    result.clauses[result.clauses.length - 1];
  if (mostDangerous) {
    addParagraph(
      `Most Dangerous Clause: Clause ${mostDangerous.number} — ${mostDangerous.heading}`,
      { fontSize: 9.2 },
    );
  }
  if (safest) {
    addParagraph(`Safest Clause: Clause ${safest.number} — ${safest.heading}`, {
      fontSize: 9.2,
    });
  }

  addSectionHeader("3", "POWER BALANCE VISUALIZATION");
  const youPower = result.power_balance.user_percentage;
  const otherPower = result.power_balance.other_party_percentage;
  addParagraph(`YOU (${role}): ${youPower}%      OTHER PARTY: ${otherPower}%`, {
    fontSize: 9.4,
    bold: true,
  });
  ensureSpace(14);
  const barY = y;
  doc.setFillColor(226, 232, 240);
  doc.roundedRect(PAGE_MARGIN, barY, contentWidth, 7, 2, 2, "F");
  doc.setFillColor(30, 64, 175);
  doc.roundedRect(
    PAGE_MARGIN,
    barY,
    (contentWidth * youPower) / 100,
    7,
    2,
    2,
    "F",
  );
  doc.setFillColor(185, 28, 28);
  doc.roundedRect(
    PAGE_MARGIN + (contentWidth * youPower) / 100,
    barY,
    (contentWidth * otherPower) / 100,
    7,
    2,
    2,
    "F",
  );
  y += 11;
  addParagraph(
    `Fair contract = 45-55 each side. Your contract = ${youPower}% vs ${otherPower}% (${result.power_balance.verdict}).`,
    { fontSize: 9.2 },
  );

  const categories = result.power_balance.categories;
  const categoryRows = [
    [
      "Termination Rights",
      `${categories.termination_rights.user}%`,
      `${categories.termination_rights.other}%`,
      categories.termination_rights.user >= categories.termination_rights.other
        ? "FAIR"
        : "UNFAIR",
    ],
    [
      "Financial Terms",
      `${categories.financial_terms.user}%`,
      `${categories.financial_terms.other}%`,
      categories.financial_terms.user >= categories.financial_terms.other
        ? "FAIR"
        : "UNFAIR",
    ],
    [
      "Liability",
      `${categories.liability.user}%`,
      `${categories.liability.other}%`,
      categories.liability.user >= categories.liability.other
        ? "FAIR"
        : "UNFAIR",
    ],
    [
      "Flexibility",
      `${categories.flexibility.user}%`,
      `${categories.flexibility.other}%`,
      categories.flexibility.user >= categories.flexibility.other
        ? "FAIR"
        : "UNFAIR",
    ],
    [
      "Dispute Resolution",
      `${categories.dispute_resolution.user}%`,
      `${categories.dispute_resolution.other}%`,
      categories.dispute_resolution.user >= categories.dispute_resolution.other
        ? "FAIR"
        : "UNFAIR",
    ],
  ];
  drawTable(
    ["Category", "You", "Other", "Status"],
    categoryRows,
    [0.48, 0.16, 0.16, 0.2],
  );

  addSectionHeader("4", "DOCUMENT OVERVIEW");
  addParagraph(
    `Parties involved: ${result.document_overview.parties.length > 0 ? result.document_overview.parties.join(", ") : "Names are not clearly stated in the extracted text."}`,
    { fontSize: 9.2 },
  );
  drawTable(
    ["Key Term", "Value"],
    [
      [
        "Monthly Payment",
        extractedTerms.monthlyPayment.startsWith("Not")
          ? extractedTerms.monthlyPayment
          : formatCurrency(
              Number(extractedTerms.monthlyPayment.replace(/,/g, "")),
            ),
      ],
      [
        "Security Deposit",
        extractedTerms.securityDeposit.startsWith("Not")
          ? extractedTerms.securityDeposit
          : formatCurrency(
              Number(extractedTerms.securityDeposit.replace(/,/g, "")),
            ),
      ],
      [
        "Agreement Duration",
        result.document_overview.dates.duration ?? "Not specified",
      ],
      ["Lock-in Period", extractedTerms.lockIn],
      ["Notice Period", extractedTerms.notice],
      [
        "Start Date",
        result.document_overview.dates.effective_date ?? "Not specified",
      ],
      [
        "End Date",
        result.document_overview.dates.expiry_date ?? "Not specified",
      ],
      [
        "Jurisdiction",
        result.document_overview.governing_law || "Not specified",
      ],
    ],
    [0.36, 0.64],
  );
  addParagraph("Purpose of this document:", { fontSize: 9.5, bold: true });
  addParagraph(result.document_overview.purpose_simple, {
    fontSize: 9.2,
    color: COLORS.subInk,
  });

  addSectionHeader("5", "CLAUSE-BY-CLAUSE ANALYSIS");
  result.clauses.forEach((clause, index) => {
    ensureSpace(36);
    const badgeColor = riskColor(clause.risk_rating);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(COLORS.line[0], COLORS.line[1], COLORS.line[2]);
    doc.roundedRect(PAGE_MARGIN, y, contentWidth, 8, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    setTextColor(COLORS.ink);
    doc.text(
      `Clause ${clause.number}: ${clause.heading}`,
      PAGE_MARGIN + 2,
      y + 5.2,
    );
    const badgeText =
      clause.risk_rating === "GREEN"
        ? "SAFE"
        : clause.risk_rating === "YELLOW"
          ? "CAUTION"
          : "DANGER";
    const badgeWidth = 28;
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.roundedRect(
      PAGE_MARGIN + contentWidth - badgeWidth - 2,
      y + 1.3,
      badgeWidth,
      5.3,
      1.2,
      1.2,
      "F",
    );
    doc.setFontSize(8.3);
    setTextColor([255, 255, 255]);
    doc.text(
      badgeText,
      PAGE_MARGIN + contentWidth - badgeWidth / 2 - 2,
      y + 4.9,
      { align: "center" },
    );
    y += 10.5;
    setTextColor(COLORS.ink);

    addParagraph("Original text snapshot:", {
      fontSize: 8.8,
      bold: true,
      color: COLORS.slate,
    });
    addParagraph(
      `"${clause.original_text.slice(0, 380)}${clause.original_text.length > 380 ? "..." : ""}"`,
      {
        fontSize: 8.5,
        color: COLORS.subInk,
      },
    );

    addParagraph("What this means in plain language:", {
      fontSize: 8.8,
      bold: true,
      color: COLORS.slate,
    });
    addParagraph(clause.plain_language, { fontSize: 8.8 });

    addParagraph("Why this rating was assigned:", {
      fontSize: 8.8,
      bold: true,
      color: COLORS.slate,
    });
    addParagraph(clause.risk_reason, { fontSize: 8.7, color: COLORS.subInk });

    const relatedFlag = findRelatedFlag(clause, result.red_flags);
    if (clause.risk_rating !== "GREEN" && relatedFlag) {
      addParagraph("Likely real-life impact:", {
        fontSize: 8.8,
        bold: true,
        color: COLORS.red,
      });
      addParagraph(relatedFlag.worst_case, {
        fontSize: 8.7,
        color: COLORS.subInk,
      });
      addParagraph("Fair replacement wording:", {
        fontSize: 8.8,
        bold: true,
        color: COLORS.green,
      });
      addParagraph(relatedFlag.fair_alternative, {
        fontSize: 8.6,
        color: COLORS.subInk,
      });
    }

    if (index < result.clauses.length - 1) {
      y += 2;
      doc.setDrawColor(COLORS.line[0], COLORS.line[1], COLORS.line[2]);
      doc.line(PAGE_MARGIN, y, PAGE_MARGIN + contentWidth, y);
      y += 4;
    }
  });

  addSectionHeader("6", "OBLIGATIONS MATRIX — WHO DOES WHAT");
  const obligationRows = result.obligations.user.map((value, index) => [
    String(index + 1),
    value,
    "You",
  ]);
  drawTable(
    ["No", "What must be done", "Owner"],
    obligationRows,
    [0.1, 0.72, 0.18],
  );

  const counterRows = result.obligations.other_party.map((value, index) => [
    String(index + 1),
    value,
    "Other Party",
  ]);
  drawTable(
    ["No", "Other party obligations", "Owner"],
    counterRows,
    [0.1, 0.72, 0.18],
  );
  addParagraph(
    `Imbalance alert: You have ${result.obligations.user.length} obligations while the other party has ${result.obligations.other_party.length}. ${result.obligations.imbalance_note}`,
    { fontSize: 9, color: COLORS.subInk },
  );

  addSectionHeader("8", "RED FLAGS AND HIDDEN TERMS");
  addParagraph(`Total red flags found: ${result.red_flags.length}`, {
    fontSize: 9.2,
    bold: true,
  });
  result.red_flags.forEach((flag, index) => {
    addParagraph(`Red Flag #${index + 1}: ${flag.clause_reference}`, {
      fontSize: 9,
      bold: true,
      color: COLORS.red,
    });
    addParagraph(`Problem: ${flag.problem}`, { fontSize: 8.6 });
    addParagraph(`Why dangerous: ${flag.why_risky}`, {
      fontSize: 8.6,
      color: COLORS.subInk,
    });
    addParagraph(`Worst case: ${flag.worst_case}`, {
      fontSize: 8.6,
      color: COLORS.subInk,
    });
  });

  if (result.hidden_terms.length > 0) {
    addParagraph("Hidden terms checklist", {
      fontSize: 9,
      bold: true,
      color: COLORS.slate,
    });
    result.hidden_terms.forEach((term) => {
      addParagraph(
        `[${term.risk_level}] ${term.type}: ${term.what_it_means} (${term.clause_reference})`,
        { fontSize: 8.6 },
      );
    });
  }

  addSectionHeader("9", "MISSING CLAUSES WARNING");
  if (result.missing_clauses.length === 0) {
    addParagraph(
      "No major missing clauses were detected in the extracted text.",
      {
        fontSize: 8.8,
        color: COLORS.subInk,
      },
    );
  } else {
    result.missing_clauses.forEach((missing, index) => {
      addParagraph(`Missing #${index + 1}: ${missing.what_is_missing}`, {
        fontSize: 9,
        bold: true,
        color: COLORS.slate,
      });
      addParagraph(`Why it matters: ${missing.why_it_matters}`, {
        fontSize: 8.6,
      });
      addParagraph(`Suggested addition: ${missing.suggested_addition}`, {
        fontSize: 8.5,
        color: COLORS.subInk,
      });
    });
  }

  addSectionHeader("10", "TRAP DETECTION");
  drawScaleBar(
    `Trap Score: ${metrics.trapScore}/10`,
    metrics.trapScore,
    10,
    metrics.trapScore >= 7
      ? COLORS.red
      : metrics.trapScore >= 4
        ? COLORS.yellow
        : COLORS.green,
    "1-3 standard, 4-6 suspicious, 7-8 one-sided, 9-10 deceptive",
  );
  const hasVagueTerms =
    /reasonable|sole discretion|as determined|as may be/i.test(fullDocText);
  const hasModalAsymmetry =
    /\bmay\b/i.test(fullDocText) && /\bshall\b|\bmust\b/i.test(fullDocText);
  const hasJurisdictionSwitch =
    /jurisdiction/i.test(fullDocText) && /courts?/i.test(fullDocText);
  addParagraph(
    `Clause burying: ${distribution.red > 0 ? "FOUND" : "NOT FOUND"}`,
    {
      fontSize: 8.8,
    },
  );
  addParagraph(
    `Modal manipulation: ${hasModalAsymmetry ? "FOUND" : "NOT FOUND"}`,
    {
      fontSize: 8.8,
    },
  );
  addParagraph(
    `Strategic vagueness: ${hasVagueTerms ? "FOUND" : "NOT FOUND"}`,
    {
      fontSize: 8.8,
    },
  );
  addParagraph(
    `Jurisdiction switch signals: ${hasJurisdictionSwitch ? "FOUND" : "NOT FOUND"}`,
    {
      fontSize: 8.8,
    },
  );

  addSectionHeader("12", "FINANCIAL EXPOSURE — MONEY AT RISK");
  addParagraph(
    `Total money at risk: ${formatCurrency(metrics.financialExposure)}`,
    {
      fontSize: 10,
      bold: true,
      color: COLORS.red,
    },
  );
  drawTable(
    ["No", "Risk Item", "Amount", "Clause", "Likelihood"],
    financialItems.map((item, idx) => [
      String(idx + 1),
      item.item,
      formatCurrency(item.amount),
      item.clause,
      item.likelihood,
    ]),
    [0.08, 0.42, 0.2, 0.16, 0.14],
  );
  addParagraph(
    `Money saveable by negotiating: ${formatCurrency(metrics.moneySaveable)}`,
    {
      fontSize: 9.5,
      bold: true,
      color: COLORS.green,
    },
  );

  addSectionHeader("13", "FUTURE SCENARIO SIMULATOR");
  const scenarioMax = Math.max(
    metrics.bestCaseCost,
    metrics.expectedCaseCost,
    metrics.worstCaseCost,
  );
  drawScaleBar(
    `Best Case: ${formatCurrency(metrics.bestCaseCost)}`,
    metrics.bestCaseCost,
    scenarioMax,
    COLORS.green,
    "Everything runs smoothly with minimal risk activation",
  );
  drawScaleBar(
    `Expected Case: ${formatCurrency(metrics.expectedCaseCost)}`,
    metrics.expectedCaseCost,
    scenarioMax,
    COLORS.yellow,
    "Realistic scenario with moderate deductions and penalties",
  );
  drawScaleBar(
    `Worst Case: ${formatCurrency(metrics.worstCaseCost)}`,
    metrics.worstCaseCost,
    scenarioMax,
    COLORS.red,
    "Early exit, deposit disputes, and maximum risk triggers",
  );

  addSectionHeader("14", "3-YEAR COST PROJECTION");
  const projectionMax = Math.max(
    metrics.projectionYear1,
    metrics.projectionYear2,
    metrics.projectionYear3,
  );
  drawScaleBar(
    `Year 1: ${formatCurrency(metrics.projectionYear1)}`,
    metrics.projectionYear1,
    projectionMax,
    [30, 64, 175],
  );
  drawScaleBar(
    `Year 2: ${formatCurrency(metrics.projectionYear2)}`,
    metrics.projectionYear2,
    projectionMax,
    [59, 130, 246],
  );
  drawScaleBar(
    `Year 3: ${formatCurrency(metrics.projectionYear3)}`,
    metrics.projectionYear3,
    projectionMax,
    [147, 197, 253],
  );
  addParagraph(`3-Year Total: ${formatCurrency(metrics.projectionTotal)}`, {
    fontSize: 10,
    bold: true,
  });
  addParagraph(
    `Estimated overpayment vs fair terms: ${formatCurrency(metrics.overpayment3y)}`,
    {
      fontSize: 9,
      bold: true,
      color: COLORS.red,
    },
  );

  addSectionHeader("15", "DANGER TIMELINE");
  if (result.critical_dates.length === 0) {
    addParagraph("No explicit critical dates found in the parsed text.", {
      fontSize: 9,
      color: COLORS.subInk,
    });
  } else {
    result.critical_dates.forEach((date, idx) => {
      ensureSpace(16);
      const color: RGB =
        date.priority === "CRITICAL"
          ? COLORS.red
          : date.priority === "IMPORTANT"
            ? COLORS.yellow
            : COLORS.green;
      doc.setFillColor(color[0], color[1], color[2]);
      doc.circle(PAGE_MARGIN + 2, y + 1, 1.2, "F");
      doc.setDrawColor(COLORS.line[0], COLORS.line[1], COLORS.line[2]);
      if (idx < result.critical_dates.length - 1) {
        doc.line(PAGE_MARGIN + 2, y + 2.2, PAGE_MARGIN + 2, y + 10);
      }
      addParagraph(`[${date.priority}] ${date.date} — ${date.event}`, {
        indent: 6,
        fontSize: 9,
        bold: true,
        color,
      });
      addParagraph(`Action: ${date.action_required}`, {
        indent: 6,
        fontSize: 8.6,
      });
      addParagraph(`If missed: ${date.consequence}`, {
        indent: 6,
        fontSize: 8.6,
        color: COLORS.subInk,
      });
      y += 1;
    });
  }

  addSectionHeader("24", "KNOW YOUR RIGHTS");
  result.rights_awareness.key_rights.forEach((right, index) => {
    addParagraph(`Right ${index + 1}: ${right.right}`, {
      fontSize: 9,
      bold: true,
      color: COLORS.slate,
    });
    addParagraph(`Law: ${right.law_reference}`, {
      fontSize: 8.5,
      color: COLORS.subInk,
    });
    addParagraph(`Example: ${right.example}`, {
      fontSize: 8.5,
      color: COLORS.subInk,
    });
  });
  if (result.rights_awareness.useful_contacts.length > 0) {
    drawTable(
      ["Organization", "Purpose", "Contact"],
      result.rights_awareness.useful_contacts.map((contact) => [
        contact.organization,
        contact.purpose,
        contact.contact,
      ]),
      [0.34, 0.4, 0.26],
    );
  }
  addParagraph(`Toll-free legal support: ${hotlineNumber}`, {
    fontSize: 9,
    bold: true,
    color: COLORS.blue,
  });

  addSectionHeader("25", "NEGOTIATION SCRIPTS");
  result.negotiation_scripts.forEach((script, index) => {
    addParagraph(
      `Script ${index + 1}: ${script.clause_reference} (Difficulty ${script.difficulty}/3)`,
      { fontSize: 9, bold: true, color: COLORS.slate },
    );
    addParagraph(`Problem: ${script.problem}`, { fontSize: 8.6 });
    addParagraph(`What to say: ${script.what_to_say}`, {
      fontSize: 8.6,
      color: COLORS.subInk,
    });
    addParagraph(`Revised clause: ${script.revised_clause}`, {
      fontSize: 8.5,
      color: COLORS.subInk,
    });
    addParagraph(`Backup response: ${script.backup_response}`, {
      fontSize: 8.5,
      color: COLORS.subInk,
    });
  });

  addSectionHeader("30", "DECISION FRAMEWORK");
  drawTable(
    ["Option", "When to choose", "Expected Outcome"],
    [
      [
        "A. SIGN WITH CHANGES",
        "Only when critical red clauses are edited and written in final document",
        "Balanced risk and better enforceability",
      ],
      [
        "B. NEGOTIATE FIRST",
        `Use ${metrics.clausesToNegotiate} priority clauses with scripts in Section 25`,
        `Potential savings: ${formatCurrency(metrics.moneySaveable)}`,
      ],
      [
        "C. WALK AWAY",
        "If other party refuses changes, pressures immediate signing, or withholds signed copies",
        "Avoid high-cost legal and financial traps",
      ],
    ],
    [0.22, 0.46, 0.32],
  );
  result.verdict.questions_to_ask.forEach((question, index) => {
    addParagraph(`${index + 1}. ${question}`, { fontSize: 8.7 });
  });

  addSectionHeader("35", "FINAL SUMMARY");
  ensureSpace(58);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(COLORS.line[0], COLORS.line[1], COLORS.line[2]);
  doc.roundedRect(PAGE_MARGIN, y, contentWidth, 54, 2, 2, "FD");

  const summaryLines = [
    `Fairness Score: ${Math.round(result.fairness_score)}/100`,
    `Power Balance: You ${result.power_balance.user_percentage}% vs Other ${result.power_balance.other_party_percentage}%`,
    `Trap Score: ${metrics.trapScore}/10`,
    `Financial Exposure: ${formatCurrency(metrics.financialExposure)}`,
    `Trust Score: ${metrics.trustScore}/100`,
    `Risk Level: ${metrics.riskLevel}`,
    `Legal Compliance: ${metrics.lawsViolated} of ${metrics.totalLaws} laws violated`,
    `Negotiation Strength: ${metrics.negotiationConfidence}/100`,
    `Vulnerability: ${metrics.vulnerability}/10`,
    `Red Flags: ${result.red_flags.length}, Clauses to Negotiate: ${metrics.clausesToNegotiate}`,
    `Contradictions: ${metrics.contradictions}, Chain Reactions: ${metrics.chainReactions}, Silent Rights: ${metrics.silentRights}`,
    `Money Saveable: ${formatCurrency(metrics.moneySaveable)} | 3-Year Total: ${formatCurrency(metrics.projectionTotal)}`,
  ];

  let summaryY = y + 6;
  summaryLines.forEach((line, idx) => {
    doc.setFont("helvetica", idx === 0 ? "bold" : "normal");
    doc.setFontSize(9);
    setTextColor(COLORS.ink);
    doc.text(line, PAGE_MARGIN + 3, summaryY);
    summaryY += 4;
  });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  setTextColor(
    result.verdict.should_sign === "NO"
      ? COLORS.red
      : result.verdict.should_sign === "MAYBE"
        ? COLORS.yellow
        : COLORS.green,
  );
  doc.text(`VERDICT: ${verdictText}`, PAGE_MARGIN + 3, y + 50);
  y += 58;

  ensureSpace(18);
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(PAGE_MARGIN, y - 1, contentWidth, 12, 1.5, 1.5, "F");
  addParagraph(
    "Final Disclaimer: This report is generated by LegalEase AI for educational use. It does not replace legal counsel and may contain omissions. Consult a licensed lawyer before decisions.",
    { fontSize: 8.4, color: [120, 53, 15], bold: true },
  );

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setTextColor(COLORS.subInk);
    doc.text(`Reference ${referenceCode}`, PAGE_MARGIN, pageHeight - 6);
    doc.text(
      `Page ${page}/${totalPages}`,
      pageWidth - PAGE_MARGIN,
      pageHeight - 6,
      {
        align: "right",
      },
    );
  }

  doc.save("LegalEase-Analysis-Report.pdf");
}
