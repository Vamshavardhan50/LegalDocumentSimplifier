"use client";

import { createContext, useContext, useState, ReactNode } from 'react';
import { DocumentInput, AnalysisResult } from './types';

interface DocumentContextType {
  documentText: string;
  setDocumentText: (text: string) => void;
  documentInput: DocumentInput | null;
  setDocumentInput: (input: DocumentInput | null) => void;
  analysisResult: AnalysisResult | null;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (analyzing: boolean) => void;
  reset: () => void;
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [documentText, setDocumentText] = useState('');
  const [documentInput, setDocumentInput] = useState<DocumentInput | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const reset = () => {
    setDocumentText('');
    setDocumentInput(null);
    setAnalysisResult(null);
    setIsAnalyzing(false);
  };

  return (
    <DocumentContext.Provider
      value={{
        documentText,
        setDocumentText,
        documentInput,
        setDocumentInput,
        analysisResult,
        setAnalysisResult,
        isAnalyzing,
        setIsAnalyzing,
        reset,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocument() {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    throw new Error('useDocument must be used within a DocumentProvider');
  }
  return context;
}
