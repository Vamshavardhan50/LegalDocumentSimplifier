import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { RootStackParamList } from "../navigation/AppNavigator";
import AnalysisDisplay from "../components/AnalysisDisplay";
import TimelineComponent from "../components/TimelineComponent";
import NegotiationScripts from "../components/NegotiationScripts";
import ExportTools from "../components/ExportTools";
import RightsAwareness from "../components/RightsAwareness";
import { useAnalysisStore } from "../store/analysisStore";
import { getExecutiveMetrics, getRiskEscalation } from "../utils/risk-alert";

type DashboardNavProp = NativeStackNavigationProp<RootStackParamList>;

export default function AnalysisDashboardScreen() {
  const navigation = useNavigation<DashboardNavProp>();
  const { analysisResult, analysisInput, clearAnalysis } = useAnalysisStore();

  if (!analysisResult) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={56} color="#94a3b8" />
          <Text style={styles.emptyTitle}>No Analysis Yet</Text>
          <Text style={styles.emptySubtitle}>
            Upload or paste a document first to generate results.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate("DocumentInput")}
          >
            <Text style={styles.backButtonText}>Go To Document Input</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const riskAlert = getRiskEscalation(analysisResult);
  const metrics = getExecutiveMetrics(analysisResult);
  const hotlineNumber =
    process.env.EXPO_PUBLIC_GOVT_TOLL_FREE ??
    process.env.EXPO_PUBLIC_LEGALEASE_TOLL_FREE ??
    "1800-11-4000";
  const normalizedHotline = hotlineNumber.replace(/[^\d+]/g, "");

  const handleCallHotline = async () => {
    const telUrl = `tel:${normalizedHotline || hotlineNumber}`;
    const supported = await Linking.canOpenURL(telUrl);
    if (supported) {
      await Linking.openURL(telUrl);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Analysis Dashboard</Text>
          <Text style={styles.subtitle}>
            {analysisInput?.documentType ?? "Document"} • Fairness Score:{" "}
            {analysisResult.fairness_score}/100
          </Text>
        </View>
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            clearAnalysis();
            navigation.navigate("DocumentInput");
          }}
        >
          <Ionicons name="refresh" size={16} color="#1d4ed8" />
          <Text style={styles.clearButtonText}>New</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <View style={styles.dashboardCard}>
          <Text style={styles.dashboardTitle}>Executive Dashboard</Text>
          <View style={styles.metricsGrid}>
            {metrics.map((metric) => (
              <View key={metric.label} style={styles.metricTile}>
                <Text style={styles.metricLabel}>{metric.label}</Text>
                <Text style={styles.metricValue}>{metric.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {riskAlert.shouldEscalate && (
          <View
            style={[
              styles.alertCard,
              riskAlert.severity === "high"
                ? styles.alertHigh
                : styles.alertWatch,
            ]}
          >
            <Text style={styles.alertTitle}>
              Immediate Escalation Recommended
            </Text>
            <Text style={styles.alertSubtitle}>
              This contract has high or unusual risk signals. Contact legal or
              government support before signing.
            </Text>
            {riskAlert.reasons.map((reason) => (
              <Text key={reason} style={styles.alertReason}>
                • {reason}
              </Text>
            ))}
            <TouchableOpacity
              style={styles.hotlineButton}
              onPress={handleCallHotline}
            >
              <Ionicons name="call-outline" size={16} color="#ffffff" />
              <Text style={styles.hotlineButtonText}>
                Call Government Helpline: {hotlineNumber}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <AnalysisDisplay analysis={analysisResult} />

        <TimelineComponent criticalDates={analysisResult.critical_dates} />

        <NegotiationScripts scripts={analysisResult.negotiation_scripts} />

        <RightsAwareness
          rights={analysisResult.rights_awareness}
          location={analysisInput?.location}
        />

        <ExportTools
          analysisResult={analysisResult}
          documentName={analysisInput?.documentType || "LegalEase_Analysis"}
          analysisInput={analysisInput}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: "#eff6ff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  clearButtonText: {
    color: "#1d4ed8",
    fontWeight: "700",
    fontSize: 12,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 12,
    gap: 12,
    paddingBottom: 28,
  },
  dashboardCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 12,
  },
  dashboardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 10,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metricTile: {
    width: "48%",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: "#64748b",
  },
  metricValue: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: "700",
    color: "#0f172a",
  },
  alertCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  alertHigh: {
    backgroundColor: "#fef2f2",
    borderColor: "#fca5a5",
  },
  alertWatch: {
    backgroundColor: "#fffbeb",
    borderColor: "#fcd34d",
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#991b1b",
  },
  alertSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: "#7f1d1d",
    lineHeight: 18,
  },
  alertReason: {
    marginTop: 6,
    fontSize: 12,
    color: "#7f1d1d",
  },
  hotlineButton: {
    marginTop: 10,
    backgroundColor: "#b91c1c",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  hotlineButtonText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
  },
  emptySubtitle: {
    marginTop: 6,
    textAlign: "center",
    color: "#64748b",
    lineHeight: 20,
  },
  backButton: {
    marginTop: 16,
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
