"use client";

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Scale } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { AnalysisResult } from '@/lib/types';

interface VerdictCardProps {
  result: AnalysisResult;
}

export function VerdictCard({ result }: VerdictCardProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const { fairness_score, power_balance, verdict } = result;

  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = fairness_score / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= fairness_score) {
        setAnimatedScore(fairness_score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [fairness_score]);

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-success';
    if (score >= 40) return 'text-warning-foreground';
    return 'text-danger';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 70) return 'bg-success/10 border-success/30';
    if (score >= 40) return 'bg-warning/20 border-warning/30';
    return 'bg-danger/10 border-danger/30';
  };

  const getVerdictConfig = () => {
    switch (verdict.should_sign) {
      case 'YES':
        return {
          icon: CheckCircle2,
          text: 'SAFE TO SIGN',
          color: 'text-success',
          bg: 'bg-success/10',
        };
      case 'MAYBE':
        return {
          icon: AlertTriangle,
          text: 'SIGN WITH CAUTION',
          color: 'text-warning-foreground',
          bg: 'bg-warning/20',
        };
      case 'NO':
        return {
          icon: XCircle,
          text: 'DO NOT SIGN WITHOUT CHANGES',
          color: 'text-danger',
          bg: 'bg-danger/10',
        };
    }
  };

  const verdictConfig = getVerdictConfig();
  const VerdictIcon = verdictConfig.icon;

  // Get top 3 concerns from red flags or missing clauses
  const topConcerns = [
    ...result.red_flags.slice(0, 2).map(rf => rf.why_risky),
    ...result.missing_clauses.slice(0, 1).map(mc => `Missing: ${mc.what_is_missing}`),
  ].slice(0, 3);

  return (
    <Card className={cn("border-2", getScoreBgColor(fairness_score))}>
      <CardContent className="p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-[1fr_auto_1fr]">
          {/* Fairness Score */}
          <div className="text-center md:text-left">
            <p className="text-sm font-medium text-muted-foreground mb-2">
              Overall Fairness Score
            </p>
            <div className={cn("text-5xl sm:text-6xl font-bold", getScoreColor(fairness_score))}>
              {animatedScore}
              <span className="text-2xl text-muted-foreground">/100</span>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px bg-border" />

          {/* Power Balance */}
          <div className="text-center md:text-left">
            <p className="text-sm font-medium text-muted-foreground mb-2">
              Power Balance
            </p>
            <div className="flex items-center gap-3">
              <Scale className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-1">
                  <span>You: {power_balance.user_percentage}%</span>
                  <span>Other: {power_balance.other_party_percentage}%</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden flex">
                  <div 
                    className="bg-primary h-full transition-all duration-1000"
                    style={{ width: `${power_balance.user_percentage}%` }}
                  />
                  <div 
                    className="bg-muted-foreground/30 h-full transition-all duration-1000"
                    style={{ width: `${power_balance.other_party_percentage}%` }}
                  />
                </div>
              </div>
            </div>
            <Badge variant="outline" className="mt-2">
              {power_balance.verdict}
            </Badge>
          </div>
        </div>

        {/* Quick Verdict */}
        <div className={cn("mt-6 rounded-lg p-4 flex items-center gap-3", verdictConfig.bg)}>
          <VerdictIcon className={cn("h-8 w-8 shrink-0", verdictConfig.color)} />
          <div>
            <p className={cn("font-bold text-lg", verdictConfig.color)}>
              {verdictConfig.text}
            </p>
            {verdict.should_sign === 'MAYBE' && verdict.conditions.length > 0 && (
              <p className="text-sm text-muted-foreground mt-1">
                Conditions: {verdict.conditions[0]}
              </p>
            )}
          </div>
        </div>

        {/* Top Concerns */}
        {topConcerns.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">
              Key Concerns
            </p>
            <ul className="space-y-1.5">
              {topConcerns.map((concern, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <span className="text-danger mt-0.5">•</span>
                  <span>{concern}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
