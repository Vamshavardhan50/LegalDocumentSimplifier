export interface DocumentInput {
  documentText: string;
  documentType: DocumentType;
  location: string;
  concern: string;
  isFirstTime: boolean;
}

export type DocumentType = 
  | 'Rental Agreement'
  | 'Employment Contract'
  | 'Loan Agreement'
  | 'NDA'
  | 'Terms & Conditions'
  | 'Freelancer Contract'
  | 'Other';

export interface AnalysisResult {
  document_overview: {
    type: string;
    parties: string[];
    dates: {
      effective_date: string | null;
      expiry_date: string | null;
      duration: string | null;
    };
    governing_law: string;
    purpose_simple: string;
    total_clauses: number;
  };
  fairness_score: number;
  power_balance: {
    user_percentage: number;
    other_party_percentage: number;
    verdict: 'BALANCED' | 'SLIGHTLY IMBALANCED' | 'MODERATELY IMBALANCED' | 'HEAVILY IMBALANCED' | 'DANGEROUSLY ONE-SIDED';
    explanation: string;
    categories: {
      termination_rights: { user: number; other: number };
      financial_terms: { user: number; other: number };
      liability: { user: number; other: number };
      flexibility: { user: number; other: number };
      dispute_resolution: { user: number; other: number };
    };
  };
  clauses: Clause[];
  obligations: {
    user: string[];
    other_party: string[];
    imbalance_note: string;
  };
  red_flags: RedFlag[];
  hidden_terms: HiddenTerm[];
  missing_clauses: MissingClause[];
  critical_dates: CriticalDate[];
  negotiation_scripts: NegotiationScript[];
  rights_awareness: {
    key_rights: KeyRight[];
    applicable_laws: string[];
    common_violations: string[];
    what_to_do_if_violated: string;
    useful_contacts: UsefulContact[];
  };
  verdict: {
    should_sign: 'YES' | 'NO' | 'MAYBE';
    conditions: string[];
    top_changes: string[];
    questions_to_ask: string[];
    when_to_lawyer: string;
  };
}

export interface Clause {
  number: string;
  heading: string;
  original_text: string;
  plain_language: string;
  risk_rating: 'GREEN' | 'YELLOW' | 'RED';
  risk_reason: string;
  impact?: string;
}

export interface RedFlag {
  clause_reference: string;
  problem: string;
  why_risky: string;
  worst_case: string;
  fair_alternative: string;
}

export interface HiddenTerm {
  type: string;
  clause_reference: string;
  what_it_means: string;
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface MissingClause {
  what_is_missing: string;
  why_it_matters: string;
  suggested_addition: string;
}

export interface CriticalDate {
  date: string;
  event: string;
  action_required: string;
  consequence: string;
  priority: 'CRITICAL' | 'IMPORTANT' | 'ROUTINE';
  clause_reference: string;
}

export interface NegotiationScript {
  clause_reference: string;
  problem: string;
  what_to_say: string;
  revised_clause: string;
  difficulty: 1 | 2 | 3;
  backup_response: string;
}

export interface KeyRight {
  right: string;
  law_reference: string;
  example: string;
}

export interface UsefulContact {
  organization: string;
  purpose: string;
  contact: string;
}
