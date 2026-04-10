"use client";

import { Scale } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { AnalysisResult } from '@/lib/types';

interface PowerBalanceMeterProps {
  powerBalance: AnalysisResult['power_balance'];
}

const categoryLabels: Record<string, string> = {
  termination_rights: 'Termination Rights',
  financial_terms: 'Financial Terms',
  liability: 'Liability & Protection',
  flexibility: 'Flexibility',
  dispute_resolution: 'Dispute Resolution',
};

export function PowerBalanceMeter({ powerBalance }: PowerBalanceMeterProps) {
  const { user_percentage, other_party_percentage, verdict, explanation, categories } = powerBalance;

  const getVerdictColor = () => {
    if (verdict === 'BALANCED') return 'bg-success/10 text-success';
    if (verdict === 'SLIGHTLY IMBALANCED') return 'bg-warning/20 text-warning-foreground';
    return 'bg-danger/10 text-danger';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-primary" />
          Power Balance Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Balance Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">You: {user_percentage}%</span>
            <span className="font-medium">Other Party: {other_party_percentage}%</span>
          </div>
          <div className="h-6 bg-muted rounded-full overflow-hidden flex">
            <div 
              className="bg-primary h-full flex items-center justify-center text-xs font-medium text-primary-foreground transition-all duration-1000"
              style={{ width: `${user_percentage}%` }}
            >
              {user_percentage > 15 && `${user_percentage}%`}
            </div>
            <div 
              className="bg-muted-foreground/40 h-full flex items-center justify-center text-xs font-medium text-foreground transition-all duration-1000"
              style={{ width: `${other_party_percentage}%` }}
            >
              {other_party_percentage > 15 && `${other_party_percentage}%`}
            </div>
          </div>
        </div>

        {/* Verdict Badge */}
        <div className="flex justify-center">
          <Badge variant="secondary" className={getVerdictColor()}>
            {verdict}
          </Badge>
        </div>

        {/* Explanation */}
        <p className="text-sm text-muted-foreground">{explanation}</p>

        {/* Category Breakdown */}
        <Accordion type="single" collapsible>
          <AccordionItem value="categories">
            <AccordionTrigger className="text-sm font-medium">
              View Category Breakdown
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pt-2">
                {Object.entries(categories).map(([key, value]) => (
                  <div key={key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">
                        {categoryLabels[key] || key}
                      </span>
                      <span className="font-mono text-xs">
                        {value.user} / {value.other}
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden flex">
                      <div 
                        className="bg-primary h-full transition-all duration-500"
                        style={{ width: `${value.user}%` }}
                      />
                      <div 
                        className="bg-muted-foreground/30 h-full transition-all duration-500"
                        style={{ width: `${value.other}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
