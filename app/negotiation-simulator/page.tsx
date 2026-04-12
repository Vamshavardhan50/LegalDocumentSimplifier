"use client";

import { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  User, 
  Bot, 
  Lightbulb, 
  RotateCcw, 
  Trophy, 
  ShieldAlert, 
  ArrowLeft,
  ChevronRight,
  Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChatMessage {
  role: 'user' | 'ai' | 'system';
  text: string;
  isObjection?: boolean;
  suggestedResponse?: string;
}

const SCENARIOS = [
  {
    id: "rent_hike",
    title: "Fight 30% Rent Hike",
    role: "Landlord (Mr. Gupta)",
    description: "Your landlord wants 30% hike with only 7 days notice.",
    icon: "🏠",
    initialMsg: "Listen, market prices are up. Everyone is paying more. If you want to keep the flat, it's 30% extra from next Monday. No negotiation."
  },
  {
    id: "notice_period",
    title: "Negotiate Early Exit",
    role: "Strict HR Manager",
    description: "You have a 3-month notice period but want to leave in 30 days.",
    icon: "💼",
    initialMsg: "You signed the contract, didn't you? 3 months is the company policy. If you leave early, we'll have to forfeit your experience letter."
  },
  {
    id: "security_deposit",
    title: "Recover Full Deposit",
    role: "Evasive Landlord",
    description: "Landlord is making fake deductions for 'repainting' and 'cleaning'.",
    icon: "💰",
    initialMsg: "I've inspected the flat. Painting alone is 20k, then cleaning, then a small scratch on the tile... you only get 40% back."
  }
];

export default function NegotiationSimulatorPage() {
  const [selectedScenario, setSelectedScenario] = useState<typeof SCENARIOS[0] | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const startScenario = (scenario: typeof SCENARIOS[0]) => {
    setSelectedScenario(scenario);
    setMessages([
      { role: 'system', text: `🎭 I'm playing your ${scenario.role}. Let's see if you can defend your rights.` },
      { role: 'ai', text: scenario.initialMsg, isObjection: true, suggestedResponse: "Quote the specific law: 'Under Section 14 of the Karnataka Rent Control Act, rent increases must be mutual and reasonable. I'd like to discuss a fair 10% hike instead.'" }
    ]);
    setScore(0);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setScore(s => s + 10);
    setShowHint(false);

    // AI Response logic
    setTimeout(() => {
      const responses = [
        { text: "Rules are rules. I'm not here to read law books with you.", objection: true, hint: "Try: 'I have the act printed here. Shall we review it or should we let the Rent Controller decide what's fair?'" },
        { text: "Fine, you know the law. But it'll take you years in court to get that deposit back. Is it worth the headache?", objection: true, hint: "Try: 'Actually, the sub-registrar's office has a fast-track cell for this. I'd prefer a friendly settlement by Friday.'" },
        { text: "Okay, you've made some good points. What's your final offer?", objection: false, hint: "Perfect! Make a specific, reasonable offer for a 10% hike or a 30-day notice with full knowledge transfer." }
      ];
      
      const nextRes = responses[Math.min(messages.length / 2, responses.length - 1)];
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: nextRes.text, 
        isObjection: nextRes.objection, 
        suggestedResponse: nextRes.hint 
      }]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-orange-600 py-16 px-4 text-white">
        <div className="max-w-6xl mx-auto">
          <Badge className="mb-4 bg-orange-500/20 text-orange-100 border-orange-400/30">
            🥊 INNOVATION 4
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Negotiation Simulator
          </h1>
          <p className="mt-6 text-xl text-orange-100 max-w-3xl leading-relaxed">
            Don&apos;t walk into an office or landlord&apos;s home unprepared. Practice here first. 
            We play the &quot;Bad Cop&quot; and push back against your rights so you learn how to win.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-8">
        {!selectedScenario ? (
          <div className="grid md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {SCENARIOS.map((s) => (
              <Card key={s.id} className="hover:shadow-2xl transition-all border-2 group cursor-pointer" onClick={() => startScenario(s)}>
                <CardHeader className="text-center space-y-4 pt-10 pb-8">
                  <div className="mx-auto h-20 w-20 rounded-2xl bg-orange-100 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform">
                    {s.icon}
                  </div>
                  <div className="space-y-1">
                    <CardTitle className="text-xl font-black italic">{s.title}</CardTitle>
                    <CardDescription className="font-bold text-orange-600 uppercase text-[10px] tracking-widest flex items-center justify-center gap-1">
                      <Bot className="h-3 w-3" />
                      Roleplay: {s.role}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="px-8 pb-10 text-center space-y-6">
                  <p className="text-muted-foreground text-sm leading-relaxed">{s.description}</p>
                  <Button className="w-full bg-orange-600 hover:bg-orange-700 font-bold gap-2">
                    <Play className="h-4 w-4" />
                    Start Session
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8 h-[700px]">
            {/* Sidebar info */}
            <div className="hidden lg:flex flex-col gap-6">
              <Card className="border-2 shadow-lg">
                <CardHeader className="bg-orange-50">
                  <Button variant="ghost" size="sm" onClick={() => setSelectedScenario(null)} className="h-fit w-fit p-0 hover:bg-transparent text-orange-600 gap-1 mb-2">
                    <ArrowLeft className="h-3 w-3" />
                    Back to Scenarios
                  </Button>
                  <CardTitle className="text-lg font-black">{selectedScenario.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/50 border">
                    <div className="h-10 w-10 text-xl flex items-center justify-center bg-white rounded-lg shadow-sm border">{selectedScenario.icon}</div>
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Scenario</p>
                      <p className="font-bold text-xs">{selectedScenario.description}</p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-orange-600">Simulator Stats</h4>
                    <div className="flex justify-between items-center bg-orange-50 p-4 rounded-xl border border-orange-100">
                      <div className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-orange-600" />
                        <span className="font-bold text-orange-950">Current Score</span>
                      </div>
                      <span className="text-3xl font-black text-orange-600">{score}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-stone-900 text-stone-100 border-none flex-1 overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <ShieldAlert className="h-32 w-32" />
                </div>
                <CardContent className="p-8 space-y-6">
                  <h3 className="text-xl font-black italic border-b border-stone-800 pb-4">Pro Strategies</h3>
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <Badge variant="outline" className="h-5 w-5 rounded-full p-0 flex items-center justify-center border-orange-500 text-orange-500 font-black">1</Badge>
                      <p className="text-sm font-medium opacity-80 leading-relaxed italic">Stay calm. Aggression loses the battle of rights.</p>
                    </div>
                    <div className="flex gap-3">
                      <Badge variant="outline" className="h-5 w-5 rounded-full p-0 flex items-center justify-center border-orange-500 text-orange-500 font-black">2</Badge>
                      <p className="text-sm font-medium opacity-80 leading-relaxed italic">Always quote the specific Act and Section.</p>
                    </div>
                    <div className="flex gap-3">
                      <Badge variant="outline" className="h-5 w-5 rounded-full p-0 flex items-center justify-center border-orange-500 text-orange-500 font-black">3</Badge>
                      <p className="text-sm font-medium opacity-80 leading-relaxed italic">Maintain a paper trail for every conversation.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Chat Arena */}
            <Card className="lg:col-span-2 border-2 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in duration-500">
              <CardHeader className="border-b bg-card py-4 flex flex-row justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-orange-600 flex items-center justify-center text-white shadow-lg">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-black italic">{selectedScenario.role}</CardTitle>
                    <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-orange-600 flex items-center gap-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Live AI Roleplay
                    </CardDescription>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => startScenario(selectedScenario)} className="gap-2 font-bold">
                  <RotateCcw className="h-4 w-4" />
                  Restart
                </Button>
              </CardHeader>

              <ScrollArea className="flex-1 p-6 space-y-4 bg-muted/5">
                <div className="space-y-6">
                  {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] space-y-2 animate-in slide-in-from-${m.role === 'user' ? 'right' : 'left'}-4`}>
                        <div className={`p-5 rounded-2xl font-bold italic leading-relaxed shadow-sm ${
                          m.role === 'user' 
                          ? 'bg-orange-600 text-white shadow-orange-500/20' 
                          : m.role === 'system' 
                          ? 'bg-stone-900 text-stone-400 text-center text-xs p-3 w-full border-none opacity-50' 
                          : 'bg-white border-2 border-muted leading-relaxed text-foreground'
                        }`}>
                          {m.role === 'ai' && (
                            <div className="flex items-center justify-between mb-2">
                              {m.isObjection && (
                                <Badge variant="destructive" className="bg-red-500 text-[9px] font-black tracking-tighter shadow-none uppercase">
                                  Push-Back Received
                                </Badge>
                              )}
                            </div>
                          )}
                          {m.text}
                          {m.role === 'ai' && m.suggestedResponse && (
                            <div className="mt-4 pt-4 border-t-2 border-muted-foreground/10">
                              <button onClick={() => setShowHint(!showHint)} className="text-orange-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:underline">
                                <Lightbulb className="h-3 w-3" />
                                {showHint ? "Hide hint" : "Show suggested response"}
                              </button>
                              {showHint && (
                                <p className="mt-3 text-sm font-semibold text-muted-foreground bg-orange-50 p-3 rounded-lg border border-orange-100 italic">
                                  {m.suggestedResponse}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        <p className={`text-[9px] font-black uppercase tracking-widest text-muted-foreground px-2 ${m.role === 'user' ? 'text-right' : ''}`}>
                          {m.role === 'ai' ? selectedScenario.role : m.role === 'user' ? 'You' : 'System Agent'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="p-4 bg-card border-t-2 flex gap-3 h-24 items-center">
                <textarea
                  placeholder="Type your strategic response..."
                  className="flex-1 resize-none bg-muted/30 border-2 rounded-xl p-4 text-sm font-semibold focus:outline-none focus:border-orange-600 placeholder:italic transition-all"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
                <Button className="h-14 w-14 rounded-xl bg-orange-600 hover:bg-orange-700 shadow-xl shadow-orange-500/20 shrink-0" onClick={handleSend} disabled={!input.trim()}>
                  <Send className="h-6 w-6" />
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
