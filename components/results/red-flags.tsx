"use client";

import { AlertTriangle, XCircle, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RedFlag } from '@/lib/types';

interface RedFlagsProps {
  flags: RedFlag[];
}

export function RedFlags({ flags }: RedFlagsProps) {
  if (flags.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-primary" />
            Red Flags & Risks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 p-4 rounded-lg bg-success/10 border border-success/30">
            <div className="h-10 w-10 rounded-full bg-success/20 flex items-center justify-center">
              <XCircle className="h-5 w-5 text-success" />
            </div>
            <p className="text-success">
              No major red flags detected in this document.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-danger" />
          Red Flags & Risks
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          {flags.length} problematic {flags.length === 1 ? 'clause' : 'clauses'} identified
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {flags.map((flag, index) => (
            <div 
              key={index} 
              className="rounded-lg border-2 border-danger/30 bg-danger/5 p-4 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-danger/20 flex items-center justify-center shrink-0">
                  <XCircle className="h-4 w-4 text-danger" />
                </div>
                <div className="flex-1 min-w-0">
                  <Badge variant="outline" className="font-mono text-xs">
                    {flag.clause_reference}
                  </Badge>
                  
                  {/* Problem Quote */}
                  <div className="mt-3 p-3 rounded bg-danger/10 border-l-4 border-danger">
                    <p className="text-sm italic text-foreground">
                      &ldquo;{flag.problem}&rdquo;
                    </p>
                  </div>

                  {/* Why Risky */}
                  <div className="mt-4">
                    <p className="text-sm font-medium text-danger">Why this is risky:</p>
                    <p className="text-sm text-muted-foreground mt-1">{flag.why_risky}</p>
                  </div>

                  {/* Worst Case */}
                  <div className="mt-3 p-3 rounded-lg bg-muted/50 border">
                    <p className="text-sm">
                      <span className="font-medium text-foreground">Worst case scenario:</span>
                      <span className="text-muted-foreground ml-1">{flag.worst_case}</span>
                    </p>
                  </div>

                  {/* Fair Alternative */}
                  <div className="mt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="h-4 w-4 text-success" />
                      <p className="text-sm font-medium text-success">Suggested fair alternative:</p>
                    </div>
                    <div className="p-3 rounded-lg bg-success/10 border border-success/30">
                      <p className="text-sm text-foreground font-mono">
                        {flag.fair_alternative}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
