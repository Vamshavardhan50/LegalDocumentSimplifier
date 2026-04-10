"use client";

import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, ListChecks, Gavel } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { AnalysisResult } from '@/lib/types';

interface FinalRecommendationsProps {
  verdict: AnalysisResult['verdict'];
}

export function FinalRecommendations({ verdict }: FinalRecommendationsProps) {
  const getVerdictConfig = () => {
    switch (verdict.should_sign) {
      case 'YES':
        return {
          icon: CheckCircle2,
          text: 'Yes, you can sign this document',
          color: 'text-success',
          bg: 'bg-success/10 border-success/30',
        };
      case 'MAYBE':
        return {
          icon: AlertTriangle,
          text: 'Maybe, with conditions',
          color: 'text-warning-foreground',
          bg: 'bg-warning/10 border-warning/30',
        };
      case 'NO':
        return {
          icon: XCircle,
          text: 'No, do not sign without changes',
          color: 'text-danger',
          bg: 'bg-danger/10 border-danger/30',
        };
    }
  };

  const config = getVerdictConfig();
  const VerdictIcon = config.icon;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-primary" />
          Final Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Should Sign Decision */}
        <div className={cn("rounded-lg border-2 p-4", config.bg)}>
          <div className="flex items-center gap-3">
            <VerdictIcon className={cn("h-8 w-8", config.color)} />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Should you sign?</p>
              <p className={cn("text-lg font-bold", config.color)}>{config.text}</p>
            </div>
          </div>
          
          {/* Conditions for MAYBE */}
          {verdict.should_sign === 'MAYBE' && verdict.conditions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-warning/30">
              <p className="text-sm font-medium text-foreground mb-2">Only if:</p>
              <ul className="space-y-1">
                {verdict.conditions.map((condition, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-warning-foreground mt-0.5">•</span>
                    {condition}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Top Changes */}
        {verdict.top_changes.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-3">
              Top Changes to Request
            </h4>
            <div className="space-y-2">
              {verdict.top_changes.map((change, index) => (
                <div 
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border"
                >
                  <Badge variant="outline" className="shrink-0 font-mono">
                    {index + 1}
                  </Badge>
                  <p className="text-sm text-muted-foreground">{change}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Questions to Ask */}
        {verdict.questions_to_ask.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              Questions to Ask the Other Party
            </h4>
            <div className="grid gap-2 sm:grid-cols-2">
              {verdict.questions_to_ask.map((question, index) => (
                <div 
                  key={index}
                  className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm"
                >
                  <span className="text-primary font-medium mr-2">Q{index + 1}:</span>
                  <span className="text-muted-foreground">{question}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* When to Get a Lawyer */}
        {verdict.when_to_lawyer && (
          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Gavel className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">When to Consult a Lawyer</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {verdict.when_to_lawyer}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
