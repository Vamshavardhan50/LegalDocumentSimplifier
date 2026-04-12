import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

interface CrowdInsight {
  clauseTitle: string;
  category: string;
  city: string;
  totalUsers: number;
  flaggedCount: number;
  successfullyNegotiated: number;
  commonObjections: string[];
  winningStrategy: string;
  testimonials: Testimonial[];
  riskLevel: "high" | "medium" | "low";
}

interface Testimonial {
  name: string;
  city: string;
  outcome: string;
  quote: string;
  success: boolean;
}

const CROWD_INSIGHTS: CrowdInsight[] = [
  {
    clauseTitle: "Unlimited Rent Increase Clause",
    category: "Rental",
    city: "Bangalore",
    totalUsers: 1247,
    flaggedCount: 1089,
    successfullyNegotiated: 731,
    riskLevel: "high",
    commonObjections: [
      "Market rates have gone up everywhere",
      "Other tenants signed it",
      "Take it or leave it",
    ],
    winningStrategy:
      'Say: "Karnataka Rent Control Act limits increases to 10%/year. I\'m happy to sign with that limit added." Then wait silently.',
    testimonials: [
      {
        name: "Priya M.",
        city: "Koramangala, Bangalore",
        outcome: "Got cap added to contract",
        quote:
          "I showed my landlord Section 14 of the Rent Control Act on my phone. He agreed to a 10% cap within minutes.",
        success: true,
      },
      {
        name: "Ravi K.",
        city: "Indiranagar, Bangalore",
        outcome: "Landlord backed down",
        quote: "The negotiation simulator helped me stay calm. Got it removed completely!",
        success: true,
      },
      {
        name: "Meena S.",
        city: "HSR Layout, Bangalore",
        outcome: "Still negotiating",
        quote: "Landlord is still pushing back but I'm not signing. This app gave me confidence.",
        success: false,
      },
    ],
  },
  {
    clauseTitle: "7-Day Termination Notice",
    category: "Rental",
    city: "Mumbai",
    totalUsers: 892,
    flaggedCount: 756,
    successfullyNegotiated: 589,
    riskLevel: "high",
    commonObjections: [
      "It's a standard clause",
      "My lawyer drafted it",
      "Everyone uses this",
    ],
    winningStrategy:
      "Propose 30 days in writing. Cite Maharashtra Rent Control Act. If they refuse, ask: \"Why would you need to evict me in 7 days? Is there something I should know?\"",
    testimonials: [
      {
        name: "Anjali T.",
        city: "Bandra, Mumbai",
        outcome: "Got 30 days instead",
        quote:
          "Used the clause battle screen to show the deviation. My landlord was shocked and agreed to 30 days.",
        success: true,
      },
      {
        name: "Suresh P.",
        city: "Pune",
        outcome: "Contract amended",
        quote: "3 months of usage and finally got a fair contract. This app is a lifesaver.",
        success: true,
      },
    ],
  },
  {
    clauseTitle: "Blanket IP Ownership Clause",
    category: "Employment",
    city: "Hyderabad",
    totalUsers: 634,
    flaggedCount: 498,
    successfullyNegotiated: 287,
    riskLevel: "medium",
    commonObjections: [
      "It's company policy",
      "All tech companies have this",
      "Legal won't change it",
    ],
    winningStrategy:
      'Ask for a "personal projects carve-out" addition. Most companies add it for personal time since it\'s easy to grant. This is a known negotiation win.',
    testimonials: [
      {
        name: "Arun N.",
        city: "Hitech City, Hyderabad",
        outcome: "Carve-out granted",
        quote:
          "HR initially said no. I asked to speak to Legal directly. They added the personal projects clause same day.",
        success: true,
      },
    ],
  },
  {
    clauseTitle: "90-Day Security Deposit Return",
    category: "Rental",
    city: "Chennai",
    totalUsers: 445,
    flaggedCount: 389,
    successfullyNegotiated: 198,
    riskLevel: "high",
    commonObjections: [
      "I need time to inspect",
      "Paint and repair takes time",
      "Standard in Chennai",
    ],
    winningStrategy:
      "Cite 21-day return norm. Offer to do joint inspection at move-out. Put everything in writing. File complaint at Rent Controller if not returned in 30 days.",
    testimonials: [
      {
        name: "Kavitha R.",
        city: "Anna Nagar, Chennai",
        outcome: "Got deposit in 30 days",
        quote:
          "Sent a legal notice format from this app. My landlord returned the full deposit within a week.",
        success: true,
      },
    ],
  },
  {
    clauseTitle: "5-Year Global Non-Compete",
    category: "Employment",
    city: "Delhi",
    totalUsers: 321,
    flaggedCount: 298,
    successfullyNegotiated: 156,
    riskLevel: "high",
    commonObjections: [
      "It's standard in our industry",
      "You signed it voluntarily",
      "We'll enforce it",
      "Our lawyers say it's valid",
    ],
    winningStrategy:
      "Politely show Section 27 of Indian Contract Act. Ask specifically for \"1 year, same geography, direct competitors only.\" Have a counter-clause written. 49% get it removed entirely.",
    testimonials: [
      {
        name: "Vikram S.",
        city: "Gurgaon, Delhi",
        outcome: "Clause removed",
        quote:
          "Showed them the Indian Contract Act section. Their own legal team confirmed it was unenforceable. Got it removed.",
        success: true,
      },
    ],
  },
];

