"use client";

import { useState } from 'react';
import { 
  XCircle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Lightbulb,
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface ClauseTemplate {
  category: string;
  yourClause: string;
  fairClause: string;
  deviationScore: number;
  severity: "low" | "medium" | "high";
  tip: string;
}

const INDUSTRY_TEMPLATES: ClauseTemplate[] = [
  {
    category: "Notice Period (Termination)",
    yourClause: "Either party may terminate this agreement with 7 days notice.",
    fairClause: "Either party may terminate this agreement with 30 days written notice.",
    deviationScore: 76,
    severity: "high",
    tip: 'Industry standard is 30 days. Your clause gives 76% less notice — demand "30 days" before signing.',
  },
  {
    category: "Rent Increase Cap",
    yourClause: "Landlord may increase rent at any time at their sole discretion.",
    fairClause: "Rent may not increase more than 10% per year with 60 days written notice.",
    deviationScore: 95,
    severity: "high",
    tip: "Uncapped rent hikes are flagged as predatory. Karnataka Rent Control Act limits increases to ≤10%/year.",
  },
  {
    category: "Security Deposit Refund",
    yourClause: "Security deposit will be refunded within 90 days of vacation.",
    fairClause: "Security deposit will be refunded within 21 days of vacation with itemized deductions.",
    deviationScore: 71,
    severity: "high",
    tip: "90 days is 4× the fair standard. Most tenant laws require return within 21–30 days.",
  },
];

export default function ClauseBattlePage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const selectedTemplate = INDUSTRY_TEMPLATES.find(
    (t) => t.category === selectedCategory
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-500 bg-red-500/10';
      case 'medium': return 'text-amber-500 bg-amber-500/10';
      default: return 'text-emerald-500 bg-emerald-500/10';
    }
  };

  const getProgressBarColor = (score: number) => {
    if (score >= 70) return 'bg-red-500';
    if (score >= 40) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary/5 border-b py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <Badge variant="outline" className="mb-4 border-primary text-primary">
            ⚔️ INNOVATION 1
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Clause Battle
          </h1>
          <p className="mt-4 text-xl text-muted-foreground max-w-2xl">
            Compare your contract clauses against industry-fair standards. 
            Visualize the gap and gain leverage in your negotiations.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-12 grid lg:grid-cols-3 gap-8">
        {/* Sidebar categories */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-lg font-semibold mb-4">Common Clause Categories</h2>
          {INDUSTRY_TEMPLATES.map((t) => (
            <button
              key={t.category}
              onClick={() => setSelectedCategory(t.category)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                selectedCategory === t.category 
                ? 'border-primary bg-primary/5 shadow-md' 
                : 'border-border hover:border-primary/50 bg-card'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{t.category}</span>
                <Badge className={getSeverityColor(t.severity)}>
                  {t.severity.toUpperCase()} RISK
                </Badge>
              </div>
            </button>
          ))}
        </div>

        {/* Battle Arena */}
        <div className="lg:col-span-2 space-y-6">
          {selectedTemplate ? (
            <Card className="border-2 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="bg-muted/50 border-b">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-2xl">{selectedTemplate.category}</CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-red-500">
                      -{selectedTemplate.deviationScore}% Deviation
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-8">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Fairness Gap</span>
                      <span className={selectedTemplate.deviationScore > 50 ? 'text-red-500' : 'text-emerald-500'}>
                        {selectedTemplate.deviationScore}% Worse than Standard
                      </span>
                    </div>
                    <Progress value={selectedTemplate.deviationScore} className="h-3" />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-foreground text-background font-black text-xs shadow-lg">
                      VS
                    </div>
                    
                    <div className="p-6 rounded-2xl bg-red-500/5 border border-red-200 space-y-4">
                      <div className="flex items-center gap-2 text-red-600 font-bold text-sm uppercase tracking-wider">
                        <XCircle className="h-4 w-4" />
                        Your Clause
                      </div>
                      <p className="text-foreground leading-relaxed italic">
                        "{selectedTemplate.yourClause}"
                      </p>
                    </div>

                    <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-200 space-y-4">
                      <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm uppercase tracking-wider">
                        <CheckCircle2 className="h-4 w-4" />
                        Fair Standard
                      </div>
                      <p className="text-foreground leading-relaxed">
                        "{selectedTemplate.fairClause}"
                      </p>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-200 flex gap-4">
                    <div className="shrink-0 rounded-lg bg-amber-500/10 p-2 h-fit">
                      <Lightbulb className="h-5 w-5 text-amber-600" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-amber-900 text-sm italic">Negotiator Tip</p>
                      <p className="text-amber-800 text-sm leading-relaxed">
                        {selectedTemplate.tip}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <Button className="flex-1 gap-2 h-12 text-lg">
                      <MessageSquare className="h-5 w-5" />
                      Practice Negotiation
                    </Button>
                    <Button variant="outline" className="flex-1 gap-2 h-12 text-lg">
                      Copy Legal Counter
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="h-[400px] flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/20 text-center p-8 bg-muted/5">
              <Sparkles className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-xl font-semibold text-muted-foreground">Select a category to start the battle</h3>
              <p className="text-muted-foreground max-w-sm mt-2">
                Choose a clause category from the left to see how your contract compares to industry benchmarks.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
