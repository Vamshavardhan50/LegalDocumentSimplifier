# LegalEase AI

LegalEase AI is a dual-platform legal document analysis product (Web + Android) that converts dense legal text into plain-language explanations, risk scoring, negotiation scripts, and downloadable visual reports.

The project is built as a single repository with:

- Next.js web app and API backend
- Expo React Native Android app
- Shared legal analysis types and report logic

---

## Product Highlights

- Cloud legal analysis via Groq-backed API
- Android analysis modes: AUTO, LOCAL, CLOUD
- Clause-by-clause risk labeling (GREEN, YELLOW, RED)
- Fairness score and power-balance visualization
- Financial exposure estimation and scenario modeling
- Negotiation scripts and rights awareness guidance
- Enhanced PDF export with scorecards, bars, tables, and sectioned visual layout

---

## Repository Layout

```text
.
|-- app/                     # Next.js App Router pages and API routes
|-- components/              # Shared web UI and result widgets
|-- lib/                     # Shared types, context, PDF generator, risk logic
|-- LegalEaseAI/             # Expo React Native app
|   |-- src/screens/
|   |-- src/services/
|   |-- src/navigation/
|   |-- src/utils/
|   `-- app.json
|-- public/
|-- styles/
`-- README.md
```

---

## Architecture Diagram

```mermaid
flowchart LR
	U[User: Web or Android] --> W[Next.js Web UI]
	U --> M[Expo Android App]

	W --> A[/POST /api/analyze/]
	M --> A

	A --> G[Groq LLM via AI SDK]
	G --> A

	A --> W
	A --> M

	W --> P[Visual PDF Generator\nlib/generate-pdf.ts]
	M --> P

	T[Shared Types\nlib/types.ts] --> W
	T --> M
	T --> A
	T --> P
```

---

## Tech Stack (Current)

Web:

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- shadcn-style component set

Mobile:

- Expo SDK 54
- React Native 0.81
- TypeScript
- React Navigation

AI and APIs:

- Groq via AI SDK in app/api/analyze/route.ts

Reporting:

- jsPDF based custom visual PDF renderer in lib/generate-pdf.ts

---

## Prerequisites

- Node.js 20+
- npm 10+
- Android phone with Expo Go (recommended for testing)
- Same Wi-Fi network for laptop and phone when using cloud API from mobile

---

## Environment Setup

Create these files locally (do not commit secrets).

Root environment file (.env.local preferred):

```env
GROQ_API_KEY=your_groq_key_here
NEXT_PUBLIC_LEGALEASE_TOLL_FREE=1800-11-4000
```

Mobile environment file at LegalEaseAI/.env:

```env
EXPO_PUBLIC_ANALYZE_API_URL=http://YOUR_LAPTOP_LAN_IP:3000/api/analyze
EXPO_PUBLIC_ANALYZE_PORTS=3000,3001
EXPO_PUBLIC_LOCAL_LLM_ENDPOINT=http://127.0.0.1:8080/v1/chat/completions
EXPO_PUBLIC_LOCAL_LLM_MODEL=gemma-local
EXPO_PUBLIC_LEGALEASE_TOLL_FREE=1800-11-4000
```

Important:

- Use your laptop LAN IP for EXPO_PUBLIC_ANALYZE_API_URL when testing on a real phone.
- The mobile app auto-tries candidate ports from EXPO_PUBLIC_ANALYZE_PORTS.

---

## Install Dependencies

From project root:

```bash
npm install
npm --prefix LegalEaseAI install
```

---

## Run Web + Android Together

Terminal 1 (root, web API + web app):

```bash
npm run dev
```

Terminal 2 (root, Expo mobile server):

```bash
npm --prefix LegalEaseAI run start -- --port 8083 --clear
```

Then:

- Scan QR code with Expo Go on Android
- Open Analyze Document screen
- Choose analysis mode (AUTO or CLOUD recommended first)

---

## Windows PowerShell Quick Start

Use this full setup flow from project root:

```powershell
# 1) Install dependencies (root + mobile)
npm install
npm --prefix LegalEaseAI install

# 2) Start web API/server (Terminal 1)
npm run dev

# 3) Start Expo mobile server (Terminal 2)
npm --prefix LegalEaseAI run start -- --port 8083 --clear
```

If Android cloud calls fail, verify your laptop LAN IP and set mobile env:

```powershell
# Run in project root
Set-Location LegalEaseAI
@"
EXPO_PUBLIC_ANALYZE_API_URL=http://YOUR_LAPTOP_LAN_IP:3000/api/analyze
EXPO_PUBLIC_ANALYZE_PORTS=3000,3001
EXPO_PUBLIC_LOCAL_LLM_ENDPOINT=http://127.0.0.1:8080/v1/chat/completions
EXPO_PUBLIC_LOCAL_LLM_MODEL=gemma-local
EXPO_PUBLIC_LEGALEASE_TOLL_FREE=1800-11-4000
"@ | Set-Content .env
```

---

## Analysis Modes (Android)

- AUTO: Try local endpoint quickly, then cloud fallback
- LOCAL: Local endpoint only
- CLOUD: Cloud API only

Endpoint selection logic lives in LegalEaseAI/src/services/analysisService.ts.

---

## API Contract Examples

### Endpoint

- Method: POST
- Route: /api/analyze
- File: app/api/analyze/route.ts

### Request Example

