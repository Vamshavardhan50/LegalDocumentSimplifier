import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  Easing,
  Share,
  Alert,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { AnalysisResult } from "../../../lib/types";

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#f8fafc",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1f2937",
  },
  headerActions: {
    flexDirection: "row",
  },
  headerButton: {
    marginLeft: 12,
    padding: 8,
  },
  sectionContainer: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginLeft: 12,
  },
  sectionContent: {
    padding: 16,
    paddingTop: 0,
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ffffff",
    textTransform: "uppercase",
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#ffffff",
    textTransform: "uppercase",
  },
  scoreMeterContainer: {
    marginBottom: 16,
  },
  scoreMeterLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4b5563",
    marginBottom: 8,
  },
  scoreMeterBackground: {
    height: 12,
    backgroundColor: "#e5e7eb",
    borderRadius: 6,
    overflow: "hidden",
  },
  scoreMeterFill: {
    height: "100%",
    borderRadius: 6,
  },
  scoreMeterText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    marginTop: 8,
    textAlign: "right",
  },
  overviewContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 12,
  },
  overviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  overviewItem: {
    flex: 1,
    alignItems: "center",
    padding: 8,
  },
  overviewLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 4,
    marginBottom: 2,
  },
  overviewValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    textAlign: "center",
  },
  fairnessContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 16,
  },
  powerBalanceContainer: {
    marginTop: 16,
  },
  powerBalanceTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 12,
  },
  powerBalanceMeter: {
    flexDirection: "row",
    height: 24,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
  },
  powerBalanceUser: {
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
  },
  powerBalanceUserText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  powerBalanceOther: {
    backgroundColor: "#ef4444",
    justifyContent: "center",
    alignItems: "center",
  },
  powerBalanceOtherText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  powerBalanceVerdict: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 4,
  },
  powerBalanceExplanation: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 18,
  },
  clausesContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 12,
  },
  clauseCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  clauseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  clauseNumber: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1f2937",
    marginRight: 8,
  },
  clauseHeading: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    flex: 1,
  },
  clausePlainText: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
    marginBottom: 8,
  },
  clauseRiskReason: {
    fontSize: 12,
    color: "#6b7280",
    lineHeight: 16,
  },
  clauseImpact: {
    fontSize: 12,
    color: "#6b7280",
    lineHeight: 16,
    marginTop: 4,
  },
  bold: {
    fontWeight: "700",
  },
  moreText: {
    fontSize: 13,
    color: "#6b7280",
    textAlign: "center",
    fontStyle: "italic",
    marginTop: 8,
  },
  redFlagsContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 12,
  },
  redFlagCard: {
    backgroundColor: "#fef2f2",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  redFlagHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  redFlagClause: {
    fontSize: 13,
    fontWeight: "600",
    color: "#dc2626",
    marginLeft: 8,
    marginRight: 12,
  },
  redFlagProblem: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    flex: 1,
  },
  redFlagWhy: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
    marginBottom: 8,
  },
  redFlagWorstCase: {
    flexDirection: "row",
    fontSize: 12,
    color: "#6b7280",
    lineHeight: 16,
    marginBottom: 4,
  },
  redFlagAlternative: {
    flexDirection: "row",
    fontSize: 12,
    color: "#6b7280",
    lineHeight: 16,
  },
  datesContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 12,
  },
  dateCard: {
    backgroundColor: "#f0f9ff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  dateHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  dateEvent: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    marginLeft: 8,
    flex: 1,
  },
  dateDate: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
    marginBottom: 4,
  },
  dateAction: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
    marginBottom: 4,
  },
  dateConsequence: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
  },
  scriptsContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 12,
  },
  scriptCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  scriptHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  scriptClause: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
  },
  difficultyBadge: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#92400e",
  },
  scriptProblem: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
    marginBottom: 8,
  },
  scriptWhatToSay: {
    marginBottom: 8,
  },
  scriptDialogue: {
    fontSize: 13,
    fontStyle: "italic",
    color: "#374151",
    lineHeight: 18,
    marginTop: 4,
    paddingLeft: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#3b82f6",
  },
  scriptRevised: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
    marginBottom: 8,
  },
  scriptBackup: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 18,
  },
  verdictContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 16,
  },
  verdictBadge: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  verdictBadgeText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
  },
  verdictConditions: {
    marginBottom: 16,
  },
  verdictTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 8,
  },
  verdictCondition: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
    marginBottom: 4,
  },
  verdictChanges: {
    marginBottom: 16,
  },
  verdictChange: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
    marginBottom: 4,
  },
  verdictLawyer: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
  },
  footer: {
    padding: 16,
    backgroundColor: "#f8fafc",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    marginTop: 16,
  },
  footerText: {
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 8,
  },
  disclaimer: {
    fontSize: 11,
    color: "#9ca3af",
    textAlign: "center",
    fontStyle: "italic",
  },
});

