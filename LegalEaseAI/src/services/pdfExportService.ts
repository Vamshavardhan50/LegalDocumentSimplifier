import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { AnalysisResult, DocumentInput } from "../../../lib/types";

const DEFAULT_FILE_NAME = "LegalEase-Analysis-Report (1).pdf";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function riskColor(riskRating: "GREEN" | "YELLOW" | "RED"): string {
  if (riskRating === "RED") {
    return "#b91c1c";
  }
  if (riskRating === "YELLOW") {
    return "#d97706";
  }
  return "#15803d";
}

function buildReference(input?: DocumentInput | null): string {
  const now = new Date();
  const year = now.getFullYear();
  const datePart = `${String(now.getDate()).padStart(2, "0")}${String(
    now.getMonth() + 1,
  ).padStart(2, "0")}`;
  const cityCode = (input?.location ?? "GEN")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  const docCode = (input?.documentType ?? "DOC")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  const random = String(Math.floor(1000 + Math.random() * 9000));
  return `LEA-${year}-${cityCode}-${datePart}-${docCode}-${random}`;
}

function buildHtml(
  result: AnalysisResult,
  input?: DocumentInput | null,
): string {
  const fairness = Math.round(result.fairness_score);
  const trustScore = Math.max(
    0,
    Math.min(
      100,
      fairness - result.red_flags.length * 4 + result.hidden_terms.length,
    ),
  );
  const reference = buildReference(input);
  const generatedAt = new Date().toLocaleString();
  const parties =
    result.document_overview.parties.length > 0
      ? result.document_overview.parties.map(escapeHtml).join(", ")
      : "Not clearly extracted";

  const clauseRows = result.clauses
    .slice(0, 12)
    .map((clause) => {
      return `<tr>
        <td>${escapeHtml(clause.number)}</td>
        <td>${escapeHtml(clause.heading)}</td>
        <td><span style="color:${riskColor(clause.risk_rating)};font-weight:700;">${escapeHtml(clause.risk_rating)}</span></td>
        <td>${escapeHtml(clause.risk_reason)}</td>
      </tr>`;
    })
    .join("");

  const redFlags =
    result.red_flags.length === 0
      ? "<li>No major red flags detected.</li>"
      : result.red_flags
          .slice(0, 8)
          .map(
            (flag) =>
              `<li><strong>${escapeHtml(flag.clause_reference)}:</strong> ${escapeHtml(flag.problem)}<br/><span style="color:#475569;">${escapeHtml(flag.why_risky)}</span></li>`,
          )
          .join("");

  const scripts =
    result.negotiation_scripts.length === 0
      ? "<li>No negotiation scripts generated.</li>"
      : result.negotiation_scripts
          .slice(0, 6)
          .map(
            (script) =>
              `<li><strong>${escapeHtml(script.clause_reference)}:</strong> ${escapeHtml(script.what_to_say)}</li>`,
          )
          .join("");

  const verdictText =
    result.verdict.should_sign === "NO"
      ? "DO NOT SIGN"
      : result.verdict.should_sign === "MAYBE"
        ? "NEGOTIATE FIRST"
        : "SAFE TO SIGN";

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: Arial, sans-serif; color: #0f172a; margin: 26px; }
      .header { background: #0f2f6d; color: white; padding: 18px; border-radius: 10px; }
      .title { margin: 0; font-size: 20px; font-weight: 700; }
      .sub { margin-top: 6px; font-size: 12px; opacity: 0.95; }
      .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
      .card { border: 1px solid #dbeafe; border-radius: 8px; padding: 10px; background: #f8fafc; }
      .label { font-size: 11px; color: #334155; font-weight: 700; }
      .value { font-size: 16px; color: #0f172a; font-weight: 700; margin-top: 4px; }
      .section { margin-top: 18px; }
      .section h2 { font-size: 15px; margin: 0 0 8px 0; color: #1d4ed8; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      th, td { border: 1px solid #e2e8f0; padding: 8px; vertical-align: top; }
      th { background: #eff6ff; text-align: left; }
      ul { padding-left: 18px; }
      li { margin-bottom: 8px; font-size: 11px; line-height: 1.45; }
      .note { margin-top: 18px; padding: 10px; border-radius: 8px; background: #fef9c3; color: #854d0e; font-size: 10px; }
    </style>
  </head>
  <body>
    <div class="header">
      <p class="title">LegalEase Analysis Report</p>
      <p class="sub">Reference: ${escapeHtml(reference)}</p>
      <p class="sub">Generated: ${escapeHtml(generatedAt)}</p>
      <p class="sub">Document: ${escapeHtml(input?.documentType ?? result.document_overview.type)}</p>
      <p class="sub">Location: ${escapeHtml(input?.location ?? "Not specified")}</p>
      <p class="sub">Parties: ${parties}</p>
    </div>

    <div class="section">
      <h2>Executive Dashboard</h2>
      <div class="grid">
        <div class="card"><div class="label">Fairness Score</div><div class="value">${fairness}/100</div></div>
        <div class="card"><div class="label">Power Balance</div><div class="value">You ${result.power_balance.user_percentage}%</div></div>
        <div class="card"><div class="label">Trust Score</div><div class="value">${trustScore}/100</div></div>
        <div class="card"><div class="label">Red Flags</div><div class="value">${result.red_flags.length}</div></div>
        <div class="card"><div class="label">Hidden Terms</div><div class="value">${result.hidden_terms.length}</div></div>
        <div class="card"><div class="label">Verdict</div><div class="value">${escapeHtml(verdictText)}</div></div>
      </div>
    </div>

    <div class="section">
      <h2>Clause Summary</h2>
      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>Clause</th>
            <th>Risk</th>
            <th>Reason</th>
          </tr>
        </thead>
        <tbody>
          ${clauseRows}
        </tbody>
      </table>
    </div>

    <div class="section">
      <h2>Red Flags</h2>
      <ul>${redFlags}</ul>
    </div>

    <div class="section">
      <h2>Negotiation Scripts</h2>
      <ul>${scripts}</ul>
    </div>

    <div class="section">
      <h2>Top Changes To Request</h2>
      <ul>
        ${result.verdict.top_changes
          .slice(0, 8)
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("")}
      </ul>
    </div>

    <div class="note">
      DISCLAIMER: This is AI-generated educational information, not legal advice.
      Consult a qualified lawyer before making legal decisions.
    </div>
  </body>
</html>`;
}

export async function createAnalysisPdf(
  result: AnalysisResult,
  input?: DocumentInput | null,
  fileName: string = DEFAULT_FILE_NAME,
): Promise<{ fileUri: string; fileName: string }> {
  const html = buildHtml(result, input);
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  const baseDir = FileSystem.documentDirectory ?? FileSystem.cacheDirectory;
  if (!baseDir) {
    throw new Error("No writable directory available for PDF export");
  }

  const targetUri = `${baseDir}${fileName}`;

  const existing = await FileSystem.getInfoAsync(targetUri);
  if (existing.exists) {
    await FileSystem.deleteAsync(targetUri, { idempotent: true });
  }

  await FileSystem.copyAsync({
    from: uri,
    to: targetUri,
  });

  return { fileUri: targetUri, fileName };
}

export async function shareAnalysisPdf(
  result: AnalysisResult,
  input?: DocumentInput | null,
  fileName: string = DEFAULT_FILE_NAME,
): Promise<{ fileUri: string; fileName: string }> {
  const exported = await createAnalysisPdf(result, input, fileName);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(exported.fileUri, {
      mimeType: "application/pdf",
      UTI: "com.adobe.pdf",
      dialogTitle: exported.fileName,
    });
  }

  return exported;
}