```json
{
  "documentText": "This Rental Agreement is made between ...",
  "documentType": "Rental Agreement",
  "location": "Hyderabad, Telangana, India",
  "concern": "Lock-in period and deposit deductions",
  "isFirstTime": true
}
```

### Response Example (trimmed)

```json
{
  "document_overview": {
    "type": "Rental Agreement",
    "parties": ["Tenant: John Doe", "Landlord: XYZ Properties"],
    "dates": {
      "effective_date": "2026-04-01",
      "expiry_date": "2027-03-31",
      "duration": "12 months"
    },
    "governing_law": "Telangana, India",
    "purpose_simple": "This agreement allows the tenant to occupy the property for rent under specific payment and usage rules.",
    "total_clauses": 12
  },
  "fairness_score": 46,
  "power_balance": {
    "user_percentage": 37,
    "other_party_percentage": 63,
    "verdict": "HEAVILY IMBALANCED",
    "explanation": "Termination and financial terms are significantly one-sided.",
    "categories": {
      "termination_rights": { "user": 30, "other": 70 },
      "financial_terms": { "user": 35, "other": 65 },
      "liability": { "user": 28, "other": 72 },
      "flexibility": { "user": 40, "other": 60 },
      "dispute_resolution": { "user": 45, "other": 55 }
    }
  },
  "clauses": [
    {
      "number": "5",
      "heading": "Right of Entry",
      "original_text": "The landlord may enter at any time...",
      "plain_language": "The owner can enter too freely, reducing your privacy.",
      "risk_rating": "RED",
      "risk_reason": "No notice requirement is defined.",
      "impact": "Unexpected access can disrupt tenant safety and privacy."
    }
  ],
  "obligations": {
    "user": ["Pay rent by 5th", "Maintain property"],
    "other_party": ["Provide legal possession"],
    "imbalance_note": "User obligations are significantly higher than the other party."
  },
  "red_flags": [
    {
      "clause_reference": "Clause 5",
      "problem": "Landlord may enter at any time",
      "why_risky": "No prior notice requirement",
      "worst_case": "Repeated privacy violations with little recourse",
      "fair_alternative": "Landlord shall provide 24-hour prior notice except emergencies."
    }
  ],
  "hidden_terms": [],
  "missing_clauses": [],
  "critical_dates": [],
  "negotiation_scripts": [],
  "rights_awareness": {
    "key_rights": [],
    "applicable_laws": [],
    "common_violations": [],
    "what_to_do_if_violated": "Document issue, send written notice, escalate legally if unresolved.",
    "useful_contacts": []
  },
  "verdict": {
    "should_sign": "MAYBE",
    "conditions": ["Fix privacy clause", "Clarify deposit deduction terms"],
    "top_changes": ["Add notice period for entry"],
    "questions_to_ask": ["What is the exact entry notice policy?"],
    "when_to_lawyer": "Consult a lawyer before signing if red clauses remain unchanged."
  }
}
```

### Error Response Example

```json
{
  "error": "Analysis failed. Please try again."
}
```

---

## PDF Report Design

The export was redesigned for readability and decision support, with:

- Header and reference metadata
- Executive scorecard tiles
- Risk distribution bars
- Power balance graph bar
- Clause tables and matrix sections
- Financial exposure table
- Scenario and projection bar visuals
- Final summary panel with key metrics

Main implementation:

- lib/generate-pdf.ts

---

## Common Troubleshooting

### 1) Analysis Failed: Cloud API unreachable

If Android shows Cloud API unreachable:

1. Ensure root server is running with npm run dev
2. Confirm phone and laptop are on same Wi-Fi
3. Set EXPO_PUBLIC_ANALYZE_API_URL to laptop LAN IP (not localhost)
4. Keep EXPO_PUBLIC_ANALYZE_PORTS as 3000,3001 to handle Next.js port drift
5. Restart Expo server with --clear

### 2) Next.js switches to port 3001

If port 3000 is occupied, Next may run on 3001. Mobile fallback now supports both 3000 and 3001 when EXPO_PUBLIC_ANALYZE_PORTS is configured.

### 3) Integrated browser MIME error for index.ts.bundle

Example:
"Refused to execute script ... MIME type application/json"

Usually indicates the Metro bundle request returned an error payload instead of JS. Fix by:

1. Restart Expo with cache clear
2. Ensure only one Expo server is active for the project
3. Verify bundling errors in Expo terminal are resolved
4. Prefer testing on real Expo Go device for end-to-end analysis flow

### 4) Metro cannot resolve imports outside app scope

If Expo fails to resolve shared files from outside LegalEaseAI, move mobile utilities into LegalEaseAI/src and import from there.

---

## Quality Checks

Web type check:

```bash
npx tsc --noEmit
```

Mobile type check:

```bash
npm --prefix LegalEaseAI exec tsc --noEmit
```

---

## Security Notes

- Never commit real API keys to git
- Use .env.local and LegalEaseAI/.env for local development
- Rotate keys immediately if exposed in history or screenshots

---

## Current Status and Next Expansion

Implemented now:

- Visual PDF framework with major report sections
- Endpoint diagnostics and cloud fallback improvements
- Mobile endpoint snapshot support for debugging

Planned next:

- Full literal mapping of all requested 35 report sections
- Deeper legal-research-backed sections (cases, region benchmarking, compliance matrix)
- Shared report schema extensions across API, web, mobile, and PDF layers

---

## Disclaimer

LegalEase AI provides educational analysis only.
It is not legal advice and does not create a lawyer-client relationship.
Consult a licensed legal professional before legal decisions.
