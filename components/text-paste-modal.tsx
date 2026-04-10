"use client";

import { useState } from 'react';
import { FileText, X, ClipboardPaste } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface TextPasteModalProps {
  onTextSubmit: (text: string) => void;
  trigger?: React.ReactNode;
}

export function TextPasteModal({ onTextSubmit, trigger }: TextPasteModalProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim().length < 50) {
      toast.error('Please paste at least 50 characters of text');
      return;
    }
    
    onTextSubmit(text.trim());
    setOpen(false);
    setText('');
    toast.success('Text submitted successfully');
  };

  const handleClear = () => {
    setText('');
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
    } catch {
      toast.error('Unable to access clipboard');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="lg" className="gap-2">
            <FileText className="h-5 w-5" />
            Paste Text
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Paste Your Document Text
          </DialogTitle>
          <DialogDescription>
            Copy and paste the entire legal document text below for analysis.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {text.length.toLocaleString()} characters
            </span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePaste}
                className="gap-1"
              >
                <ClipboardPaste className="h-4 w-4" />
                Paste
              </Button>
              {text && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClear}
                  className="gap-1 text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                  Clear
                </Button>
              )}
            </div>
          </div>
          
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your legal document text here...

For example:
THIS RENTAL AGREEMENT is entered into as of [DATE], by and between [LANDLORD NAME] ('Landlord') and [TENANT NAME] ('Tenant')..."
            className="min-h-[300px] resize-none font-mono text-sm"
          />
          
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={text.trim().length < 50}
            >
              Continue to Analysis
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
