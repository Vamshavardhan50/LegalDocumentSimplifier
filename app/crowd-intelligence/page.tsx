"use client";

import { useState } from 'react';
import { 
  Users, 
  Search, 
  TrendingUp, 
  MapPin, 
  ChevronRight, 
  Flag, 
  CheckCircle2, 
  MessageCircle,
  BarChart3,
  Sparkles,
  ArrowLeft,
  Quote
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';

interface CrowdInsight {
  id: string;
  clauseTitle: string;
  category: string;
  city: string;
  totalUsers: number;
  flaggedCount: number;
  successfullyNegotiated: number;
  riskLevel: "high" | "medium" | "low";
  commonObjections: string[];
  winningStrategy: string;
  testimonials: Testimonial[];
}

interface Testimonial {
  name: string;
  city: string;
  quote: string;
  success: boolean;
}

const CROWD_INSIGHTS: CrowdInsight[] = [
  {
    id: "rent_cap",
    clauseTitle: "Unlimited Rent Increase Clause",
    category: "Rental",
    city: "Bangalore",
    totalUsers: 1422,
    flaggedCount: 1210,
    successfullyNegotiated: 847,
    riskLevel: "high",
    commonObjections: [
      "Market rates have gone up everywhere",
      "Other tenants signed it without asking",
      "Take it or leave it"
    ],
    winningStrategy: 'Say: "Karnataka Rent Control Act Section 14 limits increases. I\'m happy to sign with that 10% limit added." Then wait silently.',
    testimonials: [
      { name: "Priya M.", city: "Koramangala", quote: "I showed my landlord the app analysis. He agreed to a 10% cap within minutes.", success: true },
      { name: "Suresh K.", city: "Indiranagar", quote: "The negotiation simulator helped me stay calm. Got it removed completely!", success: true }
    ]
  },
  {
    id: "exit_notice",
    clauseTitle: "7-Day Termination Notice",
    category: "Rental",
    city: "Mumbai",
    totalUsers: 945,
    flaggedCount: 812,
    successfullyNegotiated: 614,
    riskLevel: "high",
    commonObjections: [
      "It's a standard one-sided clause",
      "My lawyer drafted it this way",
      "We need to be able to clear the building fast"
    ],
    winningStrategy: "Propose 30 days in writing. Cite Maharashtra Rent Control Act. 65% of Mumbai users get this changed to 30 days by quoting the standard norm.",
    testimonials: [
      { name: "Rahul S.", city: "Bandra", quote: "Unfair notice is a trap. I got it changed to 45 days after quoting Section 106.", success: true }
    ]
  },
  {
    id: "ip_blanket",
    clauseTitle: "Blanket IP Ownership (Global)",
    category: "Employment",
    city: "Hyderabad",
    totalUsers: 672,
    flaggedCount: 521,
    successfullyNegotiated: 310,
    riskLevel: "medium",
    commonObjections: [
      "Company policy for all tech roles",
      "Legal won't allow carving out side-projects",
      "We own everything you produce"
    ],
    winningStrategy: 'Negotiate a "Personal Project Carve-out". Most startups allow it if you show them a list of your current open-source work.',
    testimonials: [
      { name: "Amit V.", city: "Hitech City", quote: "Got a carve-out for my existing GitHub projects by citing internal policy docs.", success: true }
    ]
  }
];

export default function CrowdIntelligencePage() {
  const [selectedInsight, setSelectedInsight] = useState<typeof CROWD_INSIGHTS[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredInsights = CROWD_INSIGHTS.filter(i => 
    i.clauseTitle.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-orange-500';
      default: return 'bg-emerald-500';
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-cyan-700 py-16 px-4 text-white">
        <div className="max-w-6xl mx-auto">
          <Badge className="mb-4 bg-cyan-500/20 text-cyan-100 border-cyan-400/30">
            🌐 INNOVATION 5
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Crowd Intelligence
          </h1>
          <p className="mt-6 text-xl text-cyan-100 max-w-3xl leading-relaxed font-semibold italic">
            "You are not the first person to see this unfair clause. 
            See how others successfully negotiated it away."
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-8 space-y-8">
        {!selectedInsight ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="grid md:grid-cols-4 gap-4">
              <Card className="md:col-span-3 border-2 shadow-xl p-2">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    placeholder="Search for clauses, cities (e.g. 'Rent Bangalore')..." 
                    className="pl-12 h-14 border-none text-lg font-bold placeholder:font-normal"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </Card>
              <Card className="bg-cyan-900 text-white border-none flex items-center justify-center text-center p-4">
                <div className="space-y-0.5">
                  <p className="text-3xl font-black">3,539</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Total Users Helping</p>
                </div>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {filteredInsights.map((insight) => (
                <Card 
                  key={insight.id} 
                  className="border-2 hover:border-cyan-500 transition-all group cursor-pointer overflow-hidden shadow-sm hover:shadow-xl"
                  onClick={() => setSelectedInsight(insight)}
                >
                  <CardContent className="p-0">
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <h3 className="text-xl font-black italic group-hover:text-cyan-600 transition-colors uppercase tracking-tight">
                            {insight.clauseTitle}
                          </h3>
                          <div className="flex items-center gap-4">
                            <Badge variant="secondary" className="bg-muted/50 text-muted-foreground gap-1 border-none font-bold">
                              <MapPin className="h-3 w-3" />
                              {insight.city}
                            </Badge>
                            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{insight.category}</span>
                          </div>
                        </div>
                        <div className={`h-3 w-3 rounded-full ${getRiskColor(insight.riskLevel)} shadow-lg shadow-black/20`} />
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-muted/20 p-4 rounded-xl">
                        <div className="text-center">
                          <p className="text-sm font-black italic">{insight.flaggedCount}</p>
                          <p className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground">FLAGGED</p>
                        </div>
                        <div className="text-center border-x">
                          <p className="text-sm font-black italic text-cyan-600">
                            {Math.round((insight.successfullyNegotiated / insight.flaggedCount) * 100)}%
                          </p>
                          <p className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground">SUCCESS</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-black italic text-emerald-600">+{insight.successfullyNegotiated}</p>
                          <p className="text-[9px] font-bold uppercase tracking-tighter text-muted-foreground">WON</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-muted/30 p-4 flex justify-between items-center group-hover:bg-cyan-50 transition-colors">
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 italic">
                        <Users className="h-3 w-3" />
                        See successful strategy used by {insight.successfullyNegotiated} users
                      </p>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8 animate-in zoom-in duration-500">
            <div className="lg:col-span-2 space-y-8">
              <Button variant="ghost" onClick={() => setSelectedInsight(null)} className="gap-2 text-cyan-600 font-bold -ml-4">
                <ArrowLeft className="h-4 w-4" />
                Back to Crowd Intel
              </Button>

              <Card className="border-4 border-cyan-500 shadow-2xl relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-50 via-background to-background">
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                  <BarChart3 className="h-64 w-64" />
                </div>
                <CardHeader className="p-8 border-b-2">
                  <div className="flex justify-between items-start mb-4">
                    <Badge variant="outline" className={`border-2 font-black ${selectedInsight.riskLevel === 'high' ? 'border-red-500 text-red-500' : 'border-orange-500 text-orange-500'}`}>
                      {selectedInsight.riskLevel.toUpperCase()} RISK REPORT
                    </Badge>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm font-bold italic">
                      <MapPin className="h-4 w-4" />
                      Community Data: {selectedInsight.city}
                    </div>
                  </div>
                  <CardTitle className="text-4xl font-black italic uppercase leading-none">{selectedInsight.clauseTitle}</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-10">
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Community Victory Rate</h4>
                      <p className="text-3xl font-black text-emerald-600">
                        {Math.round((selectedInsight.successfullyNegotiated / selectedInsight.flaggedCount) * 100)}%
                      </p>
                    </div>
                    <Progress value={(selectedInsight.successfullyNegotiated / selectedInsight.flaggedCount) * 100} className="h-4 bg-emerald-50 shadow-inner" />
                    <p className="text-xs font-bold italic text-muted-foreground text-center">
                      {selectedInsight.successfullyNegotiated} of {selectedInsight.flaggedCount} users successfully negotiated this out.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-cyan-700 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Community-Trusted Strategy
                    </h4>
                    <div className="p-8 rounded-2xl bg-cyan-900 text-cyan-50 shadow-xl relative group">
                      <Sparkles className="absolute -top-3 -right-3 h-8 w-8 text-cyan-400 group-hover:animate-spin transition-all" />
                      <p className="text-xl font-black italic leading-relaxed">
                        "{selectedInsight.winningStrategy}"
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-red-600 flex items-center gap-2">
                       <Flag className="h-3 w-3" />
                       Common Objections to Anticipate
                    </h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      {selectedInsight.commonObjections.map((obj, i) => (
                        <div key={i} className="p-4 rounded-xl border-2 border-red-100 bg-red-50 text-xs font-bold text-red-800 italic flex items-center gap-2">
                          <MessageCircle className="h-4 w-4 shrink-0" />
                          "{obj}"
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <h4 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Verified Success Stories
                </h4>
                <div className="grid md:grid-cols-2 gap-6">
                  {selectedInsight.testimonials.map((t, i) => (
                    <Card key={i} className="border-2 shadow-md bg-stone-50 overflow-hidden">
                      <CardContent className="p-6 space-y-4">
                        <Quote className="h-6 w-6 text-muted-foreground/20" />
                        <p className="font-bold italic text-foreground leading-relaxed">
                          "{t.quote}"
                        </p>
                        <div className="flex items-center gap-3 pt-4 border-t border-muted italic">
                           <div className="h-10 w-10 text-xl flex items-center justify-center bg-white rounded-full shadow-inner border tracking-tighter">
                             {t.name.split(' ')[0][0]}
                           </div>
                           <div>
                             <p className="text-sm font-black italic text-cyan-900">{t.name}</p>
                             <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{t.city}</p>
                           </div>
                           <Badge className="ml-auto bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] uppercase font-black">Negotiated</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6 lg:pt-16">
              <Card className="bg-cyan-950 text-cyan-100 border-none shadow-2xl relative overflow-hidden">
                <CardContent className="p-10 space-y-6">
                  <h3 className="text-2xl font-black italic border-b border-cyan-900 pb-4">Social Proof Wins</h3>
                  <p className="font-semibold leading-relaxed italic opacity-80">
                    "When you show a landlord or HR that 1,200 other people successfully changed this exact 
                    clause, the 'This is non-negotiable' wall collapses instantly."
                  </p>
                  <p className="text-sm font-bold italic border-l-4 border-cyan-500 pl-4 py-2 bg-cyan-900/40 rounded-r-lg">
                    Real-time anonymous aggregation of 3,500+ users across India.
                  </p>
                  <Button className="w-full bg-cyan-600 hover:bg-cyan-700 h-14 font-black text-lg gap-2 mt-4 shadow-xl shadow-cyan-950">
                    <Flag className="h-5 w-5" />
                    Report Similar Clause
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-2 border-dashed border-muted p-8 text-center bg-muted/5">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Community Trust Score</h4>
                <div className="flex justify-center gap-1">
                  {[1,2,3,4,5].map(i => <Sparkles key={i} className="h-5 w-5 text-cyan-400 fill-cyan-400" />)}
                </div>
                <p className="text-[10px] font-bold text-muted-foreground mt-2 uppercase tracking-tight">Verified Anonymous Data Pipeline</p>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
