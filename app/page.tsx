"use client";

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { 
  Scale, 
  FileSearch, 
  AlertTriangle, 
  MessageSquare, 
  Calendar, 
  BookOpen,
  Upload,
  FileText,
  ChevronRight,
  Shield,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FileUploadZone } from '@/components/file-upload-zone';
import { TextPasteModal } from '@/components/text-paste-modal';
import { Disclaimer } from '@/components/disclaimer';
import { useDocument } from '@/lib/document-context';

const features = [
  {
    icon: FileSearch,
    title: 'Plain Language Translation',
    description: 'Complex legal jargon translated into everyday English you can actually understand.',
  },
  {
    icon: AlertTriangle,
    title: 'Risk Detection',
    description: 'Color-coded risk ratings (Red/Yellow/Green) for every clause in your document.',
  },
  {
    icon: Scale,
    title: 'Power Balance Analysis',
    description: 'See exactly how the contract favors each party with detailed breakdowns.',
  },
  {
    icon: MessageSquare,
    title: 'Negotiation Scripts',
    description: 'Ready-to-use scripts to help you negotiate better terms confidently.',
  },
  {
    icon: Calendar,
    title: 'Critical Dates Timeline',
    description: 'Never miss an important deadline with our timeline of key dates and actions.',
  },
  {
    icon: BookOpen,
    title: 'Know Your Rights',
    description: 'Learn about your legal rights and protections based on your location.',
  },
];

const documentTypes = [
  'Rental Agreements',
  'Employment Contracts',
  'Loan Agreements',
  'NDAs',
  'Terms & Conditions',
  'Freelancer Contracts',
];

export default function HomePage() {
  const router = useRouter();
  const { setDocumentText } = useDocument();
  const [uploadedText, setUploadedText] = useState('');

  const handleTextExtracted = (text: string) => {
    setUploadedText(text);
  };

  const handleContinue = () => {
    if (uploadedText) {
      setDocumentText(uploadedText);
      router.push('/analyze');
    }
  };

  const handleTextPaste = (text: string) => {
    setDocumentText(text);
    router.push('/analyze');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Sparkles className="h-4 w-4" />
              AI-Powered Legal Analysis
            </div>
            
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
              Understand What You&apos;re Signing{' '}
              <span className="text-primary">Before It&apos;s Too Late</span>
            </h1>
            
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-pretty">
              AI-powered legal document analysis in plain English. Know your rights. 
              Spot the risks. Negotiate better.
            </p>

            {/* Upload Section */}
            <div className="mx-auto mt-10 max-w-xl">
              <Card className="border-2 shadow-lg">
                <CardContent className="p-6">
                  <FileUploadZone 
                    onTextExtracted={handleTextExtracted}
                    className="mb-4"
                  />
                  
                  {uploadedText && (
                    <Button 
                      onClick={handleContinue}
                      size="lg"
                      className="w-full gap-2 mt-4"
                    >
                      Continue to Analysis
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  )}

                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">or</span>
                    </div>
                  </div>

                  <TextPasteModal 
                    onTextSubmit={handleTextPaste}
                    trigger={
                      <Button variant="outline" className="w-full gap-2">
                        <FileText className="h-4 w-4" />
                        Paste Document Text
                      </Button>
                    }
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">
              Everything You Need to Understand Legal Documents
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Comprehensive analysis that puts you in control
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="rounded-lg bg-primary/10 p-3 w-fit">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mt-4 font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Documents Section */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">Supported Document Types</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Analyze any of these common legal documents
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {documentTypes.map((type) => (
              <div
                key={type}
                className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium text-foreground"
              >
                <Shield className="h-4 w-4 text-primary" />
                {type}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Card className="border-0 bg-card shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4 mb-6">
                <Scale className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground">
                Your Privacy Matters
              </h3>
              <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
                Your documents are processed securely and are never stored on our servers. 
                Analysis happens in real-time, and your sensitive information remains private.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Disclaimer />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">LegalEase AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Empowering you to understand your legal documents
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
