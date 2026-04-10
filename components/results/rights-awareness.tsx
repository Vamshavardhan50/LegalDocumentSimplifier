"use client";

import { BookOpen, Scale, AlertTriangle, Phone, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { AnalysisResult } from '@/lib/types';

interface RightsAwarenessProps {
  rights: AnalysisResult['rights_awareness'];
}

export function RightsAwareness({ rights }: RightsAwarenessProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          Know Your Rights
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Legal protections and resources based on your location
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Rights */}
        {rights.key_rights.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
              <Scale className="h-4 w-4 text-primary" />
              Your Key Rights
            </h4>
            <div className="space-y-3">
              {rights.key_rights.map((right, index) => (
                <div key={index} className="rounded-lg border bg-card p-4">
                  <p className="font-medium text-foreground">{right.right}</p>
                  <p className="text-sm text-primary mt-1 font-mono">
                    {right.law_reference}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    <span className="font-medium">Example:</span> {right.example}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Applicable Laws */}
        {rights.applicable_laws.length > 0 && (
          <Accordion type="single" collapsible>
            <AccordionItem value="laws">
              <AccordionTrigger className="text-sm font-medium">
                Applicable Laws ({rights.applicable_laws.length})
              </AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-2 pt-2">
                  {rights.applicable_laws.map((law, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-primary mt-1">•</span>
                      <span className="text-muted-foreground">{law}</span>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}

        {/* Common Violations */}
        {rights.common_violations.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Watch Out For
            </h4>
            <div className="rounded-lg bg-warning/10 border border-warning/30 p-4">
              <ul className="space-y-2">
                {rights.common_violations.map((violation, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="text-warning-foreground mt-0.5">•</span>
                    <span className="text-warning-foreground">{violation}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* What to do if violated */}
        {rights.what_to_do_if_violated && (
          <div>
            <h4 className="font-medium text-foreground mb-3">
              If Your Rights Are Violated
            </h4>
            <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
              {rights.what_to_do_if_violated}
            </div>
          </div>
        )}

        {/* Useful Contacts */}
        {rights.useful_contacts.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              Helpful Resources
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {rights.useful_contacts.map((contact, index) => (
                <div key={index} className="rounded-lg border bg-card p-3">
                  <p className="font-medium text-foreground text-sm">
                    {contact.organization}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {contact.purpose}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <ExternalLink className="h-3 w-3 text-primary" />
                    <span className="text-xs text-primary font-mono">
                      {contact.contact}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
