"use client";

import { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Clause } from '@/lib/types';

interface ClauseCardProps {
  clause: Clause;
}

export function ClauseCard({ clause }: ClauseCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getRiskConfig = (rating: string) => {
    switch (rating) {
      case 'GREEN':
        return {
          icon: CheckCircle2,
          color: 'text-success',
          bg: 'bg-success/10',
          border: 'border-l-success',
          badge: 'Safe',
        };
      case 'YELLOW':
        return {
          icon: AlertTriangle,
          color: 'text-warning-foreground',
          bg: 'bg-warning/20',
          border: 'border-l-warning',
          badge: 'Caution',
        };
      case 'RED':
        return {
          icon: XCircle,
          color: 'text-danger',
          bg: 'bg-danger/10',
          border: 'border-l-danger',
          badge: 'Danger',
        };
      default:
        return {
          icon: CheckCircle2,
          color: 'text-muted-foreground',
          bg: 'bg-muted',
          border: 'border-l-muted',
          badge: 'Unknown',
        };
    }
  };

  const config = getRiskConfig(clause.risk_rating);
  const RiskIcon = config.icon;

  return (
    <Card className={cn("border-l-4", config.border)}>
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <RiskIcon className={cn("h-5 w-5 mt-0.5 shrink-0", config.color)} />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm text-muted-foreground">
                  {clause.number}
                </span>
                <h3 className="font-semibold text-foreground">
                  {clause.heading}
                </h3>
              </div>
              <Badge 
                variant="secondary" 
                className={cn("mt-2", config.bg, config.color)}
              >
                {config.badge}
              </Badge>
            </div>
          </div>
        </div>

        {/* Plain Language Translation */}
        <div className={cn("mt-4 rounded-lg p-4", config.bg)}>
          <p className="text-sm font-medium text-muted-foreground mb-1">
            What this means:
          </p>
          <p className="text-foreground">{clause.plain_language}</p>
        </div>

        {/* Risk Reason */}
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-medium">Risk assessment:</span> {clause.risk_reason}
        </p>

        {/* Impact (if Yellow/Red) */}
        {clause.impact && (clause.risk_rating === 'YELLOW' || clause.risk_rating === 'RED') && (
          <div className="mt-3 p-3 rounded-lg bg-muted/50 border">
            <p className="text-sm">
              <span className="font-medium text-foreground">Impact on you:</span>{' '}
              <span className="text-muted-foreground">{clause.impact}</span>
            </p>
          </div>
        )}

        {/* Original Text (Collapsible) */}
        <div className="mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4" />
                Hide original text
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                Show original text
              </>
            )}
          </Button>
          
          {isExpanded && (
            <div className="mt-2 p-3 rounded-lg bg-muted/30 border font-mono text-sm text-muted-foreground">
              {clause.original_text}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
