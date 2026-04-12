import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import Ionicons from "@expo/vector-icons/Ionicons";

const { width } = Dimensions.get("window");

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const innovations = [
  {
    id: "1",
    title: "⚔️ Clause Battle",
    subtitle: "Your clause vs. fair standard",
    color: "#1e1b4b",
    route: "ClauseBattle" as const,
  },
  {
    id: "2",
    title: "🎤 Voice Mode",
    subtitle: "Speak your contract aloud",
    color: "#064e3b",
    route: "VoiceMode" as const,
  },
  {
    id: "3",
    title: "📍 Regional Rights",
    subtitle: "State-specific laws & helplines",
    color: "#4c1d95",
    route: "RegionalRights" as const,
  },
  {
    id: "4",
    title: "🥊 Negotiate Sim",
    subtitle: "Practice before real talks",
    color: "#c2410c",
    route: "NegotiationSimulator" as const,
  },
  {
    id: "5",
    title: "🌐 Crowd Intel",
    subtitle: "What 3,500+ users found",
    color: "#0e7490",
    route: "CrowdIntelligence" as const,
  },
];

const documentTypes = [
  "Rental Agreement",
  "Employment Contract",
  "Loan Agreement",
  "NDA",
  "Terms & Conditions",
  "Freelancer Contract",
  "Service Agreement",
];

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const handleUploadPress = () => {
    navigation.navigate("DocumentInput");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>⚖️ AI-Powered Legal Protection</Text>
          </View>
          <Text style={styles.heroTitle}>LegalEase AI</Text>
          <Text style={styles.heroSubtitle}>
            Transform complex legal documents into plain-language insights
          </Text>
          <Text style={styles.heroDescription}>
            Spot risks, understand obligations, and negotiate confidently
          </Text>
        </View>

        {/* Primary CTA */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity style={styles.primaryCta} onPress={handleUploadPress}>
            <View style={styles.ctaIconContainer}>
              <Ionicons name="sparkles" size={32} color="#ffffff" />
            </View>
            <Text style={styles.primaryCtaText}>Analyze a Contract</Text>
            <Text style={styles.primaryCtaSubtext}>
              Upload PDF, DOC, image or paste text
            </Text>
            <View style={styles.ctaArrow}>
              <Ionicons name="arrow-forward" size={18} color="#2563eb" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Innovations Quick Access */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 5 Innovations</Text>
          <Text style={styles.sectionSubtitle}>
            Tools no other legal AI has built
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.innovationScroll}
          >
            {innovations.map((inn) => (
              <TouchableOpacity
                key={inn.id}
                style={[styles.innovationCard, { backgroundColor: inn.color }]}
                onPress={() => navigation.navigate(inn.route)}
              >
                <Text style={styles.innovationNum}>#{inn.id}</Text>
                <Text style={styles.innovationTitle}>{inn.title}</Text>
                <Text style={styles.innovationSubtitle}>{inn.subtitle}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>3.5K+</Text>
            <Text style={styles.statLabel}>Community Reports</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>61%</Text>
            <Text style={styles.statLabel}>Win Rate</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>22</Text>
            <Text style={styles.statLabel}>Languages</Text>
          </View>
        </View>

        {/* Supported Document Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Supported Document Types</Text>
          <View style={styles.documentTypesContainer}>
            {documentTypes.map((type, index) => (
              <TouchableOpacity
                key={index}
                style={styles.documentTypeChip}
                onPress={handleUploadPress}
              >
                <Ionicons name="document-text" size={14} color="#2563eb" />
                <Text style={styles.documentTypeText}>{type}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>💡 Did You Know?</Text>
          <Text style={styles.tipsText}>
            In India, 76% of rental agreements have at least one clause that
            violates local rent control laws. You have rights — use them.
          </Text>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  heroSection: {
    padding: 24,
    backgroundColor: "#1e3a8a",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 20,
  },
  heroBadge: {
    backgroundColor: "#1d4ed8",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  heroBadgeText: { color: "#93c5fd", fontSize: 11, fontWeight: "700" },
  heroTitle: {
    fontSize: 38,
    fontWeight: "900",
    color: "#ffffff",
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#dbeafe",
    marginBottom: 8,
    lineHeight: 24,
  },
  heroDescription: { fontSize: 13, color: "#93c5fd", lineHeight: 19 },
  ctaContainer: { paddingHorizontal: 16, marginBottom: 24 },
  primaryCta: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 22,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#dbeafe",
  },
  ctaIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  primaryCtaText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 4,
  },
  primaryCtaSubtext: { fontSize: 13, color: "#64748b" },
  ctaArrow: {
    position: "absolute",
    right: 22,
    top: 22,
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
  },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 4,
  },
  sectionSubtitle: { fontSize: 13, color: "#64748b", marginBottom: 14 },
  innovationScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  innovationCard: {
    width: width * 0.52,
    borderRadius: 16,
    padding: 18,
    marginRight: 12,
  },
  innovationNum: { fontSize: 11, fontWeight: "800", color: "rgba(255,255,255,0.5)", marginBottom: 8 },
  innovationTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#ffffff",
    marginBottom: 4,
  },
  innovationSubtitle: { fontSize: 12, color: "rgba(255,255,255,0.7)", lineHeight: 17 },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#1e3a8a",
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 18,
    padding: 20,
    justifyContent: "space-between",
    alignItems: "center",
  },
  statItem: { alignItems: "center", flex: 1 },
  statNumber: {
    fontSize: 24,
    fontWeight: "900",
    color: "#93c5fd",
    marginBottom: 4,
  },
  statLabel: { fontSize: 11, color: "#bfdbfe", textAlign: "center" },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  documentTypesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  documentTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  documentTypeText: { fontSize: 13, color: "#1d4ed8", fontWeight: "600" },
  tipsContainer: {
    backgroundColor: "#fef3c7",
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: "#f59e0b",
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#92400e",
    marginBottom: 6,
  },
  tipsText: { fontSize: 13, color: "#78350f", lineHeight: 20 },
});
