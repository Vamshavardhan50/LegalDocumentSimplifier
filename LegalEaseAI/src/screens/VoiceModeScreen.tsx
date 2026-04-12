import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  Easing,
  Platform,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAnalysisStore } from "../store/analysisStore";

type VoiceModeNavProp = NativeStackNavigationProp<RootStackParamList>;

type RecordingState = "idle" | "recording" | "processing" | "done";

const GUIDED_PROMPTS = [
  "Say the landlord's name and your name",
  "State the property address",
  "Mention the monthly rent amount",
  "State the lease duration",
  "Mention any deposit amount",
  "Describe any special terms or restrictions",
];

const SAMPLE_TRANSCRIPT = `This rental agreement is between Ramesh Kumar (landlord) and Priya Sharma (tenant) 
for the property at 24, MG Road, Bangalore 560001.

The monthly rent is rupees fifteen thousand payable by the 5th of each month. 
The lease is for 11 months starting from April 1st 2026.

A security deposit of 2 months rent which is rupees thirty thousand has been collected.

The tenant shall not sublet the property. The landlord may enter the premises with 
1 day notice. Pets are not allowed. The rent shall increase by 10 percent every year.`;

const LANGUAGE_OPTIONS = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "hi", label: "हिन्दी", flag: "🇮🇳" },
  { code: "kn", label: "ಕನ್ನಡ", flag: "🏔️" },
  { code: "ta", label: "தமிழ்", flag: "🌊" },
  { code: "te", label: "తెలుగు", flag: "⭐" },
  { code: "mr", label: "मराठी", flag: "🦁" },
];

