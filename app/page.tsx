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
  FileText,
  ChevronRight,
  Shield,
  Sparkles,
  Sword,
  Mic,
  MapPin,
  Users,
  Box
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileUploadZone } from '@/components/file-upload-zone';
import { TextPasteModal } from '@/components/text-paste-modal';
import { Disclaimer } from '@/components/disclaimer';
import { useDocument } from '@/lib/document-context';
import { Badge } from '@/components/ui/badge';

const innovations = [
  {
    icon: Sword,
    title: 'Clause Battle',
    description: 'Visual comparison engine. See exactly how your clause deviates from fair industry standards.',
    color: 'bg-indigo-500/10 text-indigo-600',
    link: '/clause-battle',
    tag: 'Innovation 1'
  },
  {
    icon: Mic,
    title: 'Voice Mode',
    description: 'Speak your contract out loud. Perfect for the semi-literate or quick verbal agreements.',
    color: 'bg-emerald-500/10 text-emerald-600',
    link: '/voice-mode',
    tag: 'Innovation 2'
  },
  {
    icon: MapPin,
    title: 'Regional Rights',
    description: 'Hyper-local laws for your city. See the exact Acts and Sections that protect you.',
    color: 'bg-violet-500/10 text-violet-600',
    link: '/regional-rights',
    tag: 'Innovation 3'
  },
  {
    icon: MessageSquare,
    title: 'Negotiation Sim',
    description: 'Practice before real talk. Our AI pushes back so you learn to counter and win.',
    color: 'bg-orange-500/10 text-orange-600',
    link: '/negotiation-simulator',
    tag: 'Innovation 4'
  },
  {
    icon: Users,
    title: 'Crowd Intelligence',
    description: 'See results from 3,500+ users. How many successfully negotiated this exact clause?',
    color: 'bg-cyan-500/10 text-cyan-600',
    link: '/crowd-intelligence',
    tag: 'Innovation 5'
  }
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
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-left space-y-8">
              <div>
                <Badge variant="outline" className="mb-4 border-primary/30 text-primary py-1 px-3">
                  <Sparkles className="h-4 w-4 mr-2" />
                  India&apos;s #1 Legal AI Tool
                </Badge>
                <h1 className="text-5xl font-black tracking-tighter text-foreground sm:text-6xl lg:text-7xl leading-[0.9] italic italic uppercase">
                  Understand What You&apos;re <span className="text-primary italic">Signing</span> 
                </h1>
                <p className="mt-8 text-xl text-muted-foreground font-medium leading-relaxed max-w-lg italic">
                  Plain English analysis. Local rights detection. 
                  Negotiation simulation. And 5 massive innovations no other legal AI has.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="h-16 px-8 text-xl font-bold italic gap-2 shadow-xl shadow-primary/20" onClick={() => document.getElementById('uploader')?.scrollIntoView({ behavior: 'smooth' })}>
                  Analyze First Document
                  <ChevronRight className="h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" className="h-16 px-8 text-xl font-bold italic" onClick={() => router.push('/clause-battle')}>
                  Explore Innovations
                </Button>
              </div>

              <div className="flex items-center gap-8 pt-4">
               <div>
                  <div className="text-3xl font-black italic">3.5K+</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Users</div>
                </div>
                <div className="h-10 w-px bg-border" />
                <div>
                  <div className="text-3xl font-black italic">61%</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Avg. Win Rate</div>
                </div>
                <div className="h-10 w-px bg-border" />
                <div>
                  <div className="text-3xl font-black italic text-emerald-500">22</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Indian Languages</div>
                </div>
              </div>
            </div>

            <div id="uploader" className="animate-in fade-in slide-in-from-right-8 duration-700">
              <Card className="border-4 shadow-2xl relative overflow-hidden bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-primary/5 via-card to-card">
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                  <Box className="h-64 w-64" />
                </div>
                <CardHeader className="text-center pb-2 border-b-2">
                  <CardTitle className="text-2xl font-black italic uppercase tracking-tight">Contract Analyzer</CardTitle>
                  <CardDescription className="text-xs font-bold uppercase tracking-widest text-primary">Upload or Paste Below</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <FileUploadZone 
                    onTextExtracted={handleTextExtracted}
                    className="border-2 border-dashed aspect-[4/3]"
                  />
                  
                  {uploadedText && (
                    <Button 
                      onClick={handleContinue}
                      size="lg"
                      className="w-full gap-2 h-16 text-xl font-black italic shadow-xl shadow-primary/20"
                    >
                      <Sparkles className="h-6 w-6" />
                      Start AI Analysis
                    </Button>
                  )}

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                      <span className="bg-card px-4 text-muted-foreground italic">Or quick paste</span>
                    </div>
                  </div>

                  <TextPasteModal 
                    onTextSubmit={handleTextPaste}
                    trigger={
                      <Button variant="outline" className="w-full gap-2 h-12 font-bold italic">
                        <FileText className="h-4 w-4" />
                        Paste Contract Text
                      </Button>
                    }
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Innovations Section */}
      <section className="py-24 bg-foreground group relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20" />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="text-center space-y-4 mb-20 animate-in fade-in duration-700">
            <Badge variant="outline" className="border-indigo-400 text-indigo-400 font-bold px-4 py-1 uppercase tracking-widest">
              The Next Multi-Billion Dollar Legal-Tech
            </Badge>
            <h2 className="text-4xl md:text-6xl font-black text-white italic tracking-tighter uppercase leading-none">
              5 Massive <span className="text-indigo-400">Innovations</span>
            </h2>
            <p className="text-indigo-100/60 font-medium italic text-lg max-w-2xl mx-auto">
              We didn&apos;t just build another AI summarizer. We built the tools no one else has 
              dared to create for the common person.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {innovations.map((inn) => (
              <Card 
                key={inn.title} 
                className="bg-zinc-900 border-none hover:bg-zinc-800 transition-all cursor-pointer group/card shadow-2xl"
                onClick={() => router.push(inn.link)}
              >
                <CardContent className="p-8 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className={`p-4 rounded-2xl ${inn.color} shadow-lg`}>
                      <inn.icon className="h-8 w-8" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400/50">{inn.tag}</span>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-black text-white italic tracking-tight">{inn.title}</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed font-medium transition-colors group-hover/card:text-zinc-200">
                      {inn.description}
                    </p>
                  </div>
                  <Button variant="ghost" className="p-0 h-fit hover:bg-transparent text-indigo-400 font-black uppercase text-[10px] tracking-widest gap-2 group/btn">
                    Launch Innovation
                    <ChevronRight className="h-3 w-3 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Documents Section */}
      <section className="py-24 border-b">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-2">
             <div className="text-xs font-black uppercase text-primary tracking-widest italic">Coverage</div>
            <h2 className="text-4xl font-black text-foreground italic uppercase tracking-tighter">Supported Documents</h2>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {documentTypes.map((type) => (
              <div
                key={type}
                className="inline-flex items-center gap-3 rounded-2xl border-2 bg-card px-8 py-5 text-lg font-black text-foreground italic shadow-sm hover:shadow-xl transition-all cursor-default"
              >
                <Shield className="h-5 w-5 text-primary" />
                {type}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-24 bg-muted/10">
        <div className="mx-auto max-w-4xl px-4">
          <Card className="border-4 bg-card border-primary/20 shadow-none relative overflow-hidden">
            <div className="p-12 text-center space-y-6">
              <div className="inline-flex items-center justify-center rounded-2xl bg-primary/10 p-6 mb-2">
                <Scale className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-3xl font-black italic uppercase tracking-tight">Your Privacy Matters</h3>
              <p className="text-muted-foreground text-lg italic leading-relaxed font-semibold max-w-2xl mx-auto">
                "We don&apos;t store your data. We don&apos;t train on it. 
                Your legal documents stay exactly where they belong: in your control."
              </p>
              <div className="flex justify-center gap-2 pt-4">
                <Badge variant="secondary" className="font-bold border">End-to-End Analysis</Badge>
                <Badge variant="secondary" className="font-bold border">Zero Retention Policy</Badge>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-zinc-950 py-20 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col items-center justify-between gap-12 sm:flex-row">
            <div className="space-y-4 text-center sm:text-left">
              <div className="flex items-center gap-3 justify-center sm:justify-start">
                <div className="h-10 w-10 flex items-center justify-center bg-primary rounded-xl shadow-lg">
                  <Scale className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-black italic uppercase tracking-tighter">LegalEase AI</span>
              </div>
              <p className="text-zinc-500 font-medium italic max-w-sm">
                Empowering the common citizen to understand complex law 
                through state-of-the-art AI and five industry-defining innovations.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-16">
              <div className="space-y-4">
                <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Company</h5>
                <ul className="space-y-2 text-sm font-bold italic text-zinc-400">
                  <li className="hover:text-white cursor-pointer transition-colors">About Us</li>
                  <li className="hover:text-white cursor-pointer transition-colors">Privacy Policy</li>
                </ul>
              </div>
              <div className="space-y-4">
                <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Product</h5>
                <ul className="space-y-2 text-sm font-bold italic text-zinc-400">
                  <li className="hover:text-white cursor-pointer transition-colors" onClick={() => router.push('/clause-battle')}>Innovations</li>
                  <li className="hover:text-white cursor-pointer transition-colors">API Docs</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="mt-20 pt-8 border-t border-zinc-900 flex justify-between items-center flex-wrap gap-4">
            <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest">© 2026 LegalEase AI. Built for the common man.</p>
            <div className="flex gap-6">
               <div className="h-6 w-6 bg-zinc-800 rounded-lg hover:bg-primary transition-colors cursor-pointer" />
               <div className="h-6 w-6 bg-zinc-800 rounded-lg hover:bg-primary transition-colors cursor-pointer" />
               <div className="h-6 w-6 bg-zinc-800 rounded-lg hover:bg-primary transition-colors cursor-pointer" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