interface AnalysisDisplayProps {
  analysis: AnalysisResult;
  onExport?: () => void;
  onShare?: () => void;
  onSave?: () => void;
}

interface CollapsibleSectionProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  backgroundColor?: string;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  icon,
  children,
  defaultExpanded = false,
  backgroundColor = "#f8fafc",
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [animation] = useState(new Animated.Value(defaultExpanded ? 1 : 0));

  const toggleSection = () => {
    const toValue = expanded ? 0 : 1;
    Animated.timing(animation, {
      toValue,
      duration: 300,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
    setExpanded(!expanded);
  };

  const rotateInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const heightInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1000],
  });

  return (
    <View style={[styles.sectionContainer, { backgroundColor }]}>
      <TouchableOpacity onPress={toggleSection} style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <Ionicons name={icon as any} size={22} color="#1e40af" />
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
          <Ionicons name="chevron-down" size={22} color="#64748b" />
        </Animated.View>
      </TouchableOpacity>
      <Animated.View
        style={{ maxHeight: heightInterpolate, overflow: "hidden" }}
      >
        {expanded && <View style={styles.sectionContent}>{children}</View>}
      </Animated.View>
    </View>
  );
};

const RiskBadge: React.FC<{
  rating: "GREEN" | "YELLOW" | "RED" | "HIGH" | "MEDIUM" | "LOW";
}> = ({ rating }) => {
  let color = "#10b981";
  let text = "Low";

  if (rating === "RED" || rating === "HIGH") {
    color = "#ef4444";
    text = "High";
  } else if (rating === "YELLOW" || rating === "MEDIUM") {
    color = "#f59e0b";
    text = "Medium";
  }

  return (
    <View style={[styles.riskBadge, { backgroundColor: color }]}>
      <Text style={styles.riskBadgeText}>{text}</Text>
    </View>
  );
};

const PriorityBadge: React.FC<{
  priority: "CRITICAL" | "IMPORTANT" | "ROUTINE";
}> = ({ priority }) => {
  let color = "#ef4444";
  if (priority === "IMPORTANT") color = "#f59e0b";
  if (priority === "ROUTINE") color = "#10b981";

  return (
    <View style={[styles.priorityBadge, { backgroundColor: color }]}>
      <Text style={styles.priorityBadgeText}>{priority}</Text>
    </View>
  );
};

