import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

interface ClauseTemplate {
  category: string;
  yourClause: string;
  fairClause: string;
  deviationScore: number;
  severity: "low" | "medium" | "high";
  tip: string;
}

const INDUSTRY_TEMPLATES: ClauseTemplate[] = [
  {
    category: "Notice Period (Termination)",
    yourClause: "Either party may terminate this agreement with 7 days notice.",
    fairClause:
      "Either party may terminate this agreement with 30 days written notice.",
    deviationScore: 76,
    severity: "high",
    tip:
      'Industry standard is 30 days. Your clause gives 76% less notice — demand "30 days" before signing.',
  },
  {
    category: "Rent Increase Cap",
    yourClause:
      "Landlord may increase rent at any time at their sole discretion.",
    fairClause:
      "Rent may not increase more than 10% per year with 60 days written notice.",
    deviationScore: 95,
    severity: "high",
    tip:
      "Uncapped rent hikes are flagged as predatory. Karnataka Rent Control Act limits increases to ≤10%/year.",
  },
  {
    category: "Security Deposit Refund",
    yourClause: "Security deposit will be refunded within 90 days of vacation.",
    fairClause:
      "Security deposit will be refunded within 21 days of vacation with itemized deductions.",
    deviationScore: 71,
    severity: "high",
    tip:
      "90 days is 4× the fair standard. Most tenant laws require return within 21–30 days.",
  },
  {
    category: "Non-Compete Clause",
    yourClause:
      "Employee shall not work in any related field globally for 5 years post-employment.",
    fairClause:
      "Employee shall not directly compete within the same city for 1 year post-employment.",
    deviationScore: 88,
    severity: "high",
    tip:
      "Global 5-year bans are typically unenforceable. A 1-year, same-city restriction is considered fair.",
  },
  {
    category: "Liability Cap",
    yourClause:
      "Company's maximum liability shall not exceed ₹100 regardless of damages.",
    fairClause:
      "Company's liability shall not exceed the total amount paid by the customer in the past 12 months.",
    deviationScore: 92,
    severity: "high",
    tip:
      "A ₹100 cap is effectively zero liability protection. Push for a 12-month fee refund cap minimum.",
  },
  {
    category: "Auto Renewal",
    yourClause: "Contract auto-renews unless cancelled 1 day before expiry.",
    fairClause:
      "Contract auto-renews unless cancelled 30 days before expiry with reminder notification.",
    deviationScore: 60,
    severity: "medium",
    tip:
      "A 1-day cancellation window is a trap. 30 days with reminders is the fair standard.",
  },
  {
    category: "Late Payment Penalty",
    yourClause: "Late payment incurs 5% compound daily interest.",
    fairClause: "Late payment incurs 2% per month simple interest after 15-day grace period.",
    deviationScore: 85,
    severity: "high",
    tip:
      "5% daily compound interest is predatory and often illegal. 2%/month with a grace period is fair.",
  },
  {
    category: "Intellectual Property",
    yourClause: "All work created by employee belongs to the company forever.",
    fairClause:
      "Work created during employment hours using company resources belongs to company; personal projects are yours.",
    deviationScore: 50,
    severity: "medium",
    tip:
      "Blanket IP assignment including personal time is overreaching. Demand a personal projects carve-out.",
  },
];

function getSeverityColor(severity: "low" | "medium" | "high"): string {
  if (severity === "high") return "#ef4444";
  if (severity === "medium") return "#f59e0b";
  return "#10b981";
}

function getDeviationBg(score: number): string {
  if (score >= 70) return "#fef2f2";
  if (score >= 40) return "#fffbeb";
  return "#f0fdf4";
}

