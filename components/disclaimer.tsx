import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DisclaimerProps {
  variant?: 'banner' | 'inline';
  className?: string;
}

export function Disclaimer({ variant = 'inline', className }: DisclaimerProps) {
  if (variant === 'banner') {
    return (
      <div className={cn(
        "bg-warning/10 border-y border-warning/30 px-4 py-3",
        className
      )}>
        <div className="mx-auto max-w-5xl flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-warning-foreground shrink-0 mt-0.5" />
          <p className="text-sm text-warning-foreground">
            <strong>Disclaimer:</strong> This is AI-generated educational information, not legal advice. 
            Consult a qualified lawyer before making legal decisions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "rounded-lg border border-warning/30 bg-warning/10 p-4",
      className
    )}>
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-warning-foreground shrink-0 mt-0.5" />
        <div className="text-sm text-warning-foreground">
          <p className="font-medium">Important Disclaimer</p>
          <p className="mt-1">
            This is AI-generated educational information, not legal advice. 
            The analysis provided should not be considered a substitute for professional legal counsel. 
            Always consult a qualified lawyer before making legal decisions or signing important documents.
          </p>
        </div>
      </div>
    </div>
  );
}
