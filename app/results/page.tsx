"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Scale,
  ChevronLeft,
  FileText,
  AlertTriangle,
  Calendar,
  MessageSquare,
  BookOpen,
  ListChecks,
  User,
  BarChart3,
  Download,
  RefreshCw,
  Menu,
  X,
  PhoneCall,
  ShieldAlert,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Disclaimer } from "@/components/disclaimer";
import { useDocument } from "@/lib/document-context";

import { VerdictCard } from "@/components/results/verdict-card";
import { ClauseCard } from "@/components/results/clause-card";
import { PowerBalanceMeter } from "@/components/results/power-balance-meter";
import { Timeline } from "@/components/results/timeline";
import { NegotiationScripts } from "@/components/results/negotiation-script";
import { RightsAwareness } from "@/components/results/rights-awareness";
import { RedFlags } from "@/components/results/red-flags";
import { ObligationsTable } from "@/components/results/obligations-table";
import { FinalRecommendations } from "@/components/results/final-recommendations";
import { generatePdfReport } from "@/lib/generate-pdf";
import { getExecutiveMetrics, getRiskEscalation } from "@/lib/risk-alert";
import { toast } from "sonner";

const sections = [
  { id: "verdict", label: "Verdict", icon: Scale },
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "overview", label: "Overview", icon: FileText },
  { id: "clauses", label: "Clauses", icon: FileText },
  { id: "obligations", label: "Obligations", icon: User },
  { id: "red-flags", label: "Red Flags", icon: AlertTriangle },
  { id: "power-balance", label: "Power Balance", icon: BarChart3 },
  { id: "timeline", label: "Timeline", icon: Calendar },
  { id: "negotiation", label: "Negotiation", icon: MessageSquare },
  { id: "rights", label: "Rights", icon: BookOpen },
  { id: "recommendations", label: "Final", icon: ListChecks },
];

