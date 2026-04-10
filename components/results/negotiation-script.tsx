"use client";

import { useState } from 'react';
import { MessageSquare, Copy, Check, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { NegotiationScript as NegotiationScriptType } from '@/lib/types';

interface NegotiationScriptProps {
  scripts: NegotiationScriptType[];
}

function ScriptCard({ script }: { script: NegotiationScriptType }) {
  const [copied, setCopied] = useState(false);
  const [showBackup, setShowBackup] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(script.what_to_say);
    setCopied(true);
    toast.success('Script copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const getDifficultyStars = (difficulty: number) => {
    return Array.from({ length: 3 }, (_, i) => (
      <Star
        key={i}
        className={cn(
          "h-3 w-3",
          i < difficulty ? "fill-warning text-warning" : "text-muted"
        )}
      />
    ));
  };

  return (
    <div className="rounded-lg border bg-card p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
        <div>
          <Badge variant="outline" className="font-mono text-xs">
            {script.clause_reference}
          </Badge>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Issue:</span> {script.problem}
          </p>
        </div>
        <div className="flex items-center gap-1" title={`Difficulty: ${script.difficulty}/3`}>
          {getDifficultyStars(script.difficulty)}
        </div>
      </div>

      {/* Script Box */}
      <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 relative">
        <div className="flex items-start justify-between gap-4 mb-2">
          <p className="text-xs font-medium text-primary uppercase tracking-wider">
            What to say
          </p>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 -mt-1 -mr-1"
            onClick={handleCopy}
          >
            {copied ? (
              <Check className="h-4 w-4 text-success" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span className="sr-only">Copy script</span>
          </Button>
        </div>
        <p className="text-foreground leading-relaxed italic">
          &ldquo;{script.what_to_say}&rdquo;
        </p>
      </div>

      {/* Revised Clause */}
      <div className="mt-4">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
          Suggested revised clause
        </p>
        <div className="rounded-lg bg-muted/50 p-3 text-sm font-mono text-muted-foreground">
          {script.revised_clause}
        </div>
      </div>

      {/* Backup Response */}
      <div className="mt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowBackup(!showBackup)}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          {showBackup ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Hide backup response
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              If they say no...
            </>
          )}
        </Button>
        
        {showBackup && (
          <div className="mt-2 p-3 rounded-lg bg-warning/10 border border-warning/30 text-sm">
            <p className="text-foreground">&ldquo;{script.backup_response}&rdquo;</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function NegotiationScripts({ scripts }: NegotiationScriptProps) {
  if (scripts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Negotiation Scripts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            No negotiation suggestions for this document. All terms appear fair.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          Negotiation Scripts
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Ready-to-use scripts to help you negotiate better terms
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {scripts.map((script, index) => (
            <ScriptCard key={index} script={script} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
