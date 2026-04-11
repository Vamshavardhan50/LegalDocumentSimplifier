import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import Ionicons from "@expo/vector-icons/Ionicons";

const { width } = Dimensions.get("window");

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const features = [
  {
    id: "1",
    title: "Plain Language Translation",
    description: "Turn legal jargon into simple, understandable language",
    icon: "language",
    color: "#3b82f6",
  },
  {
    id: "2",
    title: "Risk Detection",
    description: "Spot hidden risks and unfair clauses automatically",
    icon: "warning",
    color: "#ef4444",
  },
  {
    id: "3",
    title: "Power Balance Analysis",
    description: "See who has more leverage in the agreement",
    icon: "scale",
    color: "#10b981",
  },
  {
    id: "4",
    title: "Negotiation Scripts",
    description: "Get ready-to-use phrases for tough conversations",
    icon: "chatbubbles",
    color: "#8b5cf6",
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

  const handlePasteText = () => {
    navigation.navigate("DocumentInput");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>LegalEase AI</Text>
          <Text style={styles.heroSubtitle}>
            Transform complex legal documents into plain-language insights
          </Text>
          <Text style={styles.heroDescription}>
            Spot risks, understand obligations, and negotiate confidently with
            AI-powered analysis
          </Text>
        </View>

        {/* Primary CTAs */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity
            style={styles.primaryCta}
            onPress={handleUploadPress}
          >
            <View style={styles.ctaIconContainer}>
              <Ionicons name="document-attach" size={32} color="#ffffff" />
            </View>
            <Text style={styles.primaryCtaText}>Upload Document</Text>
            <Text style={styles.primaryCtaSubtext}>PDF, DOC, or images</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryCta}
            onPress={handlePasteText}
          >
            <View
              style={[styles.ctaIconContainer, { backgroundColor: "#dbeafe" }]}
            >
              <Ionicons name="clipboard" size={32} color="#2563eb" />
            </View>
            <Text style={styles.secondaryCtaText}>Paste Text</Text>
            <Text style={styles.secondaryCtaSubtext}>
              Copy & paste document text
            </Text>
          </TouchableOpacity>
        </View>

        {/* Features Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How LegalEase Helps You</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.featuresScroll}
          >
            {features.map((feature) => (
              <View key={feature.id} style={styles.featureCard}>
                <View
                  style={[
                    styles.featureIcon,
                    { backgroundColor: `${feature.color}20` },
                  ]}
                >
                  <Ionicons
                    name={feature.icon as any}
                    size={32}
                    color={feature.color}
                  />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>
                  {feature.description}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Supported Document Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Supported Document Types</Text>
          <View style={styles.documentTypesContainer}>
            {documentTypes.map((type, index) => (
              <View key={index} style={styles.documentTypeChip}>
                <Ionicons name="document-text" size={16} color="#2563eb" />
                <Text style={styles.documentTypeText}>{type}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>10K+</Text>
            <Text style={styles.statLabel}>Documents Analyzed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>98%</Text>
            <Text style={styles.statLabel}>Accuracy Rate</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4.8★</Text>
            <Text style={styles.statLabel}>User Rating</Text>
          </View>
        </View>

        {/* Quick Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>💡 Quick Tip</Text>
          <Text style={styles.tipsText}>
            Always review termination clauses carefully. Look for notice
            periods, penalties, and renewal terms.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  heroSection: {
    padding: 24,
    backgroundColor: "#2563eb",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: "800",
    color: "#ffffff",
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#dbeafe",
    marginBottom: 12,
  },
  heroDescription: {
    fontSize: 14,
    color: "#93c5fd",
    lineHeight: 20,
  },
  ctaContainer: {
    padding: 20,
    gap: 16,
  },
  primaryCta: {
    backgroundColor: "#2563eb",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#1d4ed8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  primaryCtaText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
  },
  primaryCtaSubtext: {
    fontSize: 14,
    color: "#dbeafe",
  },
  secondaryCta: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  secondaryCtaText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  secondaryCtaSubtext: {
    fontSize: 14,
    color: "#64748b",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 16,
  },
  featuresScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  featureCard: {
    width: width * 0.7,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginRight: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },
  documentTypesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  documentTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  documentTypeText: {
    fontSize: 14,
    color: "#2563eb",
    fontWeight: "500",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    padding: 20,
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "800",
    color: "#2563eb",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#e2e8f0",
  },
  tipsContainer: {
    backgroundColor: "#fef3c7",
    marginHorizontal: 20,
    marginBottom: 32,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#f59e0b",
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#92400e",
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 14,
    color: "#92400e",
    lineHeight: 20,
  },
});

