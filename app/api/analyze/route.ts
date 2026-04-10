import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import { createGroq } from '@ai-sdk/groq';

export const maxDuration = 60; // Allow up to 60 seconds for analysis

export async function POST(request: NextRequest) {
  try {
    const { documentText, documentType, location, concern, isFirstTime } = await request.json();

    if (!documentText || !documentType) {
      return NextResponse.json(
        { error: 'Missing required fields: documentText and documentType are required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GROQ_API_KEY is not configured. Please add it in Settings > Vars.' },
        { status: 500 }
      );
    }

    const groq = createGroq({ apiKey });

    // Truncate document if too long (context limits)
    const maxChars = 80000;
    const truncatedText = documentText.length > maxChars 
      ? documentText.slice(0, maxChars) + '\n\n[Document truncated due to length...]'
      : documentText;

    const prompt = `You are LegalEase AI, an expert legal document analyzer. Your job is to help everyday people understand complex legal documents by translating them into plain English, identifying risks, and providing actionable guidance.

IMPORTANT: You are NOT a lawyer and do NOT provide legal advice. You provide educational analysis only.

Analyze the following ${documentType} document for a user located in ${location || 'United States'}.

User's primary concern: ${concern || 'General review of the document'}
First time with this document type: ${isFirstTime ? 'Yes' : 'No'}

DOCUMENT TEXT:
${truncatedText}

Provide a comprehensive analysis in VALID JSON format (no markdown, no code blocks, just pure JSON) with these exact fields:

{
  "document_overview": {
    "type": "string - detected document type",
    "parties": ["array of all parties involved with their roles"],
    "dates": {
      "effective_date": "string or null",
      "expiry_date": "string or null",
      "duration": "string or null"
    },
    "governing_law": "string - jurisdiction mentioned",
    "purpose_simple": "2-3 sentences explaining purpose like talking to a friend",
    "total_clauses": "number"
  },
  "fairness_score": "number 0-100 - overall fairness rating",
  "power_balance": {
    "user_percentage": "number 0-100",
    "other_party_percentage": "number 0-100",
    "verdict": "BALANCED / SLIGHTLY IMBALANCED / MODERATELY IMBALANCED / HEAVILY IMBALANCED / DANGEROUSLY ONE-SIDED",
    "explanation": "string - why this balance exists",
    "categories": {
      "termination_rights": {"user": 0-100, "other": 0-100},
      "financial_terms": {"user": 0-100, "other": 0-100},
      "liability": {"user": 0-100, "other": 0-100},
      "flexibility": {"user": 0-100, "other": 0-100},
      "dispute_resolution": {"user": 0-100, "other": 0-100}
    }
  },
  "clauses": [
    {
      "number": "string - clause number or identifier",
      "heading": "string - clause title",
      "original_text": "string - exact text from document (brief excerpt if very long)",
      "plain_language": "string - explain what it REALLY means in everyday words",
      "risk_rating": "GREEN or YELLOW or RED",
      "risk_reason": "string - one sentence why you gave this rating",
      "impact": "string - what this means for the user (only if YELLOW or RED)"
    }
  ],
  "obligations": {
    "user": ["array of strings - everything user must do"],
    "other_party": ["array of strings - everything other party must do"],
    "imbalance_note": "string - note if significantly imbalanced"
  },
  "red_flags": [
    {
      "clause_reference": "string",
      "problem": "string - quote the problematic language",
      "why_risky": "string - plain explanation of the risk",
      "worst_case": "string - what's the worst that could happen",
      "fair_alternative": "string - suggested revised wording"
    }
  ],
  "hidden_terms": [
    {
      "type": "AUTO_RENEWAL / PENALTY / LIABILITY_WAIVER / NON_COMPETE / PRIVACY / UNILATERAL_MODIFICATION / ARBITRATION / etc",
      "clause_reference": "string",
      "what_it_means": "string - plain explanation",
      "risk_level": "HIGH / MEDIUM / LOW"
    }
  ],
  "missing_clauses": [
    {
      "what_is_missing": "string - name of missing clause",
      "why_it_matters": "string - risk created by absence",
      "suggested_addition": "string - wording that should be added"
    }
  ],
  "critical_dates": [
    {
      "date": "string - exact date or formula like 'Agreement Date + 30 days'",
      "event": "string - what happens",
      "action_required": "string - what user must do",
      "consequence": "string - what happens if missed",
      "priority": "CRITICAL or IMPORTANT or ROUTINE",
      "clause_reference": "string"
    }
  ],
  "negotiation_scripts": [
    {
      "clause_reference": "string",
      "problem": "string - brief quote",
      "what_to_say": "string - EXACT word-for-word script the user can say verbatim. Make it natural, polite but firm, confident",
      "revised_clause": "string - the actual rewritten fair clause",
      "difficulty": 1 or 2 or 3,
      "backup_response": "string - what to say if they refuse"
    }
  ],
  "rights_awareness": {
    "key_rights": [
      {
        "right": "string - the right",
        "law_reference": "string - which law/act grants this with section if possible",
        "example": "string - real world example of how this applies"
      }
    ],
    "applicable_laws": ["array of strings - relevant laws/acts with brief description"],
    "common_violations": ["array of strings - scams and violations to watch for"],
    "what_to_do_if_violated": "string - step by step guide",
    "useful_contacts": [
      {
        "organization": "string",
        "purpose": "string",
        "contact": "string - phone/website"
      }
    ]
  },
  "verdict": {
    "should_sign": "YES or NO or MAYBE",
    "conditions": ["array of strings - conditions if MAYBE"],
    "top_changes": ["array of 5 strings - most important changes to request"],
    "questions_to_ask": ["array of 10 strings - smart questions for other party"],
    "when_to_lawyer": "string - clear guidance on when professional help is needed"
  }
}

ANALYSIS GUIDELINES:
1. Be thorough - analyze EVERY clause
2. Use simple, conversational language (like explaining to a friend)
3. Be honest about risks - if something is unfair, say so clearly
4. Provide ACTIONABLE advice - users should know exactly what to do
5. Focus on empowerment, not fear
6. Assume the user is smart but unfamiliar with legal jargon
7. When referencing laws, use laws from the user's location: ${location || 'United States'}
8. If you identify criminal terms or immediate threats, flag prominently
9. Return ONLY valid JSON - no extra text, no markdown formatting
10. Make negotiation scripts sound natural and confident, not aggressive

Return ONLY the JSON object. No explanations before or after.`;

    const result = await generateText({
      model: groq('llama-3.3-70b-versatile'),
      prompt,
      maxOutputTokens: 8192,
      temperature: 0.4,
    });

    let text = result.text;

    // Clean up response (AI sometimes adds markdown)
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    // Try to find JSON in the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      text = jsonMatch[0];
    }

    // Parse JSON
    let analysis;
    try {
      analysis = JSON.parse(text);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Raw response:', text.slice(0, 500));
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json(analysis);

  } catch (error) {
    console.error('Analysis error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('API key') || error.message.includes('API_KEY') || error.message.includes('Unauthorized')) {
        return NextResponse.json(
          { error: 'GROQ_API_KEY is invalid or not configured. Please check your API key in Settings > Vars.' },
          { status: 500 }
        );
      }
      
      if (error.message.includes('quota') || error.message.includes('rate') || error.message.includes('429') || error.message.includes('Too Many Requests')) {
        return NextResponse.json(
          { error: 'API rate limit reached. Please wait a moment and try again.' },
          { status: 429 }
        );
      }

      if (error.message.includes('SAFETY') || error.message.includes('content')) {
        return NextResponse.json(
          { error: 'The document content could not be analyzed due to content filters. Please try a different document.' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Analysis failed. Please try again.' },
      { status: 500 }
    );
  }
}
