"use client";

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Scale, 
  ChevronLeft, 
  FileText,
  MapPin,
  HelpCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Disclaimer } from '@/components/disclaimer';
import { useDocument } from '@/lib/document-context';
import { DocumentType } from '@/lib/types';
import { toast } from 'sonner';

const documentTypes: { value: DocumentType; label: string; icon: string }[] = [
  { value: 'Rental Agreement', label: 'Rental Agreement', icon: '🏠' },
  { value: 'Employment Contract', label: 'Employment Contract', icon: '💼' },
  { value: 'Loan Agreement', label: 'Loan Agreement', icon: '💰' },
  { value: 'NDA', label: 'Non-Disclosure Agreement', icon: '🤐' },
  { value: 'Terms & Conditions', label: 'Terms & Conditions', icon: '📋' },
  { value: 'Freelancer Contract', label: 'Freelancer Contract', icon: '✍️' },
  { value: 'Other', label: 'Other', icon: '📄' },
];

const loadingMessages = [
  'Extracting document structure...',
  'Analyzing clauses...',
  'Detecting potential risks...',
  'Evaluating power balance...',
  'Generating negotiation insights...',
  'Compiling recommendations...',
];

interface FormData {
  documentType: DocumentType;
  concern: string;
  location: string;
  isFirstTime: boolean;
}

export default function AnalyzePage() {
  const router = useRouter();
  const { documentText, setDocumentInput, setAnalysisResult, setIsAnalyzing } = useDocument();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      documentType: 'Rental Agreement',
      concern: '',
      location: '',
      isFirstTime: true,
    }
  });

  const isFirstTime = watch('isFirstTime');
  const selectedDocType = watch('documentType');

  useEffect(() => {
    if (!documentText) {
      router.push('/');
    }
  }, [documentText, router]);

  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const onSubmit = async (data: FormData) => {
    if (!documentText) {
      toast.error('No document text found. Please upload a document first.');
      router.push('/');
      return;
    }

    setIsLoading(true);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText,
          documentType: data.documentType,
          location: data.location || 'United States',
          concern: data.concern || 'General review',
          isFirstTime: data.isFirstTime,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Analysis failed');
      }

      const result = await response.json();
      
      setDocumentInput({
        documentText,
        documentType: data.documentType,
        location: data.location || 'United States',
        concern: data.concern || 'General review',
        isFirstTime: data.isFirstTime,
      });
      setAnalysisResult(result);
      router.push('/results');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(error instanceof Error ? error.message : 'Analysis failed. Please try again.');
    } finally {
      setIsLoading(false);
      setIsAnalyzing(false);
    }
  };

  if (!documentText) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-10 pb-10">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
                <div className="absolute inset-0 h-16 w-16 rounded-full border-2 border-primary/20 animate-ping" />
              </div>
              
              <h2 className="mt-6 text-xl font-semibold text-foreground">
                Analyzing Your Document
              </h2>
              
              <p className="mt-2 text-muted-foreground">
                This may take 30-60 seconds
              </p>
              
              <div className="mt-6 h-6">
                <p className="text-sm text-primary animate-pulse">
                  {loadingMessages[loadingMessageIndex]}
                </p>
              </div>
              
              <div className="mt-8 w-full space-y-2">
                {loadingMessages.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      index <= loadingMessageIndex
                        ? 'bg-primary'
                        : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => router.push('/')}
              className="gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">LegalEase AI</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Tell Us About Your Document
          </h1>
          <p className="mt-2 text-muted-foreground">
            Help us provide a more accurate analysis
          </p>
        </div>

        {/* Document Preview */}
        <Card className="mb-8">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Document Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground max-h-32 overflow-y-auto font-mono">
              {documentText.slice(0, 500)}
              {documentText.length > 500 && '...'}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {documentText.length.toLocaleString()} characters
            </p>
          </CardContent>
        </Card>

        {/* Question Form */}
        <Card>
          <CardHeader>
            <CardTitle>Document Details</CardTitle>
            <CardDescription>
              Answer a few questions to get a personalized analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Document Type */}
              <div className="space-y-2">
                <Label htmlFor="documentType" className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  What type of document is this?
                </Label>
                <Select
                  value={selectedDocType}
                  onValueChange={(value) => setValue('documentType', value as DocumentType)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    {documentTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <span className="flex items-center gap-2">
                          <span>{type.icon}</span>
                          <span>{type.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Primary Concern */}
              <div className="space-y-2">
                <Label htmlFor="concern" className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                  What is your primary concern?
                </Label>
                <Textarea
                  id="concern"
                  {...register('concern')}
                  placeholder="e.g., I'm worried about the termination clause and my deposit..."
                  className="resize-none"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Optional, but helps us focus on what matters most to you
                </p>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Your location (Country/State)
                </Label>
                <Input
                  id="location"
                  {...register('location')}
                  placeholder="e.g., California, USA"
                />
                <p className="text-xs text-muted-foreground">
                  Helps us provide location-specific rights and regulations
                </p>
              </div>

              {/* First Time Toggle */}
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="isFirstTime" className="text-base">
                    First time with this document type?
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    We&apos;ll include extra explanations if you&apos;re new to this
                  </p>
                </div>
                <Switch
                  id="isFirstTime"
                  checked={isFirstTime}
                  onCheckedChange={(checked) => setValue('isFirstTime', checked)}
                />
              </div>

              {/* Submit Button */}
              <Button type="submit" size="lg" className="w-full">
                Analyze Document
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Disclaimer */}
        <div className="mt-8">
          <Disclaimer />
        </div>
      </main>
    </div>
  );
}