export default function ClauseBattleScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [customYourClause, setCustomYourClause] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const selectedTemplate = INDUSTRY_TEMPLATES.find(
    (t) => t.category === selectedCategory
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>⚔️ INNOVATION 1</Text>
          </View>
          <Text style={styles.title}>Clause Battle</Text>
          <Text style={styles.subtitle}>
            Your clause vs. the industry-fair standard — see the real gap
          </Text>
        </View>

        {/* Category Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Select a Clause Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {INDUSTRY_TEMPLATES.map((t) => (
                <TouchableOpacity
                  key={t.category}
                  style={[
                    styles.categoryChip,
                    selectedCategory === t.category &&
                      styles.categoryChipSelected,
                    { borderColor: getSeverityColor(t.severity) },
                  ]}
                  onPress={() =>
                    setSelectedCategory(
                      selectedCategory === t.category ? null : t.category
                    )
                  }
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      selectedCategory === t.category &&
                        styles.categoryChipTextSelected,
                    ]}
                  >
                    {t.category}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Battle Card */}
        {selectedTemplate && (
          <View style={styles.battleCard}>
            <View style={styles.battleHeader}>
              <Text style={styles.battleTitle}>{selectedTemplate.category}</Text>
              <View
                style={[
                  styles.severityBadge,
                  {
                    backgroundColor:
                      getSeverityColor(selectedTemplate.severity) + "20",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.severityText,
                    { color: getSeverityColor(selectedTemplate.severity) },
                  ]}
                >
                  {selectedTemplate.severity.toUpperCase()} RISK
                </Text>
              </View>
            </View>

            {/* Deviation Meter */}
            <View style={styles.deviationContainer}>
              <Text style={styles.deviationLabel}>Deviation from Fair Standard</Text>
              <View style={styles.deviationBarBg}>
                <View
                  style={[
                    styles.deviationBarFill,
                    {
                      width: `${selectedTemplate.deviationScore}%`,
                      backgroundColor: getSeverityColor(selectedTemplate.severity),
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.deviationScore,
                  { color: getSeverityColor(selectedTemplate.severity) },
                ]}
              >
                {selectedTemplate.deviationScore}% WORSE than standard
              </Text>
            </View>

            {/* Side-by-Side Comparison */}
            <View style={styles.comparisonRow}>
              <View style={[styles.clauseBox, styles.yourClauseBox]}>
                <View style={styles.clauseBoxHeader}>
                  <Ionicons name="close-circle" size={18} color="#ef4444" />
                  <Text style={styles.yourClauseLabel}>YOUR CLAUSE</Text>
                </View>
                <Text style={styles.clauseText}>
                  {selectedTemplate.yourClause}
                </Text>
              </View>

              <View style={styles.vsCircle}>
                <Text style={styles.vsText}>VS</Text>
              </View>

              <View style={[styles.clauseBox, styles.fairClauseBox]}>
                <View style={styles.clauseBoxHeader}>
                  <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                  <Text style={styles.fairClauseLabel}>FAIR CLAUSE</Text>
                </View>
                <Text style={styles.clauseText}>
                  {selectedTemplate.fairClause}
                </Text>
              </View>
            </View>

            {/* Tip */}
            <View style={styles.tipBox}>
              <Ionicons name="bulb" size={18} color="#f59e0b" />
              <Text style={styles.tipText}>{selectedTemplate.tip}</Text>
            </View>

            <TouchableOpacity style={styles.negotiateButton}>
              <Ionicons name="chatbubbles" size={16} color="#ffffff" />
              <Text style={styles.negotiateButtonText}>
                Practice Negotiating This Clause →
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* All Templates List */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>All Clause Comparisons</Text>
          {INDUSTRY_TEMPLATES.map((template, index) => (
            <TouchableOpacity
              key={index}
              style={styles.templateCard}
              onPress={() =>
                setExpandedIndex(expandedIndex === index ? null : index)
              }
            >
              <View style={styles.templateCardHeader}>
                <View style={styles.templateLeft}>
                  <View
                    style={[
                      styles.severityDot,
                      { backgroundColor: getSeverityColor(template.severity) },
                    ]}
                  />
                  <Text style={styles.templateCategory}>{template.category}</Text>
                </View>
                <View style={styles.templateRight}>
                  <Text
                    style={[
                      styles.templateScore,
                      { color: getSeverityColor(template.severity) },
                    ]}
                  >
                    -{template.deviationScore}%
                  </Text>
                  <Ionicons
                    name={expandedIndex === index ? "chevron-up" : "chevron-down"}
                    size={16}
                    color="#64748b"
                  />
                </View>
              </View>

              {expandedIndex === index && (
                <View style={styles.templateExpanded}>
                  <View style={styles.miniComparison}>
                    <View
                      style={[styles.miniClause, { backgroundColor: "#fef2f2" }]}
                    >
                      <Text style={styles.miniLabel}>❌ Your Clause</Text>
                      <Text style={styles.miniText}>{template.yourClause}</Text>
                    </View>
                    <View
                      style={[styles.miniClause, { backgroundColor: "#f0fdf4" }]}
                    >
                      <Text style={styles.miniLabel}>✅ Fair Clause</Text>
                      <Text style={styles.miniText}>{template.fairClause}</Text>
                    </View>
                  </View>
                  <Text style={styles.miniTip}>💡 {template.tip}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Custom Clause Entry */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.customToggle}
            onPress={() => setShowCustom(!showCustom)}
          >
            <Ionicons
              name={showCustom ? "chevron-up" : "add-circle"}
              size={20}
              color="#2563eb"
            />
            <Text style={styles.customToggleText}>
              Paste Your Own Clause for Review
            </Text>
          </TouchableOpacity>

          {showCustom && (
            <View style={styles.customCard}>
              <TextInput
                style={styles.customInput}
                multiline
                textAlignVertical="top"
                placeholder="Paste your contract clause here..."
                value={customYourClause}
                onChangeText={setCustomYourClause}
              />
              <TouchableOpacity style={styles.analyzeClauseButton}>
                <Ionicons name="sparkles" size={16} color="#ffffff" />
                <Text style={styles.analyzeClauseText}>Analyze This Clause</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    backgroundColor: "#1e1b4b",
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
  },
  headerBadge: {
    backgroundColor: "#4f46e5",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  headerBadgeText: { color: "#a5b4fc", fontSize: 11, fontWeight: "700" },
  title: { fontSize: 28, fontWeight: "800", color: "#ffffff", marginBottom: 6 },
  subtitle: { fontSize: 14, color: "#a5b4fc", lineHeight: 20 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12,
  },
  chipRow: { flexDirection: "row", gap: 8 },
  categoryChip: {
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#ffffff",
    marginBottom: 4,
  },
  categoryChipSelected: { backgroundColor: "#1e1b4b" },
  categoryChipText: { fontSize: 12, color: "#475569", fontWeight: "600" },
  categoryChipTextSelected: { color: "#ffffff" },
  battleCard: {
    marginHorizontal: 16,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  battleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 8,
  },
  battleTitle: { fontSize: 16, fontWeight: "800", color: "#0f172a", flex: 1 },
  severityBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  severityText: { fontSize: 10, fontWeight: "800" },
  deviationContainer: { marginBottom: 20 },
  deviationLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 8,
  },
  deviationBarBg: {
    height: 10,
    backgroundColor: "#e2e8f0",
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 6,
  },
  deviationBarFill: { height: "100%", borderRadius: 5 },
  deviationScore: { fontSize: 14, fontWeight: "800" },
  comparisonRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  clauseBox: { flex: 1, borderRadius: 12, padding: 12, borderWidth: 1 },
  yourClauseBox: { backgroundColor: "#fef2f2", borderColor: "#fca5a5" },
  fairClauseBox: { backgroundColor: "#f0fdf4", borderColor: "#86efac" },
  clauseBoxHeader: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 8 },
  yourClauseLabel: { fontSize: 10, fontWeight: "800", color: "#ef4444" },
  fairClauseLabel: { fontSize: 10, fontWeight: "800", color: "#10b981" },
  clauseText: { fontSize: 12, color: "#1e293b", lineHeight: 18 },
  vsCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#1e1b4b",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
  vsText: { color: "#ffffff", fontSize: 8, fontWeight: "900" },
  tipBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#fffbeb",
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  tipText: { flex: 1, fontSize: 12, color: "#92400e", lineHeight: 18 },
  negotiateButton: {
    backgroundColor: "#4f46e5",
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  negotiateButtonText: { color: "#ffffff", fontWeight: "700", fontSize: 14 },
  templateCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  templateCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  templateLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  templateRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  severityDot: { width: 10, height: 10, borderRadius: 5 },
  templateCategory: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
    flex: 1,
  },
  templateScore: { fontSize: 13, fontWeight: "800" },
  templateExpanded: { marginTop: 12 },
  miniComparison: { gap: 8, marginBottom: 10 },
  miniClause: { borderRadius: 10, padding: 10 },
  miniLabel: { fontSize: 10, fontWeight: "800", marginBottom: 4 },
  miniText: { fontSize: 12, color: "#1e293b", lineHeight: 18 },
  miniTip: { fontSize: 12, color: "#92400e", lineHeight: 18 },
  customToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    backgroundColor: "#eff6ff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  customToggleText: { fontSize: 14, color: "#2563eb", fontWeight: "600" },
  customCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 12,
  },
  customInput: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#1e293b",
    backgroundColor: "#f8fafc",
  },
  analyzeClauseButton: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  analyzeClauseText: { color: "#ffffff", fontWeight: "700", fontSize: 14 },
});
