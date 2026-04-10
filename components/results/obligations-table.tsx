"use client";

import { User, Building2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AnalysisResult } from '@/lib/types';

interface ObligationsTableProps {
  obligations: AnalysisResult['obligations'];
}

export function ObligationsTable({ obligations }: ObligationsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Key Obligations
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Imbalance Note */}
        {obligations.imbalance_note && (
          <div className="mb-6 p-3 rounded-lg bg-warning/10 border border-warning/30 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-warning-foreground shrink-0 mt-0.5" />
            <p className="text-sm text-warning-foreground">{obligations.imbalance_note}</p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {/* Your Obligations */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <h4 className="font-medium text-foreground">Your Obligations</h4>
            </div>
            <div className="rounded-lg border bg-card">
              {obligations.user.length > 0 ? (
                <ul className="divide-y">
                  {obligations.user.map((obligation, index) => (
                    <li key={index} className="p-3 text-sm text-muted-foreground">
                      {obligation}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="p-3 text-sm text-muted-foreground">
                  No specific obligations identified
                </p>
              )}
            </div>
          </div>

          {/* Their Obligations */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </div>
              <h4 className="font-medium text-foreground">Their Obligations</h4>
            </div>
            <div className="rounded-lg border bg-card">
              {obligations.other_party.length > 0 ? (
                <ul className="divide-y">
                  {obligations.other_party.map((obligation, index) => (
                    <li key={index} className="p-3 text-sm text-muted-foreground">
                      {obligation}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="p-3 text-sm text-muted-foreground">
                  No specific obligations identified
                </p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
