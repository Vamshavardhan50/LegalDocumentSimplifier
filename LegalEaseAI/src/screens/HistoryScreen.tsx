import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";

interface HistoryItem {
  id: string;
  documentType: string;
  date: string;
  fairnessScore: number;
  location: string;
  redFlags: number;
}

const MOCK_HISTORY: HistoryItem[] = [
  {
    id: "1",
    documentType: "Rental Agreement",
    date: "Apr 10, 2026",
    fairnessScore: 34,
    location: "Bangalore, Karnataka",
    redFlags: 5,
  },
  {
    id: "2",
    documentType: "Employment Contract",
    date: "Apr 7, 2026",
    fairnessScore: 61,
    location: "Mumbai, Maharashtra",
    redFlags: 2,
  },
  {
    id: "3",
    documentType: "Loan Agreement",
    date: "Mar 28, 2026",
    fairnessScore: 22,
    location: "Delhi",
    redFlags: 8,
  },
  {
    id: "4",
    documentType: "NDA",
    date: "Mar 15, 2026",
    fairnessScore: 78,
    location: "Hyderabad",
    redFlags: 1,
  },
];

function getScoreColor(score: number): string {
  if (score >= 70) return "#10b981";
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
}

export default function HistoryScreen() {
  const [history] = useState<HistoryItem[]>(MOCK_HISTORY);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analysis History</Text>
        <Text style={styles.subtitle}>Your previously analyzed documents</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {history.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={56} color="#94a3b8" />
            <Text style={styles.emptyTitle}>No history yet</Text>
            <Text style={styles.emptySubtitle}>
              Analyze a document to see it here
            </Text>
          </View>
        ) : (
          history.map((item) => (
            <View key={item.id} style={styles.historyCard}>
              <View style={styles.cardTop}>
                <View style={styles.docTypeChip}>
                  <Ionicons name="document-text" size={14} color="#2563eb" />
                  <Text style={styles.docTypeText}>{item.documentType}</Text>
                </View>
                <Text style={styles.dateText}>{item.date}</Text>
              </View>
              <View style={styles.cardMid}>
                <Text style={styles.locationText}>📍 {item.location}</Text>
              </View>
              <View style={styles.cardBottom}>
                <View style={styles.scoreContainer}>
                  <Text style={styles.scoreLabel}>Fairness Score</Text>
                  <Text
                    style={[
                      styles.scoreValue,
                      { color: getScoreColor(item.fairnessScore) },
                    ]}
                  >
                    {item.fairnessScore}/100
                  </Text>
                </View>
                <View style={styles.flagsContainer}>
                  <Ionicons name="warning" size={14} color="#ef4444" />
                  <Text style={styles.flagsText}>
                    {item.redFlags} red flag{item.redFlags !== 1 ? "s" : ""}
                  </Text>
                </View>
              </View>
              <View style={styles.scoreBarBg}>
                <View
                  style={[
                    styles.scoreBarFill,
                    {
                      width: `${item.fairnessScore}%`,
                      backgroundColor: getScoreColor(item.fairnessScore),
                    },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    padding: 20,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  title: { fontSize: 26, fontWeight: "800", color: "#0f172a", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#64748b" },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: "#1e293b" },
  emptySubtitle: { fontSize: 14, color: "#64748b" },
  historyCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  docTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#eff6ff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  docTypeText: { fontSize: 13, color: "#1d4ed8", fontWeight: "700" },
  dateText: { fontSize: 12, color: "#64748b" },
  cardMid: {},
  locationText: { fontSize: 13, color: "#475569" },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scoreContainer: {},
  scoreLabel: { fontSize: 11, color: "#64748b" },
  scoreValue: { fontSize: 18, fontWeight: "900" },
  flagsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fef2f2",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  flagsText: { fontSize: 12, color: "#ef4444", fontWeight: "700" },
  scoreBarBg: {
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    overflow: "hidden",
  },
  scoreBarFill: { height: "100%", borderRadius: 3 },
});
