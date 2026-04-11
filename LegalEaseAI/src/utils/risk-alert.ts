export interface ExecutiveMetric {
  label: string;
  value: string;
}

export interface RiskEscalation {
  shouldEscalate: boolean;
  severity: "normal" | "watch" | "high";
  reasons: string[];
}

interface RiskInput {
  fairness_score: number;
  power_balance: {
    user_percentage: number;
    other_party_percentage: number;
  };
  red_flags: unknown[];
  hidden_terms: Array<{ risk_level: string }>;
  missing_clauses: unknown[];
  critical_dates: Array<{ priority: string }>;
  verdict: {
    should_sign: "YES" | "NO" | "MAYBE";
  };
}

export function getExecutiveMetrics(result: RiskInput): ExecutiveMetric[] {
  const imbalance = Math.max(
    0,
    result.power_balance.other_party_percentage -
      result.power_balance.user_percentage,
  );

  return [
    {
      label: "Fairness Score",
      value: `${Math.round(result.fairness_score)}/100`,
    },
    {
      label: "Power Split",
      value: `You ${result.power_balance.user_percentage}% / Other ${result.power_balance.other_party_percentage}%`,
    },
    { label: "Risk Flags", value: `${result.red_flags.length}` },
    { label: "Hidden Terms", value: `${result.hidden_terms.length}` },
    { label: "Missing Clauses", value: `${result.missing_clauses.length}` },
    { label: "Critical Dates", value: `${result.critical_dates.length}` },
    { label: "Imbalance Gap", value: `${Math.round(imbalance)}%` },
    {
      label: "Decision",
      value:
        result.verdict.should_sign === "YES"
          ? "Sign"
          : result.verdict.should_sign === "NO"
            ? "Do Not Sign"
            : "Negotiate",
    },
  ];
}

export function getRiskEscalation(result: RiskInput): RiskEscalation {
  const reasons: string[] = [];

  const fairness = result.fairness_score;
  const powerGap =
    result.power_balance.other_party_percentage -
    result.power_balance.user_percentage;
  const highRiskTerms = result.hidden_terms.filter(
    (t) => t.risk_level === "HIGH",
  ).length;
  const criticalDeadlines = result.critical_dates.filter(
    (d) => d.priority === "CRITICAL",
  ).length;

  if (fairness <= 35) {
    reasons.push(
      `Fairness score is critically low (${Math.round(fairness)}/100).`,
    );
  }

  if (powerGap >= 40) {
    reasons.push(
      `Power balance is heavily skewed (${Math.round(powerGap)}% gap).`,
    );
  }

  if (result.red_flags.length >= 3) {
    reasons.push(`${result.red_flags.length} red-flag clauses detected.`);
  }

  if (highRiskTerms >= 2) {
    reasons.push(`${highRiskTerms} high-risk hidden terms detected.`);
  }

  if (criticalDeadlines >= 2) {
    reasons.push(
      `${criticalDeadlines} critical deadlines require urgent attention.`,
    );
  }

  const shouldEscalate =
    fairness <= 35 ||
    result.verdict.should_sign === "NO" ||
    reasons.length >= 2;

  const severity: RiskEscalation["severity"] = shouldEscalate
    ? fairness <= 25 || powerGap >= 55 || result.red_flags.length >= 5
      ? "high"
      : "watch"
    : "normal";

  return {
    shouldEscalate,
    severity,
    reasons,
  };
}
