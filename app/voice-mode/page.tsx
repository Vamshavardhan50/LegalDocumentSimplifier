"use client";

import { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Square, 
  RotateCcw, 
  Sparkles, 
  Languages, 
  CheckCircle2, 
  MapPin, 
  FileText,
  Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const LANGUAGE_OPTIONS = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳" },
  { code: "kn", label: "ಕನ್ನಡ", flag: "🏔️" },
  { code: "ta", label: "தமிழ்", flag: "🌊" },
  { code: "te", label: "తెలుగు", flag: "⭐" },
  { code: "mr", label: "मराठी", flag: "🦁" },
];

const GUIDED_PROMPTS = [
  "Say the landlord's name and your name",
  "State the property address",
  "Mention the monthly rent amount",
  "State the lease duration",
  "Mention any deposit amount",
  "Describe any special terms or restrictions",
];

const SAMPLE_TRANSCRIPT = `This rental agreement is between Ramesh Kumar (landlord) and Priya Sharma (tenant) 
for the property at 24, MG Road, Bangalore 560001.

The monthly rent is rupees fifteen thousand payable by the 5th of each month. 
The lease is for 11 months starting from April 1st 2026.

A security deposit of 2 months rent which is rupees thirty thousand has been collected.

The tenant shall not sublet the property. The landlord may enter the premises with 
1 day notice. Pets are not allowed. The rent shall increase by 10 percent every year.`;

export default function VoiceModePage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
      }, 50);
    } else {
      setProgress(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStartRecording = () => {
    setIsRecording(true);
    // Simulate recording end after 5 seconds
    setTimeout(() => {
      handleStopRecording();
    }, 5000);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    setIsProcessing(true);
    // Simulate processing
    setTimeout(() => {
      setTranscript(SAMPLE_TRANSCRIPT);
      setIsProcessing(false);
    }, 2000);
  };

  const handleReset = () => {
    setTranscript("");
    setIsRecording(false);
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-emerald-600 py-16 px-4 text-white">
        <div className="max-w-6xl mx-auto">
          <Badge className="mb-4 bg-emerald-500/20 text-emerald-100 border-emerald-400/30">
            🎤 INNOVATION 2
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Voice Mode
          </h1>
          <p className="mt-6 text-xl text-emerald-100 max-w-3xl leading-relaxed">
            Speak your contract terms instead of reading them. Perfect for semi-literate users 
            or quick verbal agreements. Multi-language support for 1.4 billion Indians.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-8 grid lg:grid-cols-3 gap-8">
        {/* Left: Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-2 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Step 1: Setup</CardTitle>
              <CardDescription>Choose your language and get ready</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-bold flex items-center gap-2">
                  <Languages className="h-4 w-4" />
                  Select Language
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => setSelectedLanguage(lang.code)}
                      className={`flex items-center gap-2 p-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                        selectedLanguage === lang.code 
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                        : 'border-border hover:border-emerald-300'
                      }`}
                    >
                      <span className="text-base">{lang.flag}</span>
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-muted/5 border-2 border-dashed border-border space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Guided Checklist</h4>
                <ul className="space-y-2">
                  {GUIDED_PROMPTS.map((prompt, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {prompt}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center: Recording UI */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-2 shadow-xl p-8 flex flex-col items-center justify-center min-h-[500px] text-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-50/50 via-background to-background">
            {!transcript && !isProcessing && (
              <div className="space-y-8 animate-in fade-in duration-700">
                <div className="relative">
                  {isRecording && (
                    <div className="absolute inset-0 -m-8 rounded-full bg-emerald-500/20 animate-ping" />
                  )}
                  <button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    className={`h-32 w-32 rounded-full flex items-center justify-center transition-all shadow-2xl relative z-10 ${
                      isRecording ? 'bg-red-500 scale-110' : 'bg-emerald-600 hover:scale-105'
                    }`}
                  >
                    {isRecording ? <Square className="h-12 w-12 text-white" /> : <Mic className="h-12 w-12 text-white" />}
                  </button>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-foreground uppercase tracking-tight italic">
                    {isRecording ? "🔴 Listening Now" : "Tap the Mic"}
                  </h3>
                  <p className="text-muted-foreground font-medium">
                    {isRecording ? "Speak naturally about your agreement details" : "Start speaking your contract terms in your mother tongue"}
                  </p>
                </div>

                {isRecording && (
                  <div className="w-full max-w-xs mx-auto space-y-4">
                    <Progress value={progress} className="h-2 bg-emerald-100" />
                    <div className="flex justify-center gap-1">
                      {[1,2,3,4,5,6,7,8].map(i => (
                        <div key={i} className="w-1 bg-emerald-500 rounded-full animate-bounce" style={{ height: Math.random() * 20 + 10, animationDelay: `${i * 0.1}s` }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {isProcessing && (
              <div className="space-y-6 animate-in zoom-in duration-500">
                <div className="h-20 w-20 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto">
                  <Sparkles className="h-10 w-10 text-emerald-600 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold italic">AI Processing...</h3>
                  <p className="text-muted-foreground">Converting speech to text and analyzing legal structure</p>
                </div>
              </div>
            )}

            {transcript && !isProcessing && (
              <div className="w-full text-left space-y-6 animate-in slide-in-from-bottom-8 duration-500">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-emerald-600 font-bold">
                    <CheckCircle2 className="h-5 w-5" />
                    Transcription Success!
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleReset} className="gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Try Again
                  </Button>
                </div>

                <div className="p-6 rounded-2xl bg-card border-2 border-emerald-500/20 shadow-sm leading-relaxed text-lg font-medium text-foreground italic relative">
                  <div className="absolute -top-4 -left-4 p-3 rounded-full bg-emerald-600 shadow-lg">
                    <Play className="h-4 w-4 text-white fill-white" />
                  </div>
                  {transcript}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Badge variant="secondary" className="px-3 py-1 gap-2 border border-emerald-200">
                    <FileText className="h-3 w-3" />
                    Rental Agreement Detected
                  </Badge>
                  <Badge variant="secondary" className="px-3 py-1 gap-2 border border-emerald-200">
                    <MapPin className="h-3 w-3" />
                    Bangalore, Karnataka
                  </Badge>
                </div>

                <Button className="w-full h-14 text-xl font-bold bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20 gap-3 group">
                  <Sparkles className="h-6 w-6 group-hover:rotate-12 transition-transform" />
                  Run Full Legal Analysis
                </Button>
              </div>
            )}
          </Card>

          <Card className="bg-emerald-950 text-emerald-100 border-none overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Mic className="h-32 w-32" />
            </div>
            <CardContent className="p-8 space-y-4">
              <h4 className="text-emerald-400 font-black uppercase tracking-tighter">Why this is life-changing:</h4>
              <p className="text-lg leading-relaxed font-semibold italic text-emerald-50">
                "For the 250 million Indians who can't read legal documents — 
                they don't have to stay silent anymore. They can now speak their contracts 
                into reality."
              </p>
              <div className="pt-4 flex gap-8">
                <div>
                  <div className="text-3xl font-black text-white leading-none">25%</div>
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mt-1">Illiteracy serving</div>
                </div>
                <div className="h-10 w-px bg-emerald-800" />
                <div>
                  <div className="text-3xl font-black text-white leading-none">22</div>
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mt-1">Official Languages</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
