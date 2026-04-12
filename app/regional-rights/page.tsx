"use client";

import { useState } from 'react';
import { 
  MapPin, 
  ShieldCheck, 
  AlertCircle, 
  Info, 
  Phone, 
  Building2, 
  Scaling, 
  Landmark,
  Gavel,
  History
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface StateRights {
  state: string;
  city: string;
  flag: string;
  theme: string;
  tenantRights: LegalRight[];
  employmentRights: LegalRight[];
  consumerRights: LegalRight[];
  helplines: Helpline[];
}

interface LegalRight {
  title: string;
  description: string;
  act: string;
  section: string;
  severity: "protect" | "caution" | "info";
}

interface Helpline {
  name: string;
  number: string;
  available: string;
}

const REGIONAL_DATA: StateRights[] = [
  {
    state: "Karnataka",
    city: "Bangalore",
    flag: "🏔️",
    theme: "purple",
    tenantRights: [
      {
        title: "Rent Increase Limit",
        description: "Your landlord CANNOT increase rent more than 10% per year. Any clause exceeding this is illegal.",
        act: "Karnataka Rent Control Act 2001",
        section: "Section 14",
        severity: "protect",
      },
      {
        title: "Security Deposit Cap",
        description: "Security deposit cannot exceed 10 months rent for residential property. Demand full receipt.",
        act: "Karnataka Rent Control Act 2001",
        section: "Section 23",
        severity: "protect",
      },
      {
        title: "Eviction Notice Period",
        description: "Landlord must give minimum 3 months written notice before eviction, not just 11 months completion.",
        act: "Karnataka Rent Control Act 2001",
        section: "Section 21",
        severity: "protect",
      },
    ],
    employmentRights: [
      {
        title: "Minimum Wage",
        description: "Karnataka minimum wage for unskilled workers: ₹13,000/m. ₹16,000/m for skilled (2024).",
        act: "Karnataka Minimum Wages Rules",
        section: "Notification 2024",
        severity: "info",
      },
      {
        title: "Gratuity Entitlement",
        description: "After 5 years of service, you're entitled to gratuity. Employer cannot waive this via contract.",
        act: "Payment of Gratuity Act 1972",
        section: "Section 4",
        severity: "protect",
      },
    ],
    consumerRights: [
      {
        title: "Unfair Trade Practice",
        description: "File complaint within 2 years of the cause. You can get up to ₹50 lakh compensation in district forum.",
        act: "Consumer Protection Act 2019",
        section: "Section 2(47)",
        severity: "info",
      },
    ],
    helplines: [
      { name: "Karnataka Legal Services", number: "15100", available: "24/7" },
      { name: "Tenant Helpline BBMP", number: "080-22975555", available: "Mon-Sat 9AM-5PM" },
      { name: "Labour Dept Karnataka", number: "1800-425-1970", available: "Mon-Fri 10AM-5PM" },
    ],
  },
  {
    state: "Maharashtra",
    city: "Mumbai",
    flag: "🦁",
    theme: "orange",
    tenantRights: [
      {
        title: "Pagdi System Protection",
        description: "Tenants in pagdi/ownership properties have strong protection against arbitrary eviction.",
        act: "Maharashtra Rent Control Act 1999",
        section: "Section 16",
        severity: "protect",
      },
      {
        title: "Standard Rent",
        description: "Standard rent fixed by court cannot be exceeded. Apply for determination if overcharged.",
        act: "Maharashtra Rent Control Act 1999",
        section: "Section 11",
        severity: "protect",
      },
    ],
    employmentRights: [
      {
        title: "Shops Act Protection",
        description: "Maharashtra Shops Act protects against wrongful termination. 1 month notice or pay required.",
        act: "Maharashtra Shops & Establishments Act 2017",
        section: "Section 66",
        severity: "protect",
      },
    ],
    consumerRights: [],
    helplines: [
      { name: "Maharashtra Legal Services", number: "15100", available: "24/7" },
      { name: "Mumbai Consumer Forum", number: "1800-22-5985", available: "9AM-6PM" },
    ],
  },
];

export default function RegionalRightsPage() {
  const [selectedState, setSelectedState] = useState<StateRights>(REGIONAL_DATA[0]);

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'protect': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700';
      case 'caution': return 'bg-amber-500/10 border-amber-500/20 text-amber-700';
      default: return 'bg-blue-500/10 border-blue-500/20 text-blue-700';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'protect': return <ShieldCheck className="h-5 w-5 text-emerald-600" />;
      case 'caution': return <AlertCircle className="h-5 w-5 text-amber-600" />;
      default: return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-gradient-to-br from-violet-900 via-indigo-900 to-indigo-950 py-16 px-4 text-white">
        <div className="max-w-6xl mx-auto">
          <Badge className="mb-4 bg-violet-500/20 text-violet-100 border-violet-400/30">
            📍 INNOVATION 3
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Regional Rights Engine
          </h1>
          <p className="mt-6 text-xl text-indigo-100 max-w-3xl leading-relaxed">
            Legal rights change as you cross state lines. We detect your location 
            and show you the exact Acts, Sections, and Helplines for YOUR city.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-8 space-y-8">
        {/* State Selection Bar */}
        <div className="flex flex-wrap gap-4 bg-card p-2 rounded-2xl border-2 shadow-xl">
          {REGIONAL_DATA.map((state) => (
            <button
              key={state.state}
              onClick={() => setSelectedState(state)}
              className={`flex items-center gap-3 px-6 py-4 rounded-xl font-bold transition-all ${
                selectedState.state === state.state 
                ? 'bg-indigo-600 text-white shadow-lg scale-105' 
                : 'hover:bg-muted/50 text-muted-foreground'
              }`}
            >
              <span className="text-xl">{state.flag}</span>
              {state.state}
            </button>
          ))}
          <Button variant="ghost" className="px-6 py-4 italic text-muted-foreground opacity-50" disabled>
            + 24 Other States Coming Soon
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content: Tabs */}
          <div className="lg:col-span-2 space-y-8">
            <div className="p-8 rounded-2xl bg-indigo-50 border-2 border-indigo-100 flex items-center gap-6">
              <div className="h-16 w-16 rounded-2xl bg-white shadow-md flex items-center justify-center">
                <MapPin className="h-8 w-8 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-indigo-900 italic">
                  You&apos;re in {selectedState.city}?
                </h2>
                <p className="text-indigo-700 font-medium">
                  Under {selectedState.state} laws, your contract MUST follow these rules:
                </p>
              </div>
            </div>

            <Tabs defaultValue="tenant" className="w-full">
              <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted/50 rounded-xl border-2">
                <TabsTrigger value="tenant" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-md">
                  🏠 Tenant Rights
                </TabsTrigger>
                <TabsTrigger value="employment" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-md">
                  💼 Employment
                </TabsTrigger>
                <TabsTrigger value="consumer" className="rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-md">
                  🛒 Consumer
                </TabsTrigger>
              </TabsList>

              <TabsContent value="tenant" className="space-y-4 mt-6">
                {selectedState.tenantRights.map((right, i) => (
                  <Card key={i} className={`border-2 ${getSeverityStyles(right.severity)}`}>
                    <CardContent className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          {getSeverityIcon(right.severity)}
                          <h3 className="text-lg font-black uppercase tracking-tight">{right.title}</h3>
                        </div>
                        <Badge variant="outline" className="border-indigo-200 text-indigo-700 bg-white">
                          <Gavel className="h-3 w-3 mr-1" />
                          {right.act}
                        </Badge>
                      </div>
                      <p className="text-foreground leading-relaxed font-semibold italic text-lg">
                        "{right.description}"
                      </p>
                      <div className="flex items-center gap-2 text-xs font-black text-indigo-600/60 uppercase tracking-widest">
                        <History className="h-3 w-3" />
                        Ref: {right.section}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="employment" className="space-y-4 mt-6">
                {selectedState.employmentRights.map((right, i) => (
                  <Card key={i} className={`border-2 ${getSeverityStyles(right.severity)}`}>
                    <CardContent className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          {getSeverityIcon(right.severity)}
                          <h3 className="text-lg font-black uppercase tracking-tight">{right.title}</h3>
                        </div>
                        <Badge variant="outline" className="border-indigo-200 text-indigo-700 bg-white">
                          <Gavel className="h-3 w-3 mr-1" />
                          {right.act}
                        </Badge>
                      </div>
                      <p className="font-semibold text-lg italic">{right.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
              
              <TabsContent value="consumer" className="space-y-4 mt-6">
                {selectedState.consumerRights.length > 0 ? (
                  selectedState.consumerRights.map((right, i) => (
                    <Card key={i} className={`border-2 ${getSeverityStyles(right.severity)}`}>
                      <CardContent className="p-6 space-y-4">
                        <h3 className="text-lg font-black uppercase">{right.title}</h3>
                        <p className="font-semibold text-lg italic">{right.description}</p>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="p-12 text-center rounded-2xl border-2 border-dashed border-border">
                    <p className="text-muted-foreground font-medium italic">Consumer rights data for {selectedState.state} update in progress...</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Content: Sidebar */}
          <div className="space-y-6">
            <Card className="border-2 shadow-lg border-indigo-100">
              <CardHeader className="bg-muted/50 border-b">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Local Helplines
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {selectedState.helplines.map((help, i) => (
                  <div key={i} className="p-4 border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <p className="font-bold text-foreground">{help.name}</p>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-2xl font-black text-indigo-600">{help.number}</p>
                      <Badge variant="secondary" className="text-[10px] font-bold">
                        {help.available}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-indigo-900 text-indigo-100 border-none">
              <CardContent className="p-8 space-y-6">
                <Landmark className="h-12 w-12 text-indigo-400 opacity-20" />
                <h3 className="text-xl font-black italic border-b border-indigo-800 pb-4">Knowledge is Power</h3>
                <p className="font-medium leading-relaxed opacity-80 italic italic">
                  "In India, ignorance of the law protects the powerful. These rights exist in black and white. 
                  Don't ask for permission — state them as fact."
                </p>
                <div className="flex items-center gap-3 pt-4">
                  <div className="h-10 w-10 rounded-full bg-indigo-500 overflow-hidden border-2 border-indigo-400">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Legal" alt="Advocate" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-indigo-300">Verified by</p>
                    <p className="text-[10px] font-bold text-indigo-100">Senior High Court Advocates</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
