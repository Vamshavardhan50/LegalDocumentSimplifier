import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

interface StateRights {
  state: string;
  city: string;
  flag: string;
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
    tenantRights: [
      {
        title: "Rent Increase Limit",
        description:
          "Your landlord CANNOT increase rent more than 10% per year. Any clause exceeding this is illegal.",
        act: "Karnataka Rent Control Act 2001",
        section: "Section 14",
        severity: "protect",
      },
      {
        title: "Security Deposit Cap",
        description:
          "Security deposit cannot exceed 10 months rent for residential property. Demand full receipt.",
        act: "Karnataka Rent Control Act 2001",
        section: "Section 23",
        severity: "protect",
      },
      {
        title: "Eviction Notice Period",
        description:
          "Landlord must give minimum 3 months written notice before eviction, not 7 days.",
        act: "Karnataka Rent Control Act 2001",
        section: "Section 21",
        severity: "protect",
      },
      {
        title: "Essential Services",
        description:
          "Landlord cannot cut off electricity, water or essential services as coercion.",
        act: "Transfer of Property Act 1882",
        section: "Section 108(e)",
        severity: "caution",
      },
    ],
    employmentRights: [
      {
        title: "Minimum Wage",
        description:
          "Karnataka minimum wage for unskilled workers: ₹13,000/m. ₹16,000/m for skilled.",
        act: "Karnataka Minimum Wages Rules",
        section: "Notification 2024",
        severity: "info",
      },
      {
        title: "Gratuity Entitlement",
        description:
          "After 5 years of service, you're entitled to gratuity. Employer cannot waive this.",
        act: "Payment of Gratuity Act 1972",
        section: "Section 4",
        severity: "protect",
      },
    ],
    consumerRights: [
      {
        title: "Unfair Trade Practice",
        description:
          "File complaint within 2 years of the cause. You can get up to ₹50 lakh compensation.",
        act: "Consumer Protection Act 2019",
        section: "Section 2(47)",
        severity: "info",
      },
    ],
    helplines: [
      { name: "Karnataka Legal Services", number: "15100", available: "24/7" },
      {
        name: "Tenant Helpline BBMP",
        number: "080-22975555",
        available: "Mon-Sat 9AM-5PM",
      },
      {
        name: "Labour Department Karnataka",
        number: "1800-425-1970",
        available: "Mon-Fri 10AM-5PM",
      },
      {
        name: "Consumer Forum Karnataka",
        number: "1800-425-3399",
        available: "Mon-Sat 9AM-6PM",
      },
    ],
  },
  {
    state: "Maharashtra",
    city: "Mumbai",
    flag: "🦁",
    tenantRights: [
      {
        title: "Pagdi System Protection",
        description:
          "Under Rent Control Act, tenants in pagdi/ownership properties have strong protection against eviction.",
        act: "Maharashtra Rent Control Act 1999",
        section: "Section 16",
        severity: "protect",
      },
      {
        title: "Rent Standard",
        description:
          "Standard rent fixed by court cannot be exceeded. File for standard rent determination if overcharged.",
        act: "Maharashtra Rent Control Act 1999",
        section: "Section 11",
        severity: "protect",
      },
      {
        title: "Notice to Quit",
        description:
          "In Mumbai, landlord must give 30 days notice in writing for month-to-month tenancy.",
        act: "Transfer of Property Act 1882",
        section: "Section 106",
        severity: "caution",
      },
    ],
    employmentRights: [
      {
        title: "Shops Act Protection",
        description:
          "Shops and Establishment Act protects against wrongful termination. 1 month notice required.",
        act: "Maharashtra Shops & Establishments Act 2017",
        section: "Section 66",
        severity: "protect",
      },
    ],
    consumerRights: [
      {
        title: "Builder Delay Compensation",
        description:
          "Builder must compensate for possession delay at 2%/month of flat value.",
        act: "RERA Maharashtra",
        section: "Section 18",
        severity: "protect",
      },
    ],
    helplines: [
      {
        name: "Maharashtra Legal Services",
        number: "15100",
        available: "24/7",
      },
      {
        name: "RERA Maharashtra Helpline",
        number: "022-68111500",
        available: "Mon-Fri 10AM-6PM",
      },
      {
        name: "Consumer Forum Mumbai",
        number: "1800-22-5985",
        available: "Mon-Sat 9AM-5PM",
      },
    ],
  },
  {
    state: "Delhi",
    city: "New Delhi",
    flag: "🏛️",
    tenantRights: [
      {
        title: "DDA Flat Rights",
        description:
          "DDA flat allottees have strong anti-eviction protection. Cannot be evicted without Housing Board approval.",
        act: "Delhi Rent Control Act 1958",
        section: "Section 14",
        severity: "protect",
      },
      {
        title: "Rent Receipt Mandatory",
        description:
          "Landlord must provide rent receipt for every payment. Denial is an offense.",
        act: "Delhi Rent Control Act 1958",
        section: "Section 18",
        severity: "info",
      },
    ],
    employmentRights: [
      {
        title: "Minimum Wage Delhi",
        description:
          "Unskilled: ₹16,792/m, Semi-skilled: ₹18,499/m, Skilled: ₹20,357/m (2024 rates).",
        act: "Minimum Wages Act 1948",
        section: "Delhi Notification 2024",
        severity: "info",
      },
    ],
    consumerRights: [
      {
        title: "Food Safety",
        description:
          "Report adulterated food to FSSAI. Penalty up to ₹10 lakh for manufacturer.",
        act: "Food Safety and Standards Act 2006",
        section: "Section 59",
        severity: "info",
      },
    ],
    helplines: [
      {
        name: "Delhi Legal Services",
        number: "1516",
        available: "24/7",
      },
      {
        name: "Delhi Police Legal Cell",
        number: "100",
        available: "24/7",
      },
      {
        name: "Consumer Forum Delhi",
        number: "1800-11-4000",
        available: "Mon-Fri 9AM-5PM",
      },
    ],
  },
  {
    state: "Tamil Nadu",
    city: "Chennai",
    flag: "🌊",
    tenantRights: [
      {
        title: "TN Rent Control",
        description:
          "Landlord must approach Rent Controller court for eviction — self-help eviction is illegal.",
        act: "Tamil Nadu Buildings (Lease & Rent Control) Act 1960",
        section: "Section 10",
        severity: "protect",
      },
    ],
    employmentRights: [
      {
        title: "Equal Pay",
        description:
          "Equal pay for equal work — gender discrimination in wages is illegal.",
        act: "Equal Remuneration Act 1976",
        section: "Section 4",
        severity: "protect",
      },
    ],
    consumerRights: [],
    helplines: [
      { name: "Tamil Nadu State Legal Services", number: "15100", available: "24/7" },
      { name: "Consumer Helpline TN", number: "1800-102-1800", available: "Mon-Sat 9AM-6PM" },
    ],
  },
];