export default function ResultsPage() {
  const router = useRouter();
  const { analysisResult, documentInput, reset } = useDocument();
  const [activeSection, setActiveSection] = useState("verdict");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedHotline, setCopiedHotline] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!analysisResult) {
      router.push("/");
    }
  }, [analysisResult, router]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );

    Object.values(sectionRefs.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [analysisResult]);

  const scrollToSection = (id: string) => {
    const element = sectionRefs.current[id];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setMobileNavOpen(false);
    }
  };

  const handleNewAnalysis = () => {
    reset();
    router.push("/");
  };

  const handleDownloadPdf = () => {
    if (analysisResult) {
      try {
        generatePdfReport(analysisResult, documentInput);
        toast.success("PDF report downloaded successfully");
      } catch (error) {
        console.error("PDF generation error:", error);
        toast.error("Failed to generate PDF. Please try again.");
      }
    }
  };

  if (!analysisResult) {
    return null;
  }

  const result = analysisResult;
  const riskAlert = getRiskEscalation(result);
  const executiveMetrics = getExecutiveMetrics(result);
  const tollFreeNumber =
    process.env.NEXT_PUBLIC_GOVT_TOLL_FREE ??
    process.env.NEXT_PUBLIC_LEGALEASE_TOLL_FREE ??
    "1800-11-4000";
  const hotlineHref = `tel:${tollFreeNumber.replace(/[^\d+]/g, "") || tollFreeNumber}`;
  const fallbackContacts = result.rights_awareness.useful_contacts.filter(
    (contact) => /\d/.test(contact.contact),
  );

  const handleCopyHotline = async () => {
    try {
      await navigator.clipboard.writeText(tollFreeNumber);
      setCopiedHotline(true);
      toast.success("Helpline number copied");
      setTimeout(() => setCopiedHotline(false), 1800);
    } catch {
      toast.error("Could not copy number. Please copy it manually.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-backdrop-filter:bg-card/80">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push("/")}
              >
                <ChevronLeft className="h-5 w-5" />
                <span className="sr-only">Back</span>
              </Button>
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground hidden sm:inline">
                  LegalEase AI
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleNewAnalysis}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">New Analysis</span>
              </Button>

              {/* Mobile Nav Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileNavOpen(!mobileNavOpen)}
              >
                {mobileNavOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileNavOpen && (
            <nav className="lg:hidden py-4 border-t mt-3">
              <div className="flex flex-wrap gap-2">
                {sections.map((section) => (
                  <Button
                    key={section.id}
                    variant={activeSection === section.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => scrollToSection(section.id)}
                    className="gap-1.5"
                  >
                    <section.icon className="h-3.5 w-3.5" />
                    {section.label}
                  </Button>
                ))}
              </div>
            </nav>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-8">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden lg:block">
            <nav className="sticky top-24 space-y-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeSection === section.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <section.icon className="h-4 w-4" />
                  {section.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="space-y-8">
            {/* Disclaimer Banner */}
            <Disclaimer variant="banner" />

            {/* Verdict Section */}
            <section
              id="verdict"
              ref={(el) => {
                sectionRefs.current["verdict"] = el;
              }}
              className="scroll-mt-24"
            >
              <VerdictCard result={result} />
            </section>

            <section
              id="dashboard"
              ref={(el) => {
                sectionRefs.current["dashboard"] = el;
              }}
              className="scroll-mt-24"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Executive Risk Dashboard
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {executiveMetrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-lg border bg-muted/40 p-3"
                      >
                        <p className="text-xs text-muted-foreground">
                          {metric.label}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {metric.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {riskAlert.shouldEscalate && (
                    <div
                      className={`rounded-lg border p-4 ${
                        riskAlert.severity === "high"
                          ? "border-red-300 bg-red-50"
                          : "border-amber-300 bg-amber-50"
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-2">
                          <p className="flex items-center gap-2 text-sm font-semibold text-red-700">
                            <ShieldAlert className="h-4 w-4" />
                            High Or Unusual Risk Detected
                          </p>
                          <p className="text-sm text-red-700">
                            Call legal or government support before signing this
                            agreement.
                          </p>
                          <ul className="list-disc space-y-1 pl-5 text-sm text-red-700">
                            {riskAlert.reasons.map((reason) => (
                              <li key={reason}>{reason}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="flex w-full flex-col gap-2 sm:w-auto">
                          <Button
                            asChild
                            className="gap-2 bg-red-700 hover:bg-red-800"
                          >
                            <a href={hotlineHref}>
                              <PhoneCall className="h-4 w-4" />
                              Call Government Helpline: {tollFreeNumber}
                            </a>
                          </Button>
                          <Button
                            variant="outline"
                            className="gap-2 border-red-300 bg-white/80 text-red-700 hover:bg-red-100"
                            onClick={handleCopyHotline}
                          >
                            {copiedHotline ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                            {copiedHotline ? "Copied" : "Copy Helpline Number"}
                          </Button>
                        </div>
                      </div>

                      {fallbackContacts.length > 0 && (
                        <div className="mt-3 rounded-md border border-red-200 bg-white/70 p-3">
                          <p className="text-xs font-medium text-red-800">
                            Additional support contacts
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {fallbackContacts.slice(0, 3).map((contact) => (
                              <Button
                                key={`${contact.organization}-${contact.contact}`}
                                asChild
                                size="sm"
                                variant="outline"
                                className="gap-1.5 border-red-300 text-red-700 hover:bg-red-100"
                              >
                                <a
                                  href={`tel:${contact.contact.replace(/[^\d+]/g, "") || contact.contact}`}
                                >
                                  <PhoneCall className="h-3.5 w-3.5" />
                                  {contact.organization}: {contact.contact}
                                </a>
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Document Overview */}
            <section
              id="overview"
              ref={(el) => {
                sectionRefs.current["overview"] = el;
              }}
              className="scroll-mt-24"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Document Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Document Type
                      </p>
                      <p className="font-medium text-foreground">
                        {result.document_overview.type}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Governing Law
                      </p>
                      <p className="font-medium text-foreground">
                        {result.document_overview.governing_law ||
                          "Not specified"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Total Clauses Analyzed
                      </p>
                      <p className="font-medium text-foreground">
                        {result.document_overview.total_clauses}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium text-foreground">
                        {result.document_overview.dates.duration ||
                          "Not specified"}
                      </p>
                    </div>
                  </div>

                  {/* Parties */}
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Parties Involved
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.document_overview.parties.map((party, index) => (
                        <Badge key={index} variant="secondary">
                          {party}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Purpose */}
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      In Simple Terms
                    </p>
                    <p className="text-foreground">
                      {result.document_overview.purpose_simple}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Clauses Section */}
            <section
              id="clauses"
              ref={(el) => {
                sectionRefs.current["clauses"] = el;
              }}
              className="scroll-mt-24"
            >
              <h2 className="text-xl font-bold text-foreground mb-4">
                Clause-by-Clause Breakdown
              </h2>
              <div className="space-y-4">
                {result.clauses.map((clause, index) => (
                  <ClauseCard key={index} clause={clause} />
                ))}
              </div>
            </section>

            {/* Obligations */}
            <section
              id="obligations"
              ref={(el) => {
                sectionRefs.current["obligations"] = el;
              }}
              className="scroll-mt-24"
            >
              <ObligationsTable obligations={result.obligations} />
            </section>

            {/* Red Flags */}
            <section
              id="red-flags"
              ref={(el) => {
                sectionRefs.current["red-flags"] = el;
              }}
              className="scroll-mt-24"
            >
              <RedFlags flags={result.red_flags} />
            </section>

            {/* Power Balance */}
            <section
              id="power-balance"
              ref={(el) => {
                sectionRefs.current["power-balance"] = el;
              }}
              className="scroll-mt-24"
            >
              <PowerBalanceMeter powerBalance={result.power_balance} />
            </section>

            {/* Timeline */}
            <section
              id="timeline"
              ref={(el) => {
                sectionRefs.current["timeline"] = el;
              }}
              className="scroll-mt-24"
            >
              <Timeline dates={result.critical_dates} />
            </section>

            {/* Negotiation Scripts */}
            <section
              id="negotiation"
              ref={(el) => {
                sectionRefs.current["negotiation"] = el;
              }}
              className="scroll-mt-24"
            >
              <NegotiationScripts scripts={result.negotiation_scripts} />
            </section>

            {/* Rights Awareness */}
            <section
              id="rights"
              ref={(el) => {
                sectionRefs.current["rights"] = el;
              }}
              className="scroll-mt-24"
            >
              <RightsAwareness rights={result.rights_awareness} />
            </section>

            {/* Final Recommendations */}
            <section
              id="recommendations"
              ref={(el) => {
                sectionRefs.current["recommendations"] = el;
              }}
              className="scroll-mt-24"
            >
              <FinalRecommendations verdict={result.verdict} />
            </section>

            {/* Action Buttons */}
            <div className="sticky bottom-0 bg-background/95 backdrop-blur border-t py-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
              <div className="flex flex-wrap gap-3 justify-center">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={handleDownloadPdf}
                >
                  <Download className="h-4 w-4" />
                  Download PDF Report
                </Button>
                <Button onClick={handleNewAnalysis} className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Analyze Another Document
                </Button>
              </div>
            </div>

            {/* Footer Disclaimer */}
            <Disclaimer />
          </main>
        </div>
      </div>
    </div>
  );
}
