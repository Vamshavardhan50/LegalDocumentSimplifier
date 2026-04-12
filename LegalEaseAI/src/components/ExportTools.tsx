import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Share,
  Platform,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { AnalysisResult, DocumentInput } from "../../../lib/types";
import { shareAnalysisPdf } from "../services/pdfExportService";

interface ExportToolsProps {
  analysisResult: AnalysisResult;
  documentName?: string;
  analysisInput?: DocumentInput | null;
}

type ExportFormat = "PDF" | "DOCX" | "TXT" | "JSON";

const ExportTools: React.FC<ExportToolsProps> = ({
  analysisResult,
  documentName = "LegalEase_Analysis",
  analysisInput,
}) => {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [progress, setProgress] = useState(0);

  const simulateExport = async (format: ExportFormat) => {
    setExporting(format);
    setProgress(0);

    // Simulate progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + 10;
        if (newProgress >= 100) {
          clearInterval(interval);
          return 100;
        }
        return newProgress;
      });
    }, 100);

    try {
      // In a real implementation, this would call the PDF generation API
      // For now, we'll simulate the export process
      await new Promise((resolve) => setTimeout(resolve, 1500));

      clearInterval(interval);
      setProgress(100);

      let fileName = `${documentName}_${new Date().toISOString().split("T")[0]}`;
      let mimeType = "text/plain";
      let fileUri = "";

      switch (format) {
        case "PDF":
          await shareAnalysisPdf(
            analysisResult,
            analysisInput,
            "LegalEase-Analysis-Report (1).pdf",
          );
          Alert.alert(
            "Export Successful",
            "LegalEase-Analysis-Report (1).pdf is ready to view/share on your phone.",
            [{ text: "OK", onPress: () => {} }],
          );
          return;
        case "DOCX":
          Alert.alert(
            "DOCX Not Supported Yet",
            "DOCX export is not enabled yet. Please use PDF, TXT, or JSON.",
            [{ text: "OK", onPress: () => {} }],
          );
          return;
        case "TXT":
          fileName += ".txt";
          mimeType = "text/plain";
          break;
        case "JSON":
          fileName += ".json";
          mimeType = "application/json";
          break;
      }
      const baseDir = FileSystem.documentDirectory ?? FileSystem.cacheDirectory;
      if (!baseDir) {
        throw new Error("No writable directory available for export");
      }

      fileUri = `${baseDir}${fileName}`;
      const content =
        format === "TXT"
          ? generateTxtContent(analysisResult)
          : JSON.stringify(analysisResult, null, 2);
      await FileSystem.writeAsStringAsync(fileUri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      console.log(`Would save file to: ${fileUri}`);

      // Share the file
      await handleShareFile(fileUri, fileName, mimeType);

      Alert.alert(
        "Export Successful",
        `Your analysis has been exported as ${format} and is ready to share.`,
        [{ text: "OK", onPress: () => {} }],
      );
    } catch (error) {
      console.error("Export error:", error);
      Alert.alert(
        "Export Failed",
        "There was an error exporting your analysis. Please try again.",
        [{ text: "OK", onPress: () => {} }],
      );
    } finally {
      setExporting(null);
      setProgress(0);
    }
  };

  const handleShareFile = async (
    fileUri: string,
    fileName: string,
    mimeType: string,
  ) => {
    if (Platform.OS === "ios") {
      // iOS: Use Share API
      await Share.share({
        url: fileUri,
        title: fileName,
      });
    } else {
      // Android: Use expo-sharing
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType,
          dialogTitle: `Share ${fileName}`,
        });
      } else {
        Alert.alert(
          "Sharing Not Available",
          "Sharing is not available on this device.",
          [{ text: "OK", onPress: () => {} }],
        );
      }
    }
  };

  const generatePdfContent = (result: AnalysisResult): string => {
    // Simplified PDF content generation
    // In a real app, you would use a PDF generation library like react-native-pdf-lib
    return `LegalEase AI Analysis Report
Generated: ${new Date().toLocaleDateString()}

DOCUMENT OVERVIEW
Type: ${result.document_overview.type}
Governing Law: ${result.document_overview.governing_law || "Not specified"}
Total Clauses: ${result.document_overview.total_clauses}
Purpose: ${result.document_overview.purpose_simple}

VERDICT
Should Sign: ${result.verdict.should_sign}
Fairness Score: ${result.fairness_score}/100

RED FLAGS
${result.red_flags.map((flag, i) => `${i + 1}. ${flag.clause_reference}: ${flag.problem}`).join("\n")}

NEGOTIATION SCRIPTS
${result.negotiation_scripts.map((script, i) => `${i + 1}. ${script.clause_reference}: ${script.problem}`).join("\n")}

CRITICAL DATES
${result.critical_dates.map((date, i) => `${i + 1}. ${date.event}: ${date.date}`).join("\n")}

--- End of Report ---`;
  };

  const generateDocxContent = (result: AnalysisResult): string => {
    return `Microsoft Word Document Content - LegalEase Analysis
This would be actual DOCX content in a real implementation.`;
  };

  const generateTxtContent = (result: AnalysisResult): string => {
    return `LEGALEASE AI ANALYSIS REPORT
================================

Document: ${documentName}
Analysis Date: ${new Date().toLocaleDateString()}

SUMMARY
Fairness Score: ${result.fairness_score}/100
Power Balance: You ${result.power_balance.user_percentage}% - Other Party ${result.power_balance.other_party_percentage}%
Verdict: ${result.verdict.should_sign}

RED FLAGS (${result.red_flags.length})
${result.red_flags.map((flag, i) => `[${i + 1}] ${flag.clause_reference}: ${flag.problem}`).join("\n")}

RECOMMENDATIONS
${result.verdict.top_changes.map((change, i) => `${i + 1}. ${change}`).join("\n")}

Generated by LegalEase AI - Your Legal Assistant`;
  };

  const formatOptions: Array<{
    format: ExportFormat;
    title: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  }> = [
    {
      format: "PDF",
      title: "PDF Report",
      description: "Professional formatted report with all analysis details",
      icon: "document-text",
      color: "#EF4444",
    },
    {
      format: "DOCX",
      title: "Word Document",
      description: "Editable Microsoft Word document with suggestions",
      icon: "document",
      color: "#3B82F6",
    },
    {
      format: "TXT",
      title: "Plain Text",
      description: "Simple text file for quick reference",
      icon: "text",
      color: "#10B981",
    },
    {
      format: "JSON",
      title: "JSON Data",
      description: "Raw analysis data for developers or integration",
      icon: "code",
      color: "#8B5CF6",
    },
  ];

  const getExportStats = () => {
    return {
      redFlags: analysisResult.red_flags.length,
      scripts: analysisResult.negotiation_scripts.length,
      dates: analysisResult.critical_dates.length,
      clauses: analysisResult.document_overview.total_clauses,
    };
  };

  const stats = getExportStats();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Ionicons name="download" size={24} color="#3B82F6" />
          <Text style={styles.headerTitle}>Export Analysis</Text>
        </View>
        <Text style={styles.headerSubtitle}>
          Export your analysis in multiple formats for sharing, printing, or
          legal records
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.redFlags}</Text>
            <Text style={styles.statLabel}>Red Flags</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.scripts}</Text>
            <Text style={styles.statLabel}>Scripts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.dates}</Text>
            <Text style={styles.statLabel}>Dates</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.clauses}</Text>
            <Text style={styles.statLabel}>Clauses</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.formatsScroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formatsContainer}>
          {formatOptions.map((option) => (
            <TouchableOpacity
              key={option.format}
              style={[
                styles.formatCard,
                exporting === option.format && styles.formatCardActive,
              ]}
              onPress={() => simulateExport(option.format)}
              disabled={!!exporting}
            >
              <View
                style={[
                  styles.formatIconContainer,
                  { backgroundColor: `${option.color}15` },
                ]}
              >
                <Ionicons name={option.icon} size={28} color={option.color} />
              </View>
              <View style={styles.formatContent}>
                <View style={styles.formatHeader}>
                  <Text style={styles.formatTitle}>{option.title}</Text>
                  {exporting === option.format ? (
                    <ActivityIndicator size="small" color={option.color} />
                  ) : (
                    <Ionicons name="arrow-forward" size={20} color="#6B7280" />
                  )}
                </View>
                <Text style={styles.formatDescription}>
                  {option.description}
                </Text>

                {exporting === option.format && (
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${progress}%`,
                            backgroundColor: option.color,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressText}>{progress}%</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerTips}>
          <Ionicons name="information-circle" size={18} color="#6B7280" />
          <Text style={styles.footerTipsText}>
            Exports include all analysis details, red flags, negotiation
            scripts, and critical dates
          </Text>
        </View>
        <TouchableOpacity
          style={styles.bulkExportButton}
          onPress={() =>
            Alert.alert("Bulk Export", "Export all formats at once")
          }
        >
          <Ionicons name="archive" size={20} color="#FFFFFF" />
          <Text style={styles.bulkExportButtonText}>Export All Formats</Text>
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
    maxHeight: 600,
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
  statsContainer: {
    padding: 16,
    backgroundColor: "#F9FAFB",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    alignItems: "center",
    gap: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  formatsScroll: {
    maxHeight: 350,
  },
  formatsContainer: {
    padding: 20,
    gap: 16,
  },
  formatCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  formatCardActive: {
    borderColor: "#3B82F6",
    backgroundColor: "#EFF6FF",
  },
  formatIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  formatContent: {
    flex: 1,
    gap: 8,
  },
  formatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formatTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  formatDescription: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  progressContainer: {
    gap: 8,
    marginTop: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "right",
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    gap: 16,
  },
  footerTips: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    padding: 12,
  },
  footerTipsText: {
    flex: 1,
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  bulkExportButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#111827",
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  bulkExportButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

export default ExportTools;