function getSeverityColor(severity: "protect" | "caution" | "info"): string {
  if (severity === "protect") return "#10b981";
  if (severity === "caution") return "#f59e0b";
  return "#3b82f6";
}

function getSeverityBg(severity: "protect" | "caution" | "info"): string {
  if (severity === "protect") return "#f0fdf4";
  if (severity === "caution") return "#fffbeb";
  return "#eff6ff";
}

type RightCategory = "tenant" | "employment" | "consumer";

export default function RegionalRightsScreen() {
  const [selectedState, setSelectedState] = useState<StateRights>(
    REGIONAL_DATA[0]
  );
  const [activeCategory, setActiveCategory] = useState<RightCategory>("tenant");

  const rights =
    activeCategory === "tenant"
      ? selectedState.tenantRights
      : activeCategory === "employment"
      ? selectedState.employmentRights
      : selectedState.consumerRights;

  const callHelpline = async (number: string) => {
    const url = `tel:${number.replace(/[^0-9+]/g, "")}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>📍 INNOVATION 3</Text>
          </View>
          <Text style={styles.title}>Regional Rights Engine</Text>
          <Text style={styles.subtitle}>
            Hyper-local Indian law — exact acts, sections & helplines for your
            state
          </Text>
        </View>

        {/* State Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Select Your State</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.stateRow}>
              {REGIONAL_DATA.map((state) => (
                <TouchableOpacity
                  key={state.state}
                  style={[
                    styles.stateChip,
                    selectedState.state === state.state &&
                      styles.stateChipSelected,
                  ]}
                  onPress={() => setSelectedState(state)}
                >
                  <Text style={styles.stateFlag}>{state.flag}</Text>
                  <Text
                    style={[
                      styles.stateLabel,
                      selectedState.state === state.state &&
                        styles.stateLabelSelected,
                    ]}
                  >
                    {state.state}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Location Banner */}
        <View style={styles.section}>
          <View style={styles.locationBanner}>
            <Ionicons name="location" size={20} color="#7c3aed" />
            <View style={styles.locationText}>
              <Text style={styles.locationCity}>
                You're in {selectedState.city}?
              </Text>
              <Text style={styles.locationAct}>
                Under {selectedState.state} laws — here are YOUR rights:
              </Text>
            </View>
          </View>
        </View>

        {/* Category Tabs */}
        <View style={styles.section}>
          <View style={styles.categoryTabs}>
            {(
              [
                { key: "tenant", label: "🏠 Tenant", icon: "home" },
                { key: "employment", label: "💼 Employment", icon: "briefcase" },
                { key: "consumer", label: "🛒 Consumer", icon: "cart" },
              ] as const
            ).map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.categoryTab,
                  activeCategory === cat.key && styles.categoryTabSelected,
                ]}
                onPress={() => setActiveCategory(cat.key)}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    activeCategory === cat.key && styles.categoryTabTextSelected,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Rights List */}
        <View style={styles.section}>
          {rights.length === 0 ? (
            <View style={styles.emptyRights}>
              <Text style={styles.emptyRightsText}>
                Rights data for this category coming soon for {selectedState.state}.
              </Text>
            </View>
          ) : (
            rights.map((right, index) => (
              <View
                key={index}
                style={[
                  styles.rightCard,
                  { backgroundColor: getSeverityBg(right.severity) },
                ]}
              >
                <View style={styles.rightCardHeader}>
                  <View
                    style={[
                      styles.rightIconBg,
                      {
                        backgroundColor:
                          getSeverityColor(right.severity) + "20",
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        right.severity === "protect"
                          ? "shield-checkmark"
                          : right.severity === "caution"
                          ? "warning"
                          : "information-circle"
                      }
                      size={18}
                      color={getSeverityColor(right.severity)}
                    />
                  </View>
                  <Text style={styles.rightTitle}>{right.title}</Text>
                </View>
                <Text style={styles.rightDescription}>{right.description}</Text>
                <View style={styles.actBadge}>
                  <Ionicons name="library" size={12} color="#7c3aed" />
                  <Text style={styles.actText}>
                    {right.act} — {right.section}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Helplines */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>📞 Helplines in {selectedState.state}</Text>
          {selectedState.helplines.map((helpline, index) => (
            <TouchableOpacity
              key={index}
              style={styles.helplineCard}
              onPress={() => callHelpline(helpline.number)}
            >
              <View style={styles.helplineLeft}>
                <Text style={styles.helplineName}>{helpline.name}</Text>
                <Text style={styles.helplineAvailable}>{helpline.available}</Text>
              </View>
              <View style={styles.helplineCallButton}>
                <Ionicons name="call" size={18} color="#ffffff" />
                <Text style={styles.helplineNumber}>{helpline.number}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Legal Tip Banner */}
        <View style={styles.section}>
          <View style={styles.legalTipBanner}>
            <Text style={styles.legalTipTitle}>⚖️ Know Your Rights</Text>
            <Text style={styles.legalTipText}>
              In India, ignorance of the law protects landlords and employers —
              not you. These rights exist in black and white. Show this to them.
            </Text>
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
    backgroundColor: "#4c1d95",
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
  },
  headerBadge: {
    backgroundColor: "#5b21b6",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  headerBadgeText: { color: "#c4b5fd", fontSize: 11, fontWeight: "700" },
  title: { fontSize: 28, fontWeight: "800", color: "#ffffff", marginBottom: 6 },
  subtitle: { fontSize: 13, color: "#c4b5fd", lineHeight: 19 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12,
  },
  stateRow: { flexDirection: "row", gap: 8 },
  stateChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: "#ffffff",
  },
  stateChipSelected: {
    borderColor: "#7c3aed",
    backgroundColor: "#f5f3ff",
  },
  stateFlag: { fontSize: 18 },
  stateLabel: { fontSize: 13, color: "#475569", fontWeight: "600" },
  stateLabelSelected: { color: "#7c3aed" },
  locationBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#f5f3ff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ddd6fe",
  },
  locationText: { flex: 1 },
  locationCity: { fontSize: 16, fontWeight: "800", color: "#4c1d95" },
  locationAct: { fontSize: 12, color: "#7c3aed", marginTop: 2 },
  categoryTabs: { flexDirection: "row", gap: 8 },
  categoryTab: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  categoryTabSelected: { borderColor: "#7c3aed", backgroundColor: "#f5f3ff" },
  categoryTabText: { fontSize: 12, color: "#475569", fontWeight: "600" },
  categoryTabTextSelected: { color: "#7c3aed" },
  emptyRights: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  emptyRightsText: { color: "#64748b", textAlign: "center", lineHeight: 20 },
  rightCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  rightCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  rightIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  rightTitle: { fontSize: 15, fontWeight: "800", color: "#0f172a", flex: 1 },
  rightDescription: {
    fontSize: 13,
    color: "#334155",
    lineHeight: 20,
    marginBottom: 10,
  },
  actBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ede9fe",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: "flex-start",
  },
  actText: { fontSize: 11, color: "#7c3aed", fontWeight: "700" },
  helplineCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  helplineLeft: { flex: 1 },
  helplineName: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
  helplineAvailable: { fontSize: 11, color: "#64748b", marginTop: 2 },
  helplineCallButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#7c3aed",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  helplineNumber: { fontSize: 13, color: "#ffffff", fontWeight: "700" },
  legalTipBanner: {
    backgroundColor: "#1e1b4b",
    borderRadius: 16,
    padding: 20,
  },
  legalTipTitle: { fontSize: 16, fontWeight: "800", color: "#a5b4fc", marginBottom: 8 },
  legalTipText: { fontSize: 13, color: "#c7d2fe", lineHeight: 20 },
});
