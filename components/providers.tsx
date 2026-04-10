"use client";

import { DocumentProvider } from '@/lib/document-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DocumentProvider>
      {children}
    </DocumentProvider>
  );
}