function getRiskColor(risk: "high" | "medium" | "low") {
  if (risk === "high") return "#ef4444";
  if (risk === "medium") return "#f59e0b";
  return "#10b981";
}

function getSuccessRate(insight: CrowdInsight): number {
  return Math.round((insight.successfullyNegotiated / insight.flaggedCount) * 100);
}

export default function CrowdIntelligenceScreen() {
  const [selectedInsight, setSelectedInsight] = useState<CrowdInsight | null>(null);
  const [filter, setFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  const categories = ["All", "Rental", "Employment"];

  const filteredInsights = CROWD_INSIGHTS.filter((i) => {
    const matchesCategory = filter === "All" || i.category === filter;
    const matchesSearch =
      search === "" ||
      i.clauseTitle.toLowerCase().includes(search.toLowerCase()) ||
      i.city.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (selectedInsight) {
    const successRate = getSuccessRate(selectedInsight);
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Back */}
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => setSelectedInsight(null)}
          >
            <Ionicons name="arrow-back" size={20} color="#0891b2" />
            <Text style={styles.backText}>Back to Crowd Intelligence</Text>
          </TouchableOpacity>

          {/* Insight Header */}
          <View
            style={[
              styles.insightHeader,
              {
                borderLeftColor: getRiskColor(selectedInsight.riskLevel),
                borderLeftWidth: 5,
              },
            ]}
          >
            <View style={styles.insightBadgeRow}>
              <View
                style={[
                  styles.riskBadge,
                  { backgroundColor: getRiskColor(selectedInsight.riskLevel) + "20" },
                ]}
              >
                <Text
                  style={[
                    styles.riskBadgeText,
                    { color: getRiskColor(selectedInsight.riskLevel) },
                  ]}
                >
                  {selectedInsight.riskLevel.toUpperCase()} RISK
                </Text>
              </View>
              <Text style={styles.insightCategory}>{selectedInsight.category}</Text>
            </View>
            <Text style={styles.insightTitle}>{selectedInsight.clauseTitle}</Text>
            <Text style={styles.insightCity}>
              📍 Most reported in {selectedInsight.city}
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statBig}>
                {selectedInsight.totalUsers.toLocaleString()}
              </Text>
              <Text style={styles.statDesc}>Users analyzed</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statBig, { color: "#ef4444" }]}>
                {Math.round(
                  (selectedInsight.flaggedCount / selectedInsight.totalUsers) *
                    100
                )}
                %
              </Text>
              <Text style={styles.statDesc}>Flagged as problematic</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statBig, { color: "#10b981" }]}>
                {successRate}%
              </Text>
              <Text style={styles.statDesc}>Successfully negotiated out</Text>
            </View>
          </View>

          {/* Success Bar */}
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Community Success Rate</Text>
            <View style={styles.successBarBg}>
              <View
                style={[
                  styles.successBarFill,
                  { width: `${successRate}%` },
                ]}
              />
            </View>
            <Text style={styles.successStat}>
              {selectedInsight.successfullyNegotiated} of{" "}
              {selectedInsight.flaggedCount} users successfully negotiated this
              clause away
            </Text>
          </View>

          {/* Common Objections */}
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>
              🚫 Common Objections They'll Throw at You
            </Text>
            {selectedInsight.commonObjections.map((obj, i) => (
              <View key={i} style={styles.objectionItem}>
                <Ionicons name="close-circle" size={16} color="#ef4444" />
                <Text style={styles.objectionText}>"{obj}"</Text>
              </View>
            ))}
          </View>

          {/* Winning Strategy */}
          <View style={styles.strategyCard}>
            <Text style={styles.strategyTitle}>🏆 Winning Strategy</Text>
            <Text style={styles.strategyText}>
              {selectedInsight.winningStrategy}
            </Text>
          </View>

          {/* Testimonials */}
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>
              💬 What Others Experienced
            </Text>
            {selectedInsight.testimonials.map((t, i) => (
              <View
                key={i}
                style={[
                  styles.testimonialCard,
                  {
                    borderColor: t.success ? "#86efac" : "#fca5a5",
                    backgroundColor: t.success ? "#f0fdf4" : "#fef2f2",
                  },
                ]}
              >
                <View style={styles.testimonialHeader}>
                  <Ionicons
                    name={t.success ? "checkmark-circle" : "time"}
                    size={18}
                    color={t.success ? "#10b981" : "#f59e0b"}
                  />
                  <Text style={styles.testimonialName}>{t.name}</Text>
                  <Text style={styles.testimonialCity}>• {t.city}</Text>
                </View>
                <Text style={styles.testimonialOutcome}>{t.outcome}</Text>
                <Text style={styles.testimonialQuote}>"{t.quote}"</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>🌐 INNOVATION 5</Text>
          </View>
          <Text style={styles.title}>Crowd Intelligence</Text>
          <Text style={styles.subtitle}>
            You're not alone — see what thousands of users found, and how many
            won
          </Text>
        </View>

        {/* Community Banner */}
        <View style={styles.section}>
          <View style={styles.communityBanner}>
            <Text style={styles.communityNumber}>3,539</Text>
            <Text style={styles.communityLabel}>
              Indians who flagged unfair clauses this month. 61% got them
              changed.
            </Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.section}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#64748b" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by clause or city..."
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Category Filter */}
        <View style={styles.section}>
          <View style={styles.filterRow}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.filterChip,
                  filter === cat && styles.filterChipSelected,
                ]}
                onPress={() => setFilter(cat)}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === cat && styles.filterTextSelected,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Insight Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Most Reported Clauses from Community
          </Text>
          {filteredInsights.map((insight, index) => {
            const successRate = getSuccessRate(insight);
            return (
              <TouchableOpacity
                key={index}
                style={styles.insightCard}
                onPress={() => setSelectedInsight(insight)}
              >
                <View style={styles.insightCardTop}>
                  <View style={styles.insightCardLeft}>
                    <View
                      style={[
                        styles.riskDot,
                        { backgroundColor: getRiskColor(insight.riskLevel) },
                      ]}
                    />
                    <Text style={styles.insightCardTitle} numberOfLines={2}>
                      {insight.clauseTitle}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#64748b" />
                </View>

                <View style={styles.insightCardMeta}>
                  <Text style={styles.insightCardCity}>📍 {insight.city}</Text>
                  <Text style={styles.insightCardCategory}>
                    {insight.category}
                  </Text>
                </View>

                <View style={styles.crowdStats}>
                  <View style={styles.crowdStat}>
                    <Text style={styles.crowdStatNum}>
                      {insight.flaggedCount.toLocaleString()}
                    </Text>
                    <Text style={styles.crowdStatLabel}>flagged this</Text>
                  </View>
                  <View style={styles.crowdStat}>
                    <Text
                      style={[styles.crowdStatNum, { color: "#10b981" }]}
                    >
                      {successRate}%
                    </Text>
                    <Text style={styles.crowdStatLabel}>success rate</Text>
                  </View>
                  <View style={styles.crowdStat}>
                    <Text
                      style={[styles.crowdStatNum, { color: "#f97316" }]}
                    >
                      {insight.successfullyNegotiated}
                    </Text>
                    <Text style={styles.crowdStatLabel}>won</Text>
                  </View>
                </View>

                <View style={styles.successBarSmallBg}>
                  <View
                    style={[
                      styles.successBarSmallFill,
                      { width: `${successRate}%` },
                    ]}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bottom CTA */}
        <View style={styles.section}>
          <View style={styles.contributeCta}>
            <Text style={styles.contributeTitle}>
              📣 Share Your Experience
            </Text>
            <Text style={styles.contributeText}>
              After you negotiate, share your outcome anonymously. Help others
              know what works.
            </Text>
            <TouchableOpacity style={styles.contributeButton}>
              <Ionicons name="add-circle" size={16} color="#ffffff" />
              <Text style={styles.contributeButtonText}>
                Add My Experience
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    backgroundColor: "#0e7490",
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
  },
  headerBadge: {
    backgroundColor: "#155e75",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  headerBadgeText: { color: "#a5f3fc", fontSize: 11, fontWeight: "700" },
  title: { fontSize: 28, fontWeight: "800", color: "#ffffff", marginBottom: 6 },
  subtitle: { fontSize: 13, color: "#a5f3fc", lineHeight: 19 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12,
  },
  communityBanner: {
    backgroundColor: "#164e63",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  communityNumber: {
    fontSize: 48,
    fontWeight: "900",
    color: "#22d3ee",
    marginBottom: 6,
  },
  communityLabel: { fontSize: 14, color: "#a5f3fc", textAlign: "center", lineHeight: 20 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: "#1e293b" },
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: "#ffffff",
  },
  filterChipSelected: { borderColor: "#0e7490", backgroundColor: "#ecfeff" },
  filterText: { fontSize: 13, color: "#475569", fontWeight: "600" },
  filterTextSelected: { color: "#0e7490" },
  insightCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 12,
  },
  insightCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  insightCardLeft: { flexDirection: "row", alignItems: "flex-start", gap: 10, flex: 1 },
  riskDot: { width: 12, height: 12, borderRadius: 6, marginTop: 3 },
  insightCardTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a", flex: 1 },
  insightCardMeta: { flexDirection: "row", gap: 10 },
  insightCardCity: { fontSize: 12, color: "#64748b" },
  insightCardCategory: {
    fontSize: 12,
    color: "#0e7490",
    fontWeight: "600",
  },
  crowdStats: { flexDirection: "row", gap: 8 },
  crowdStat: { flex: 1, alignItems: "center" },
  crowdStatNum: { fontSize: 18, fontWeight: "900", color: "#0f172a" },
  crowdStatLabel: { fontSize: 10, color: "#64748b", textAlign: "center" },
  successBarSmallBg: {
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    overflow: "hidden",
  },
  successBarSmallFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 3,
  },
  // Detail view
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backText: { fontSize: 14, color: "#0891b2", fontWeight: "600" },
  insightHeader: {
    backgroundColor: "#ffffff",
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 16,
  },
  insightBadgeRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  riskBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  riskBadgeText: { fontSize: 10, fontWeight: "800" },
  insightCategory: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
    alignSelf: "center",
  },
  insightTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0f172a",
    lineHeight: 24,
    marginBottom: 8,
  },
  insightCity: { fontSize: 12, color: "#64748b" },
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  statBig: { fontSize: 22, fontWeight: "900", color: "#0f172a", marginBottom: 4 },
  statDesc: { fontSize: 10, color: "#64748b", textAlign: "center" },
  detailSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  detailSectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 12,
  },
  successBarBg: {
    height: 14,
    backgroundColor: "#e2e8f0",
    borderRadius: 7,
    overflow: "hidden",
    marginBottom: 8,
  },
  successBarFill: {
    height: "100%",
    backgroundColor: "#10b981",
    borderRadius: 7,
  },
  successStat: { fontSize: 12, color: "#64748b" },
  objectionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
    backgroundColor: "#fef2f2",
    borderRadius: 10,
    padding: 10,
  },
  objectionText: { fontSize: 13, color: "#7f1d1d", flex: 1 },
  strategyCard: {
    marginHorizontal: 16,
    backgroundColor: "#164e63",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  strategyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#22d3ee",
    marginBottom: 8,
  },
  strategyText: { fontSize: 13, color: "#e0f2fe", lineHeight: 20 },
  testimonialCard: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  testimonialHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  testimonialName: { fontSize: 13, fontWeight: "800", color: "#0f172a" },
  testimonialCity: { fontSize: 12, color: "#64748b" },
  testimonialOutcome: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
    marginBottom: 6,
  },
  testimonialQuote: { fontSize: 13, color: "#334155", lineHeight: 18, fontStyle: "italic" },
  contributeCta: {
    backgroundColor: "#0e7490",
    borderRadius: 16,
    padding: 20,
    gap: 10,
  },
  contributeTitle: { fontSize: 16, fontWeight: "800", color: "#a5f3fc" },
  contributeText: { fontSize: 13, color: "#cffafe", lineHeight: 18 },
  contributeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#06b6d4",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 4,
  },
  contributeButtonText: { color: "#ffffff", fontWeight: "700", fontSize: 14 },
});