export default function VoiceModeScreen() {
  const navigation = useNavigation<VoiceModeNavProp>();
  const { setAnalysis } = useAnalysisStore();

  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [transcript, setTranscript] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);

  const startPulse = useCallback(() => {
    pulseRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 600,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    );
    pulseRef.current.start();
  }, [pulseAnim]);

  const stopPulse = useCallback(() => {
    pulseRef.current?.stop();
    pulseAnim.setValue(1);
  }, [pulseAnim]);

  const handleStartRecording = () => {
    Alert.alert(
      "Voice Recording",
      Platform.OS === "android"
        ? "On a real device, this uses Android SpeechRecognizer API. Simulating transcript for demo."
        : "On a real device, expo-speech-recognition would be used. Simulating for demo.",
      [
        {
          text: "Start Demo",
          onPress: () => {
            setRecordingState("recording");
            startPulse();
            // Simulate recording for 3s then processing
            setTimeout(() => {
              setRecordingState("processing");
              stopPulse();
              setTimeout(() => {
                setTranscript(SAMPLE_TRANSCRIPT);
                setRecordingState("done");
                setShowTranscript(true);
              }, 2000);
            }, 3000);
          },
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const handleStopRecording = () => {
    setRecordingState("processing");
    stopPulse();
    setTimeout(() => {
      setTranscript(SAMPLE_TRANSCRIPT);
      setRecordingState("done");
      setShowTranscript(true);
    }, 2000);
  };

  const handleAnalyzeTranscript = () => {
    if (!transcript.trim()) {
      Alert.alert("No Transcript", "Please record or type your contract details first.");
      return;
    }
    Alert.alert(
      "Analyze Voice Contract",
      "This will analyze the transcribed contract. Ready?",
      [
        {
          text: "Analyze Now",
          onPress: () => {
            navigation.navigate("DocumentInput");
          },
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const handleReset = () => {
    setRecordingState("idle");
    setTranscript("");
    setShowTranscript(false);
    setCurrentPrompt(0);
    stopPulse();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>🎤 INNOVATION 2</Text>
          </View>
          <Text style={styles.title}>Voice Mode</Text>
          <Text style={styles.subtitle}>
            Speak your contract — for the 250 million Indians who can't read
            legal documents
          </Text>
        </View>

        {/* Language Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Choose Your Language</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.languageRow}>
              {LANGUAGE_OPTIONS.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageChip,
                    selectedLanguage === lang.code && styles.languageChipSelected,
                  ]}
                  onPress={() => setSelectedLanguage(lang.code)}
                >
                  <Text style={styles.languageFlag}>{lang.flag}</Text>
                  <Text
                    style={[
                      styles.languageLabel,
                      selectedLanguage === lang.code &&
                        styles.languageLabelSelected,
                    ]}
                  >
                    {lang.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Guided Prompts */}
        {recordingState === "idle" && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>📋 What to Say</Text>
            <View style={styles.promptCard}>
              {GUIDED_PROMPTS.map((prompt, index) => (
                <View key={index} style={styles.promptRow}>
                  <View
                    style={[
                      styles.promptNumber,
                      index < currentPrompt && styles.promptNumberDone,
                    ]}
                  >
                    {index < currentPrompt ? (
                      <Ionicons name="checkmark" size={12} color="#ffffff" />
                    ) : (
                      <Text style={styles.promptNumberText}>{index + 1}</Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.promptText,
                      index < currentPrompt && styles.promptTextDone,
                    ]}
                  >
                    {prompt}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recording Button */}
        <View style={styles.recordingCenter}>
          {recordingState === "idle" && (
            <View style={styles.recordingArea}>
              <Text style={styles.recordHint}>
                Tap the mic to start speaking your contract
              </Text>
              <TouchableOpacity
                style={styles.micButton}
                onPress={handleStartRecording}
              >
                <Ionicons name="mic" size={48} color="#ffffff" />
              </TouchableOpacity>
              <Text style={styles.recordTip}>
                Speak naturally in your language
              </Text>
            </View>
          )}

          {recordingState === "recording" && (
            <View style={styles.recordingArea}>
              <Text style={styles.recordingActiveText}>🔴 Recording...</Text>
              <Animated.View
                style={[
                  styles.micButtonActive,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              >
                <TouchableOpacity onPress={handleStopRecording}>
                  <Ionicons name="stop" size={48} color="#ffffff" />
                </TouchableOpacity>
              </Animated.View>
              <Text style={styles.recordTip}>Tap to stop recording</Text>
              <View style={styles.currentPromptBox}>
                <Text style={styles.currentPromptLabel}>Say:</Text>
                <Text style={styles.currentPromptText}>
                  {GUIDED_PROMPTS[currentPrompt % GUIDED_PROMPTS.length]}
                </Text>
              </View>
            </View>
          )}

          {recordingState === "processing" && (
            <View style={styles.recordingArea}>
              <View style={styles.processingBox}>
                <Text style={styles.processingTitle}>🧠 Transcribing...</Text>
                <Text style={styles.processingSubtitle}>
                  Converting your speech to text and detecting document type
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Transcript */}
        {showTranscript && transcript && (
          <View style={styles.section}>
            <View style={styles.transcriptCardHeader}>
              <Text style={styles.sectionLabel}>📄 Transcript</Text>
              <TouchableOpacity onPress={handleReset}>
                <Text style={styles.retryLink}>🔄 Re-record</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.transcriptCard}>
              <View style={styles.transcriptSuccess}>
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text style={styles.transcriptSuccessText}>
                  Speech recognized successfully!
                </Text>
              </View>
              <Text style={styles.transcriptText}>{transcript}</Text>

              <View style={styles.detectedInfo}>
                <View style={styles.detectedChip}>
                  <Ionicons name="document-text" size={14} color="#2563eb" />
                  <Text style={styles.detectedChipText}>
                    Rental Agreement detected
                  </Text>
                </View>
                <View style={styles.detectedChip}>
                  <Ionicons name="location" size={14} color="#2563eb" />
                  <Text style={styles.detectedChipText}>Bangalore, Karnataka</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.analyzeButton}
                onPress={handleAnalyzeTranscript}
              >
                <Ionicons name="sparkles" size={18} color="#ffffff" />
                <Text style={styles.analyzeButtonText}>
                  Analyze This Contract
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Impact Section */}
        <View style={styles.section}>
          <View style={styles.impactCard}>
            <Text style={styles.impactTitle}>Why Voice Mode Matters</Text>
            <View style={styles.impactStat}>
              <Text style={styles.impactNumber}>250M</Text>
              <Text style={styles.impactLabel}>
                Indians who struggle with written legal docs
              </Text>
            </View>
            <View style={styles.impactStat}>
              <Text style={styles.impactNumber}>22</Text>
              <Text style={styles.impactLabel}>Languages supported</Text>
            </View>
            <View style={styles.impactStat}>
              <Text style={styles.impactNumber}>0</Text>
              <Text style={styles.impactLabel}>
                Other legal AI tools serve this population
              </Text>
            </View>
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
    backgroundColor: "#064e3b",
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
  },
  headerBadge: {
    backgroundColor: "#065f46",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  headerBadgeText: { color: "#6ee7b7", fontSize: 11, fontWeight: "700" },
  title: { fontSize: 28, fontWeight: "800", color: "#ffffff", marginBottom: 6 },
  subtitle: { fontSize: 13, color: "#a7f3d0", lineHeight: 19 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12,
  },
  languageRow: { flexDirection: "row", gap: 8 },
  languageChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#ffffff",
  },
  languageChipSelected: {
    borderColor: "#059669",
    backgroundColor: "#ecfdf5",
  },
  languageFlag: { fontSize: 16 },
  languageLabel: { fontSize: 13, color: "#475569", fontWeight: "600" },
  languageLabelSelected: { color: "#059669" },
  promptCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 12,
  },
  promptRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  promptNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center",
  },
  promptNumberDone: { backgroundColor: "#10b981" },
  promptNumberText: { fontSize: 12, fontWeight: "700", color: "#475569" },
  promptText: { fontSize: 13, color: "#334155", flex: 1 },
  promptTextDone: { color: "#10b981", textDecorationLine: "line-through" },
  recordingCenter: { alignItems: "center", marginBottom: 24 },
  recordingArea: { alignItems: "center", gap: 16, padding: 16 },
  recordHint: { fontSize: 14, color: "#64748b", textAlign: "center" },
  micButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  micButtonActive: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#ef4444",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  recordTip: { fontSize: 13, color: "#64748b", textAlign: "center" },
  recordingActiveText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#ef4444",
    textAlign: "center",
  },
  currentPromptBox: {
    backgroundColor: "#fef3c7",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#fde68a",
    width: "100%",
  },
  currentPromptLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#92400e",
    marginBottom: 4,
  },
  currentPromptText: { fontSize: 15, fontWeight: "600", color: "#78350f" },
  processingBox: {
    backgroundColor: "#f0fdf4",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#86efac",
  },
  processingTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#065f46",
    marginBottom: 8,
  },
  processingSubtitle: {
    fontSize: 13,
    color: "#047857",
    textAlign: "center",
    lineHeight: 18,
  },
  transcriptCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  retryLink: { fontSize: 14, color: "#2563eb", fontWeight: "600" },
  transcriptCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 14,
  },
  transcriptSuccess: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#f0fdf4",
    borderRadius: 10,
    padding: 10,
  },
  transcriptSuccessText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#065f46",
  },
  transcriptText: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 22,
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  detectedInfo: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  detectedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#eff6ff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  detectedChipText: { fontSize: 12, color: "#2563eb", fontWeight: "600" },
  analyzeButton: {
    backgroundColor: "#059669",
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  analyzeButtonText: { color: "#ffffff", fontWeight: "700", fontSize: 15 },
  impactCard: {
    backgroundColor: "#064e3b",
    borderRadius: 16,
    padding: 20,
  },
  impactTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#a7f3d0",
    marginBottom: 16,
  },
  impactStat: { marginBottom: 12 },
  impactNumber: {
    fontSize: 32,
    fontWeight: "900",
    color: "#6ee7b7",
    marginBottom: 2,
  },
  impactLabel: { fontSize: 13, color: "#a7f3d0", lineHeight: 18 },
});