const ScoreMeter: React.FC<{ score: number; label: string }> = ({
  score,
  label,
}) => {
  const normalizedScore = Math.min(Math.max(score, 0), 100);
  const color =
    normalizedScore >= 70
      ? "#10b981"
      : normalizedScore >= 40
        ? "#f59e0b"
        : "#ef4444";

  return (
    <View style={styles.scoreMeterContainer}>
      <Text style={styles.scoreMeterLabel}>{label}</Text>
      <View style={styles.scoreMeterBackground}>
        <View
          style={[
            styles.scoreMeterFill,
            { width: `${normalizedScore}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={styles.scoreMeterText}>{score.toFixed(0)}/100</Text>
    </View>
  );
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({
  analysis,
  onExport,
  onShare,
  onSave,
}) => {
  const handleShare = async () => {
    try {
      await Share.share({
        message: `LegalEase AI Analysis - Fairness Score: ${analysis.fairness_score}/100\nDocument Type: ${analysis.document_overview.type}\nVerdict: ${analysis.verdict.should_sign}`,
        title: "LegalEase AI Analysis",
      });
      onShare?.();
    } catch (error) {
      Alert.alert("Error", "Could not share analysis");
    }
  };

  const renderDocumentOverview = () => (
    <View style={styles.overviewContainer}>
      <View style={styles.overviewRow}>
        <View style={styles.overviewItem}>
          <Ionicons name="document-text" size={20} color="#1e40af" />
          <Text style={styles.overviewLabel}>Type</Text>
          <Text style={styles.overviewValue}>
            {analysis.document_overview.type}
          </Text>
        </View>
        <View style={styles.overviewItem}>
          <Ionicons name="people" size={20} color="#1e40af" />
          <Text style={styles.overviewLabel}>Parties</Text>
          <Text style={styles.overviewValue}>
            {analysis.document_overview.parties.join(", ")}
          </Text>
        </View>
      </View>
      <View style={styles.overviewRow}>
        <View style={styles.overviewItem}>
          <Ionicons name="calendar" size={20} color="#1e40af" />
          <Text style={styles.overviewLabel}>Effective Date</Text>
          <Text style={styles.overviewValue}>
            {analysis.document_overview.dates.effective_date || "Not specified"}
          </Text>
        </View>
        <View style={styles.overviewItem}>
          <Ionicons name="scale" size={20} color="#1e40af" />
          <Text style={styles.overviewLabel}>Governing Law</Text>
          <Text style={styles.overviewValue}>
            {analysis.document_overview.governing_law}
          </Text>
        </View>
      </View>
      <View style={styles.overviewRow}>
        <View style={styles.overviewItem}>
          <Ionicons name="list" size={20} color="#1e40af" />
          <Text style={styles.overviewLabel}>Total Clauses</Text>
          <Text style={styles.overviewValue}>
            {analysis.document_overview.total_clauses}
          </Text>
        </View>
        <View style={styles.overviewItem}>
          <Ionicons name="bulb" size={20} color="#1e40af" />
          <Text style={styles.overviewLabel}>Purpose</Text>
          <Text style={styles.overviewValue}>
            {analysis.document_overview.purpose_simple}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderFairnessScore = () => (
    <View style={styles.fairnessContainer}>
      <ScoreMeter score={analysis.fairness_score} label="Fairness Score" />
      <View style={styles.powerBalanceContainer}>
        <Text style={styles.powerBalanceTitle}>Power Balance</Text>
        <View style={styles.powerBalanceMeter}>
          <View
            style={[
              styles.powerBalanceUser,
              { width: `${analysis.power_balance.user_percentage}%` },
            ]}
          >
            <Text style={styles.powerBalanceUserText}>
              You: {analysis.power_balance.user_percentage}%
            </Text>
          </View>
          <View
            style={[
              styles.powerBalanceOther,
              { width: `${analysis.power_balance.other_party_percentage}%` },
            ]}
          >
            <Text style={styles.powerBalanceOtherText}>
              Other: {analysis.power_balance.other_party_percentage}%
            </Text>
          </View>
        </View>
        <Text style={styles.powerBalanceVerdict}>
          Verdict: {analysis.power_balance.verdict}
        </Text>
        <Text style={styles.powerBalanceExplanation}>
          {analysis.power_balance.explanation}
        </Text>
      </View>
    </View>
  );

  const renderClauses = () => (
    <View style={styles.clausesContainer}>
      {analysis.clauses.slice(0, 5).map((clause) => (
        <View key={clause.number} style={styles.clauseCard}>
          <View style={styles.clauseHeader}>
            <Text style={styles.clauseNumber}>{clause.number}</Text>
            <Text style={styles.clauseHeading}>{clause.heading}</Text>
            <RiskBadge rating={clause.risk_rating} />
          </View>
          <Text style={styles.clausePlainText}>{clause.plain_language}</Text>
          <Text style={styles.clauseRiskReason}>
            <Text style={styles.bold}>Risk:</Text> {clause.risk_reason}
          </Text>
          {clause.impact && (
            <Text style={styles.clauseImpact}>
              <Text style={styles.bold}>Impact:</Text> {clause.impact}
            </Text>
          )}
        </View>
      ))}
      {analysis.clauses.length > 5 && (
        <Text style={styles.moreText}>
          +{analysis.clauses.length - 5} more clauses
        </Text>
      )}
    </View>
  );

  const renderRedFlags = () => (
    <View style={styles.redFlagsContainer}>
      {analysis.red_flags.map((flag, index) => (
        <View key={index} style={styles.redFlagCard}>
          <View style={styles.redFlagHeader}>
            <Ionicons name="warning" size={20} color="#ef4444" />
            <Text style={styles.redFlagClause}>{flag.clause_reference}</Text>
            <Text style={styles.redFlagProblem}>{flag.problem}</Text>
          </View>
          <Text style={styles.redFlagWhy}>{flag.why_risky}</Text>
          <View style={styles.redFlagWorstCase}>
            <Text style={styles.bold}>Worst case:</Text>
            <Text> {flag.worst_case}</Text>
          </View>
          <View style={styles.redFlagAlternative}>
            <Text style={styles.bold}>Fair alternative:</Text>
            <Text> {flag.fair_alternative}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderCriticalDates = () => (
    <View style={styles.datesContainer}>
      {analysis.critical_dates.map((date, index) => (
        <View key={index} style={styles.dateCard}>
          <View style={styles.dateHeader}>
            <Ionicons name="calendar" size={18} color="#1e40af" />
            <Text style={styles.dateEvent}>{date.event}</Text>
            <PriorityBadge priority={date.priority} />
          </View>
          <Text style={styles.dateDate}>
            <Text style={styles.bold}>Date:</Text> {date.date}
          </Text>
          <Text style={styles.dateAction}>
            <Text style={styles.bold}>Action required:</Text>{" "}
            {date.action_required}
          </Text>
          <Text style={styles.dateConsequence}>
            <Text style={styles.bold}>Consequence:</Text> {date.consequence}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderNegotiationScripts = () => (
    <View style={styles.scriptsContainer}>
      {analysis.negotiation_scripts.map((script, index) => (
        <View key={index} style={styles.scriptCard}>
          <View style={styles.scriptHeader}>
            <Text style={styles.scriptClause}>{script.clause_reference}</Text>
            <View style={styles.difficultyBadge}>
              <Text style={styles.difficultyText}>
                Difficulty: {"★".repeat(script.difficulty)}
              </Text>
            </View>
          </View>
          <Text style={styles.scriptProblem}>
            <Text style={styles.bold}>Problem:</Text> {script.problem}
          </Text>
          <View style={styles.scriptWhatToSay}>
            <Text style={styles.bold}>What to say:</Text>
            <Text style={styles.scriptDialogue}>"{script.what_to_say}"</Text>
          </View>
          <Text style={styles.scriptRevised}>
            <Text style={styles.bold}>Revised clause:</Text>{" "}
            {script.revised_clause}
          </Text>
          <Text style={styles.scriptBackup}>
            <Text style={styles.bold}>Backup response:</Text>{" "}
            {script.backup_response}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderVerdict = () => (
    <View style={styles.verdictContainer}>
      <View
        style={[
          styles.verdictBadge,
          {
            backgroundColor:
              analysis.verdict.should_sign === "YES"
                ? "#10b981"
                : analysis.verdict.should_sign === "NO"
                  ? "#ef4444"
                  : "#f59e0b",
          },
        ]}
      >
        <Text style={styles.verdictBadgeText}>
          {analysis.verdict.should_sign === "YES"
            ? "✓ RECOMMEND TO SIGN"
            : analysis.verdict.should_sign === "NO"
              ? "✗ DO NOT SIGN"
              : "? CONSIDER CAREFULLY"}
        </Text>
      </View>
      <View style={styles.verdictConditions}>
        <Text style={styles.verdictTitle}>Conditions:</Text>
        {analysis.verdict.conditions.map((condition, index) => (
          <Text key={index} style={styles.verdictCondition}>
            • {condition}
          </Text>
        ))}
      </View>
      <View style={styles.verdictChanges}>
        <Text style={styles.verdictTitle}>Top Changes Needed:</Text>
        {analysis.verdict.top_changes.map((change, index) => (
          <Text key={index} style={styles.verdictChange}>
            • {change}
          </Text>
        ))}
      </View>
      <Text style={styles.verdictLawyer}>
        <Text style={styles.bold}>When to consult a lawyer:</Text>{" "}
        {analysis.verdict.when_to_lawyer}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with actions */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Analysis Results</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={onSave} style={styles.headerButton}>
              <Ionicons name="bookmark-outline" size={22} color="#1e40af" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
              <Ionicons name="share-outline" size={22} color="#1e40af" />
            </TouchableOpacity>
            <TouchableOpacity onPress={onExport} style={styles.headerButton}>
              <Ionicons name="download-outline" size={22} color="#1e40af" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Document Overview */}
        <CollapsibleSection
          title="Document Overview"
          icon="document-text"
          defaultExpanded
        >
          {renderDocumentOverview()}
        </CollapsibleSection>

        {/* Fairness Score & Power Balance */}
        <CollapsibleSection
          title="Fairness & Power Balance"
          icon="scale"
          defaultExpanded
        >
          {renderFairnessScore()}
        </CollapsibleSection>

        {/* Key Clauses */}
        <CollapsibleSection title="Key Clauses Analysis" icon="list">
          {renderClauses()}
        </CollapsibleSection>

        {/* Red Flags */}
        <CollapsibleSection
          title="Red Flags"
          icon="warning"
          backgroundColor="#fef2f2"
        >
          {renderRedFlags()}
        </CollapsibleSection>

        {/* Critical Dates */}
        <CollapsibleSection title="Critical Dates & Deadlines" icon="calendar">
          {renderCriticalDates()}
        </CollapsibleSection>

        {/* Negotiation Scripts */}
        <CollapsibleSection
          title="Negotiation Scripts"
          icon="chatbubble-ellipses"
        >
          {renderNegotiationScripts()}
        </CollapsibleSection>

        {/* Final Verdict */}
        <CollapsibleSection
          title="Final Verdict"
          icon="checkmark-done"
          backgroundColor="#f0f9ff"
        >
          {renderVerdict()}
        </CollapsibleSection>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Analysis generated by LegalEase AI •{" "}
            {new Date().toLocaleDateString()}
          </Text>
          <Text style={styles.disclaimer}>
            This analysis is for informational purposes only and does not
            constitute legal advice.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default AnalysisDisplay;

