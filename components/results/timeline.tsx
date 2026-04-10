"use client";

import { Calendar, Clock, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { CriticalDate } from '@/lib/types';

interface TimelineProps {
  dates: CriticalDate[];
}

export function Timeline({ dates }: TimelineProps) {
  if (dates.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Critical Dates & Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            No specific dates or deadlines were identified in this document.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return {
          color: 'bg-danger',
          badge: 'bg-danger/10 text-danger',
          dot: 'bg-danger',
        };
      case 'IMPORTANT':
        return {
          color: 'bg-warning',
          badge: 'bg-warning/20 text-warning-foreground',
          dot: 'bg-warning',
        };
      default:
        return {
          color: 'bg-success',
          badge: 'bg-success/10 text-success',
          dot: 'bg-success',
        };
    }
  };

  const criticalDate = dates.find(d => d.priority === 'CRITICAL');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Critical Dates & Timeline
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Most Critical Date Highlight */}
        {criticalDate && (
          <div className="rounded-lg border-2 border-danger/30 bg-danger/5 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-danger shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-danger">Most Critical Date</p>
                <p className="text-lg font-bold text-foreground mt-1">
                  {criticalDate.date}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {criticalDate.event}
                </p>
                <p className="text-sm text-danger mt-2">
                  <span className="font-medium">Action Required:</span> {criticalDate.action_required}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border" />

          <div className="space-y-6">
            {dates.map((date, index) => {
              const config = getPriorityConfig(date.priority);
              
              return (
                <div key={index} className="relative pl-10">
                  {/* Dot */}
                  <div className={cn(
                    "absolute left-1.5 top-1.5 h-3 w-3 rounded-full ring-4 ring-background",
                    config.dot
                  )} />

                  <div className="rounded-lg border bg-card p-4">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{date.date}</span>
                      </div>
                      <Badge variant="secondary" className={config.badge}>
                        {date.priority}
                      </Badge>
                    </div>

                    <h4 className="font-medium text-foreground mt-2">{date.event}</h4>
                    
                    <div className="mt-3 space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">What you must do:</span>{' '}
                        {date.action_required}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">If missed:</span>{' '}
                        {date.consequence}
                      </p>
                    </div>

                    {date.clause_reference && (
                      <p className="mt-2 text-xs text-muted-foreground font-mono">
                        Reference: {date.clause_reference}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
