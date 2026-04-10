"use client";

import { useCallback, useState } from 'react';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface FileUploadZoneProps {
  onTextExtracted: (text: string) => void;
  className?: string;
}

export function FileUploadZone({ onTextExtracted, className }: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [preview, setPreview] = useState<string>('');

  const extractTextFromPdf = async (file: File): Promise<string> => {
    // Load PDF.js from CDN - no npm package needed
    const PDFJS_VERSION = '4.0.379';
    const PDFJS_CDN = `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/build/pdf.min.mjs`;
    const WORKER_CDN = `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`;
    
    // Dynamically import from CDN
    const pdfjsLib = await import(/* webpackIgnore: true */ PDFJS_CDN);
    pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_CDN;
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: { str?: string }) => item.str || '')
        .join(' ');
      fullText += pageText + '\n\n';
    }
    
    return fullText.trim();
  };

  const handleFile = useCallback(async (selectedFile: File) => {
    // Validate file type
    const validTypes = ['application/pdf', 'text/plain'];
    if (!validTypes.includes(selectedFile.type)) {
      toast.error('Please upload a PDF or TXT file');
      return;
    }

    // Validate file size (10MB max)
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File too large. Maximum size is 10MB');
      return;
    }

    setFile(selectedFile);
    setIsExtracting(true);

    try {
      let text: string;
      
      if (selectedFile.type === 'application/pdf') {
        text = await extractTextFromPdf(selectedFile);
      } else {
        text = await selectedFile.text();
      }

      if (!text || text.trim().length === 0) {
        throw new Error('No text could be extracted from this file');
      }

      setPreview(text.slice(0, 500) + (text.length > 500 ? '...' : ''));
      onTextExtracted(text);
      toast.success('Document uploaded successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to extract text');
      setFile(null);
      setPreview('');
    } finally {
      setIsExtracting(false);
    }
  }, [onTextExtracted]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  }, [handleFile]);

  const clearFile = useCallback(() => {
    setFile(null);
    setPreview('');
    onTextExtracted('');
  }, [onTextExtracted]);

  if (file && preview) {
    return (
      <div className={cn("rounded-lg border-2 border-primary/30 bg-primary/5 p-6", className)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={clearFile}
            className="shrink-0"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Remove file</span>
          </Button>
        </div>
        
        <div className="mt-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Preview:</p>
          <div className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground max-h-32 overflow-y-auto">
            {preview}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={cn(
        "relative rounded-lg border-2 border-dashed transition-all duration-200",
        isDragging
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-border hover:border-primary/50 hover:bg-muted/30",
        isExtracting && "pointer-events-none opacity-70",
        className
      )}
    >
      <label className="flex flex-col items-center justify-center gap-4 p-8 cursor-pointer">
        <input
          type="file"
          accept=".pdf,.txt"
          onChange={handleInputChange}
          className="sr-only"
          disabled={isExtracting}
        />
        
        <div className={cn(
          "rounded-full p-4 transition-colors",
          isDragging ? "bg-primary/20" : "bg-muted"
        )}>
          {isExtracting ? (
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          ) : (
            <Upload className={cn(
              "h-8 w-8 transition-colors",
              isDragging ? "text-primary" : "text-muted-foreground"
            )} />
          )}
        </div>
        
        <div className="text-center">
          <p className="font-medium text-foreground">
            {isExtracting ? 'Extracting text...' : 'Drop your document here'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            or click to browse
          </p>
        </div>
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <AlertCircle className="h-3 w-3" />
          <span>PDF or TXT files, max 10MB</span>
        </div>
      </label>
    </div>
  );
}
