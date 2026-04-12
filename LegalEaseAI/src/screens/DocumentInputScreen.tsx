import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { RootStackParamList } from "../navigation/AppNavigator";
import DocumentUploader from "../components/DocumentUploader";
import {
  analyzeDocument,
  AnalysisMode,
  getAnalysisEndpointsDebug,
} from "../services/analysisService";
import { shareAnalysisPdf } from "../services/pdfExportService";
import { getRiskEscalation } from "../utils/risk-alert";
import { useAnalysisStore } from "../store/analysisStore";
import { DocumentType } from "../../../lib/types";

type DocumentInputNavProp = NativeStackNavigationProp<RootStackParamList>;

const documentTypes: DocumentType[] = [
  "Rental Agreement",
  "Employment Contract",
  "Loan Agreement",
  "NDA",
  "Terms & Conditions",
  "Freelancer Contract",
  "Other",
];

const loadingMessages = [
  "Extracting document structure...",
  "Analyzing clauses...",
  "Detecting potential risks...",
  "Evaluating power balance...",
  "Generating negotiation insights...",
  "Compiling recommendations...",
];

export default function DocumentInputScreen() {
  const navigation = useNavigation<DocumentInputNavProp>();
  const { setAnalysis } = useAnalysisStore();

  const [documentType, setDocumentType] =
    useState<DocumentType>("Rental Agreement");
  const [documentText, setDocumentText] = useState("");
  const [location, setLocation] = useState("");
  const [concern, setConcern] = useState("");
  const [mode, setMode] = useState<AnalysisMode>("auto");
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  const modeDescription = useMemo(() => {
    if (mode === "local") {
      return "Uses your configured local Gemma endpoint only (offline-first).";
    }

    if (mode === "cloud") {
      return "Uses cloud API only.";
    }

    return "Try local Gemma first, then cloud fallback.";
  }, [mode]);

  const endpointDebug = useMemo(() => getAnalysisEndpointsDebug(), []);
  const governmentHotline =
    process.env.EXPO_PUBLIC_GOVT_TOLL_FREE ??
    process.env.EXPO_PUBLIC_LEGALEASE_TOLL_FREE ??
    "1800-11-4000";

  const callGovernmentHotline = async () => {
    const normalized = governmentHotline.replace(/[^\d+]/g, "");
    const telUrl = `tel:${normalized || governmentHotline}`;
    const supported = await Linking.canOpenURL(telUrl);
    if (supported) {
      await Linking.openURL(telUrl);
    }
  };

  useEffect(() => {
    if (!isAnalyzing) {
      setLoadingMessageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2200);

    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const handleAnalyze = async () => {
    const minChars = 120;
    if (documentText.trim().length < minChars) {
      Alert.alert(
        "Document Text Needed",
        `Paste at least ${minChars} characters so the model can analyze properly.`,
      );
      return;
    }

    setIsAnalyzing(true);

    try {
      const analysisInputPayload = {
        documentText,
        documentType,
        location: location.trim() || "United States",
        concern: concern.trim() || "General review",
        isFirstTime,
      };

      const result = await analyzeDocument({
        ...analysisInputPayload,
        mode,
      });

      setAnalysis(result, analysisInputPayload);

      try {
        await shareAnalysisPdf(
          result,
          analysisInputPayload,
          "LegalEase-Analysis-Report (1).pdf",
        );
      } catch (pdfError) {
        console.error("PDF export failed:", pdfError);
      }

      const escalation = getRiskEscalation(result);
      if (escalation.severity === "high") {
        Alert.alert(
          "High Risk Detected",
          `This document appears high risk. You can call government/legal support now: ${governmentHotline}`,
          [
            {
              text: "Call Now",
              onPress: () => {
                void callGovernmentHotline();
              },
            },
            { text: "Continue" },
          ],
        );
      }

      navigation.navigate("AnalysisDashboard");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not analyze document.";

      Alert.alert(
        "Analysis Failed",
        `${message}\n\nQuick checks:\n1) Start the web API in project root (npm run dev).\n2) Set EXPO_PUBLIC_ANALYZE_API_URL to http://<your-laptop-ip>:3000/api/analyze when testing on phone.\n3) For local mode, ensure EXPO_PUBLIC_LOCAL_LLM_ENDPOINT is reachable from your device.`,
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Analyze Document</Text>
        <Text style={styles.subtitle}>
          Works with cloud API and local Gemma endpoint for real-time analysis.
        </Text>

        <View style={styles.endpointCard}>
          <Text style={styles.endpointTitle}>LLM Endpoint Snapshot</Text>
          <Text style={styles.endpointLabel}>Local LLM</Text>
          <Text style={styles.endpointValue}>
            {endpointDebug.localEndpoint}
          </Text>
          <Text style={styles.endpointLabel}>Cloud Candidates</Text>
          {endpointDebug.cloudCandidates.map((endpoint) => (
            <Text key={endpoint} style={styles.endpointValue}>
              • {endpoint}
            </Text>
          ))}
        </View>

        <DocumentUploader
          onDocumentSelected={(file) => {
            setSelectedFileName(file?.name ?? "document");
          }}
          onTextPasted={(text) => setDocumentText(text)}
        />

        {selectedFileName && (
          <View style={styles.fileHintCard}>
            <Ionicons name="document" size={16} color="#2563eb" />
            <Text style={styles.fileHintText}>
              Selected file: {selectedFileName}. If OCR is not available, paste
              the document text below.
            </Text>
          </View>
        )}

        {documentText.trim().length > 0 && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>Document Preview</Text>
            <View style={styles.previewBody}>
              <Text style={styles.previewText}>
                {documentText.slice(0, 500)}
                {documentText.length > 500 ? "..." : ""}
              </Text>
            </View>
            <Text style={styles.previewMeta}>
              {documentText.trim().length.toLocaleString()} characters
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>Document Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {documentTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.chip,
                    documentType === type && styles.chipSelected,
                  ]}
                  onPress={() => setDocumentType(type)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      documentType === type && styles.chipTextSelected,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Analysis Mode</Text>
          <View style={styles.modeRow}>
            {(["auto", "local", "cloud"] as AnalysisMode[]).map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.modeButton,
                  mode === option && styles.modeButtonSelected,
                ]}
                onPress={() => setMode(option)}
              >
                <Text
                  style={[
                    styles.modeText,
                    mode === option && styles.modeTextSelected,
                  ]}
                >
                  {option.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.modeDescription}>{modeDescription}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., California, USA"
            value={location}
            onChangeText={setLocation}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Primary Concern</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., penalties, auto-renewal, liability"
            value={concern}
            onChangeText={setConcern}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Document Text</Text>
          <TextInput
            style={styles.textArea}
            multiline
            textAlignVertical="top"
            placeholder="Paste full contract text here for offline/cloud analysis"
            value={documentText}
            onChangeText={setDocumentText}
          />
          <Text style={styles.charCount}>
            {documentText.trim().length} characters
          </Text>
        </View>

        <TouchableOpacity
          style={styles.firstTimeRow}
          onPress={() => setIsFirstTime((prev) => !prev)}
        >
          <Ionicons
            name={isFirstTime ? "checkbox" : "square-outline"}
            size={24}
            color={isFirstTime ? "#2563eb" : "#64748b"}
          />
          <Text style={styles.firstTimeText}>
            This is my first time with this document type
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.analyzeButton,
            isAnalyzing && styles.analyzeButtonDisabled,
          ]}
          onPress={handleAnalyze}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <>
              <ActivityIndicator size="small" color="#ffffff" />
              <View>
                <Text style={styles.analyzeButtonText}>Analyzing...</Text>
                <Text style={styles.analyzeSubText}>
                  {loadingMessages[loadingMessageIndex]}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Ionicons name="sparkles" size={18} color="#ffffff" />
              <Text style={styles.analyzeButtonText}>Run Analysis</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1e293b",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },
  endpointCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  endpointTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1e3a8a",
    marginBottom: 4,
  },
  endpointLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1d4ed8",
    marginTop: 2,
  },
  endpointValue: {
    fontSize: 11,
    color: "#0f172a",
    lineHeight: 16,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#0f172a",
  },
  textArea: {
    minHeight: 180,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#0f172a",
  },
  charCount: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "right",
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 999,
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    borderColor: "#2563eb",
    backgroundColor: "#dbeafe",
  },
  chipText: {
    fontSize: 13,
    color: "#334155",
    fontWeight: "500",
  },
  chipTextSelected: {
    color: "#1d4ed8",
    fontWeight: "700",
  },
  modeRow: {
    flexDirection: "row",
    gap: 8,
  },
  modeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  modeButtonSelected: {
    borderColor: "#2563eb",
    backgroundColor: "#dbeafe",
  },
  modeText: {
    fontSize: 12,
    color: "#334155",
    fontWeight: "600",
  },
  modeTextSelected: {
    color: "#1d4ed8",
  },
  modeDescription: {
    fontSize: 12,
    color: "#64748b",
  },
  firstTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#ffffff",
  },
  firstTimeText: {
    flex: 1,
    fontSize: 14,
    color: "#334155",
  },
  analyzeButton: {
    marginTop: 8,
    backgroundColor: "#2563eb",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  analyzeButtonDisabled: {
    backgroundColor: "#93c5fd",
  },
  analyzeButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  fileHintCard: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 10,
    backgroundColor: "#eff6ff",
    padding: 10,
  },
  fileHintText: {
    flex: 1,
    color: "#1d4ed8",
    fontSize: 12,
    lineHeight: 18,
  },
  previewCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1e293b",
  },
  previewBody: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    padding: 10,
    maxHeight: 150,
  },
  previewText: {
    fontSize: 12,
    color: "#334155",
    lineHeight: 18,
    fontFamily: "monospace",
  },
  previewMeta: {
    fontSize: 11,
    color: "#64748b",
  },
  analyzeSubText: {
    color: "#dbeafe",
    fontSize: 11,
    marginTop: 2,
  },
});
