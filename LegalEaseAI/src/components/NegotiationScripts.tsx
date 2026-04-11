import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Clipboard,
  Alert,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NegotiationScript as NegotiationScriptType } from "../../../lib/types";

interface NegotiationScriptsProps {
  scripts: NegotiationScriptType[];
  onPracticeMode?: (script: NegotiationScriptType) => void;
}

interface ScriptCardProps {
  script: NegotiationScriptType;
  onPracticeMode?: (script: NegotiationScriptType) => void;
}

const ScriptCard: React.FC<ScriptCardProps> = ({ script, onPracticeMode }) => {
  const [copied, setCopied] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  const handleCopy = async () => {
    Clipboard.setString(script.what_to_say);
    setCopied(true);
    Alert.alert("Copied!", "Script copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePracticeMode = () => {
    if (onPracticeMode) {
      onPracticeMode(script);
    } else {
      Alert.alert(
        "Practice Mode",
        "Practice mode would open a simulated conversation where you can practice this negotiation script.",
      );
    }
  };

  const getDifficultyStars = (difficulty: number) => {
    return Array.from({ length: 3 }, (_, i) => (
      <Ionicons
        key={i}
        name={i < difficulty ? "star" : "star-outline"}
        size={16}
        color={i < difficulty ? "#FFB020" : "#D1D5DB"}
        style={styles.starIcon}
      />
    ));
  };

  const toggleBackup = () => {
    setShowBackup(!showBackup);
    Animated.timing(fadeAnim, {
      toValue: showBackup ? 0 : 1,
      duration: 300,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.scriptCard}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.clauseBadge}>
            <Text style={styles.clauseBadgeText}>
              {script.clause_reference}
            </Text>
          </View>
          <Text style={styles.problemText}>
            <Text style={styles.problemLabel}>Issue: </Text>
            {script.problem}
          </Text>
        </View>
        <View style={styles.difficultyContainer}>
          <View style={styles.starsContainer}>
            {getDifficultyStars(script.difficulty)}
          </View>
          <Text style={styles.difficultyText}>
            Difficulty: {script.difficulty}/3
          </Text>
        </View>
      </View>

      {/* Script Box */}
      <View style={styles.scriptBox}>
        <View style={styles.scriptBoxHeader}>
          <Text style={styles.scriptBoxTitle}>WHAT TO SAY</Text>
          <TouchableOpacity onPress={handleCopy} style={styles.copyButton}>
            <Ionicons
              name={copied ? "checkmark" : "copy"}
              size={20}
              color={copied ? "#10B981" : "#6B7280"}
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.scriptText}>"{script.what_to_say}"</Text>
      </View>

      {/* Revised Clause */}
      <View style={styles.revisedContainer}>
        <Text style={styles.revisedTitle}>SUGGESTED REVISED CLAUSE</Text>
        <View style={styles.revisedBox}>
          <Text style={styles.revisedText}>{script.revised_clause}</Text>
        </View>
      </View>

      {/* Backup Response */}
      <View style={styles.backupContainer}>
        <TouchableOpacity onPress={toggleBackup} style={styles.backupToggle}>
          <Ionicons
            name={showBackup ? "chevron-up" : "chevron-down"}
            size={20}
            color="#6B7280"
          />
          <Text style={styles.backupToggleText}>
            {showBackup ? "Hide backup response" : "If they say no..."}
          </Text>
        </TouchableOpacity>

        {showBackup && (
          <Animated.View
            style={[
              styles.backupBox,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-10, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.backupText}>"{script.backup_response}"</Text>
          </Animated.View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.practiceButton}
          onPress={handlePracticeMode}
        >
          <Ionicons name="mic" size={18} color="#FFFFFF" />
          <Text style={styles.practiceButtonText}>Practice Mode</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.shareButton}
          onPress={() =>
            Alert.alert(
              "Share",
              "Share functionality would open native share sheet",
            )
          }
        >
          <Ionicons name="share-outline" size={18} color="#3B82F6" />
          <Text style={styles.shareButtonText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const NegotiationScripts: React.FC<NegotiationScriptsProps> = ({
  scripts,
  onPracticeMode,
}) => {
  if (scripts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyHeader}>
          <Ionicons name="chatbubble-outline" size={24} color="#3B82F6" />
          <Text style={styles.emptyTitle}>Negotiation Scripts</Text>
        </View>
        <View style={styles.emptyContent}>
          <Text style={styles.emptyText}>
            No negotiation suggestions for this document. All terms appear fair.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Ionicons name="chatbubble" size={24} color="#3B82F6" />
          <Text style={styles.headerTitle}>Negotiation Scripts</Text>
        </View>
        <Text style={styles.headerSubtitle}>
          Ready-to-use scripts to help you negotiate better terms
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.scriptsList}>
          {scripts.map((script, index) => (
            <ScriptCard
              key={index}
              script={script}
              onPracticeMode={onPracticeMode}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {scripts.length} script{scripts.length !== 1 ? "s" : ""} available
        </Text>
        <TouchableOpacity style={styles.footerButton}>
          <Text style={styles.footerButtonText}>View All Scripts</Text>
          <Ionicons name="arrow-forward" size={16} color="#3B82F6" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    marginVertical: 8,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  scrollView: {
    maxHeight: 500,
  },
  scriptsList: {
    padding: 20,
    gap: 20,
  },
  scriptCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    gap: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    gap: 8,
  },
  clauseBadge: {
    backgroundColor: "#E0E7FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  clauseBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4F46E5",
    fontFamily: "monospace",
  },
  problemText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  problemLabel: {
    fontWeight: "600",
    color: "#111827",
  },
  difficultyContainer: {
    alignItems: "flex-end",
    gap: 4,
  },
  starsContainer: {
    flexDirection: "row",
    gap: 2,
  },
  starIcon: {
    marginHorizontal: 1,
  },
  difficultyText: {
    fontSize: 12,
    color: "#6B7280",
  },
  scriptBox: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 8,
    padding: 16,
    gap: 12,
  },
  scriptBoxHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scriptBoxTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1D4ED8",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  copyButton: {
    padding: 4,
  },
  scriptText: {
    fontSize: 16,
    fontStyle: "italic",
    color: "#1F2937",
    lineHeight: 24,
  },
  revisedContainer: {
    gap: 8,
  },
  revisedTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  revisedBox: {
    backgroundColor: "#F3F4F6",
    borderRadius: 6,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  revisedText: {
    fontSize: 14,
    fontFamily: "monospace",
    color: "#4B5563",
    lineHeight: 20,
  },
  backupContainer: {
    gap: 8,
  },
  backupToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  backupToggleText: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  backupBox: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FBBF24",
    borderRadius: 6,
    padding: 12,
    marginTop: 4,
  },
  backupText: {
    fontSize: 14,
    color: "#92400E",
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  practiceButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#3B82F6",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  practiceButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  shareButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#3B82F6",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
  emptyContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    marginVertical: 8,
  },
  emptyHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  emptyContent: {
    padding: 20,
  },
  emptyText: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    textAlign: "center",
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    color: "#6B7280",
  },
  footerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
});

export default NegotiationScripts;
