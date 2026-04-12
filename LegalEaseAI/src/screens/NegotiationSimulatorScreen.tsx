import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

interface NegotiationScenario {
  id: string;
  title: string;
  icon: string;
  roleplay: string;
  description: string;
  category: string;
}

interface ChatMessage {
  role: "user" | "ai" | "system";
  text: string;
  isObjection?: boolean;
  suggestedResponse?: string;
}

const SCENARIOS: NegotiationScenario[] = [
  {
    id: "rent_hike",
    title: "Fight Unreasonable Rent Hike",
    icon: "🏠",
    roleplay: "Greedy Landlord",
    description: "Your landlord wants 30% rent hike with 7 days notice",
    category: "Rental",
  },
  {
    id: "notice_period",
    title: "Negotiate Notice Period",
    icon: "📅",
    roleplay: "Strict HR Manager",
    description: "Your employer contract has a 3-month one-sided notice clause",
    category: "Employment",
  },
  {
    id: "security_deposit",
    title: "Get Security Deposit Back",
    icon: "💰",
    roleplay: "Evasive Landlord",
    description: "Landlord refusing to return security deposit with fake deductions",
    category: "Rental",
  },
  {
    id: "salary_negotiation",
    title: "Negotiate Salary Raise",
    icon: "💼",
    roleplay: "Budget-Conscious Manager",
    description: "Ask for a 25% raise based on performance and market rate",
    category: "Employment",
  },
  {
    id: "loan_penalty",
    title: "Challenge Loan Prepayment Penalty",
    icon: "🏦",
    roleplay: "Bank Officer",
    description: "Bank charging 5% prepayment penalty on personal loan",
    category: "Finance",
  },
  {
    id: "unfair_clause",
    title: "Remove Unfair Non-Compete",
    icon: "⚖️",
    roleplay: "Company Lawyer",
    description: "5-year global non-compete in your employment contract",
    category: "Employment",
  },
];

const SCENARIO_CONVERSATIONS: Record<string, ChatMessage[]> = {
  rent_hike: [
    {
      role: "system",
      text: '🎭 I\'m playing your LANDLORD. You just received a notice for 30% rent increase with 7 days notice. Practice negotiating. Start by responding to me.',
    },
    {
      role: "ai",
      text: "Listen, property prices have gone up. Everyone is increasing rent. I need 30% more from next month. If you don't like it, find another place.",
      isObjection: true,
      suggestedResponse:
        'Try: "Under Karnataka Rent Control Act Section 14, rent increases must be reasonable and with proper notice. A 30% hike isn\'t legally valid. I\'d like to negotiate within legal limits."',
    },
  ],
  notice_period: [
    {
      role: "system",
      text: "🎭 I'm playing your HR MANAGER. Your contract has a 3-month notice period but you want to leave in 1 month. Let's practice.",
    },
    {
      role: "ai",
      text: "You signed the contract. 3 months notice, that's the policy. We'll have to hold your salary and experience letter if you leave early.",
      isObjection: true,
      suggestedResponse:
        "Try: \"I'm willing to ensure proper knowledge transfer in 30 days. Holding salary is illegal under Payment of Wages Act. I'd like to reach a mutual agreement professionally.\"",
    },
  ],
  security_deposit: [
    {
      role: "system",
      text: "🎭 I'm your LANDLORD who's been avoiding returning your ₹60,000 deposit for 2 months. Practice demanding it back.",
    },
    {
      role: "ai",
      text: "There were damages to the property. Painting cost ₹20,000, cleaning ₹15,000... I'm deducting these. You'll get the rest eventually.",
      isObjection: true,
      suggestedResponse:
        "Try: \"I need itemized receipts for all deductions. Legally you must return the deposit within 21 days with proof. I'll file with the Rent Controller if not received by Friday.\"",
    },
  ],
  salary_negotiation: [
    {
      role: "system",
      text: "🎭 I'm your MANAGER. You want a 25% salary raise. I have budget constraints. Show me why you deserve it.",
    },
    {
      role: "ai",
      text: "Budget is tight this year. We can do 5% maximum. Everyone is getting the same.",
      isObjection: true,
      suggestedResponse:
        "Try: \"I've delivered X% revenue growth this year. Market benchmarks for my role start at ₹X in Bangalore. I'd like to discuss matching that — perhaps with a performance bonus structure.\"",
    },
  ],
  loan_penalty: [
    {
      role: "system",
      text: "🎭 I'm your BANK OFFICER. You want to prepay your personal loan but I'm citing 5% penalty.",
    },
    {
      role: "ai",
      text: "Our policy clearly states 5% prepayment charges. There's nothing I can do about it.",
      isObjection: true,
      suggestedResponse:
        "Try: \"RBI circular dated 2020 prohibits prepayment penalties on floating rate personal loans. I'd like you to check your internal policy against RBI guidelines before applying this charge.\"",
    },
  ],
  unfair_clause: [
    {
      role: "system",
      text: "🎭 I'm your COMPANY LAWYER defending a 5-year global non-compete clause. You want it removed.",
    },
    {
      role: "ai",
      text: "This is standard practice. Every company has it. If you want the job, you sign the contract.",
      isObjection: true,
      suggestedResponse:
        "Try: \"Indian courts have consistently held 5-year global non-competes as unreasonable restraint of trade under Section 27 of the Indian Contract Act. A 1-year, same-city clause is reasonable — I'm happy to sign that.\"",
    },
  ],
};

const TIPS_BANK = [
  "📌 Always quote the specific law and section — it signals you know your rights",
  "🎯 Stay calm and factual. Emotion weakens your position",
  "📝 Document every conversation in writing after the call",
  "⚖️ Mention legal action matter-of-factly, not as a threat",
  "🤝 Offer a compromise — it's easier for them to say yes",
  "📱 Record calls (check local laws), or follow up every call with an email",
  "💡 Never sign anything under pressure. Ask for 24-48 hours to review",
];

export default function NegotiationSimulatorScreen() {
  const [selectedScenario, setSelectedScenario] =
    useState<NegotiationScenario | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState("");
  const [round, setRound] = useState(0);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [score, setScore] = useState(0);
  const [filter, setFilter] = useState<string>("All");

  const categories = ["All", "Rental", "Employment", "Finance"];

  const filteredScenarios =
    filter === "All"
      ? SCENARIOS
      : SCENARIOS.filter((s) => s.category === filter);

  const startScenario = (scenario: NegotiationScenario) => {
    setSelectedScenario(scenario);
    const conversation = SCENARIO_CONVERSATIONS[scenario.id] ?? [];
    setMessages(conversation);
    setRound(0);
    setScore(0);
    setShowSuggestion(false);
    setUserInput("");
  };

  const handleSend = () => {
    if (!userInput.trim() || !selectedScenario) return;

    const userMsg: ChatMessage = { role: "user", text: userInput.trim() };
    const newMessages = [...messages, userMsg];

    // AI pushback responses
    const pushbacks = [
      {
        text: "That's not how it works here. I've been doing this for 20 years, you can't tell me the law.",
        suggestedResponse:
          "Try: \"Respectfully, I have the relevant law printed here. Shall we read it together? I want to resolve this without involving the Rent Controller.\"",
      },
      {
        text: "Fine, you know the law. But lawyers are expensive and courts take years. You'll give up before then.",
        suggestedResponse:
          "Try: \"Actually, the Rent Control court has a fast-track process. My legal aid is free through the State Legal Services Authority. Shall I proceed?\"",
      },
      {
        text: "Okay, let's talk. What exactly are you proposing we do here?",
        suggestedResponse:
          "Perfect! Propose a specific, fair solution with a timeline. Example: \"I propose we agree to X by this Friday and confirm it in writing.\"",
      },
    ];

    const pushback = pushbacks[round % pushbacks.length];
    const aiMsg: ChatMessage = {
      role: "ai",
      text: pushback?.text ?? "Let's continue negotiating.",
      isObjection: round < 2,
      suggestedResponse: pushback?.suggestedResponse,
    };

    setMessages([...newMessages, aiMsg]);
    setRound(round + 1);
    setScore(score + 10);
    setUserInput("");
    setShowSuggestion(false);
  };

  const exitScenario = () => {
    setSelectedScenario(null);
    setMessages([]);
    setRound(0);
    setScore(0);
  };

  return (
    <SafeAreaView style={styles.container}>
      {!selectedScenario ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>🥊 INNOVATION 4</Text>
            </View>
            <Text style={styles.title}>Negotiation Simulator</Text>
            <Text style={styles.subtitle}>
              Practice before the real talk. I'll play the other side and push
              back — hard.
            </Text>
          </View>

          {/* Category Filter */}
          <View style={styles.section}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.filterRow}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.filterChip,
                      filter === cat && styles.filterChipSelected,
                    ]}
                    onPress={() => setFilter(cat)}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        filter === cat && styles.filterTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Scenarios */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Choose a Scenario</Text>
            {filteredScenarios.map((scenario) => (
              <TouchableOpacity
                key={scenario.id}
                style={styles.scenarioCard}
                onPress={() => startScenario(scenario)}
              >
                <View style={styles.scenarioLeft}>
                  <Text style={styles.scenarioIcon}>{scenario.icon}</Text>
                  <View style={styles.scenarioText}>
                    <View style={styles.scenarioTitleRow}>
                      <Text style={styles.scenarioTitle}>{scenario.title}</Text>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>
                          {scenario.category}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.scenarioDescription}>
                      {scenario.description}
                    </Text>
                    <Text style={styles.scenarioRoleplay}>
                      🎭 I'll play: {scenario.roleplay}
                    </Text>
                  </View>
                </View>
                <Ionicons name="play-circle" size={28} color="#f97316" />
              </TouchableOpacity>
            ))}
          </View>

          {/* Tips Section */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>🧠 Negotiation Tips</Text>
            <View style={styles.tipsCard}>
              {TIPS_BANK.map((tip, index) => (
                <Text key={index} style={styles.tipItem}>
                  {tip}
                </Text>
              ))}
            </View>
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* Simulator Header */}
          <View style={styles.simHeader}>
            <TouchableOpacity onPress={exitScenario} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#f97316" />
            </TouchableOpacity>
            <View style={styles.simHeaderCenter}>
              <Text style={styles.simTitle}>{selectedScenario.title}</Text>
              <Text style={styles.simSubtitle}>📍 Round {round + 1}</Text>
            </View>
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreText}>+{score}</Text>
            </View>
          </View>

          {/* Chat */}
          <ScrollView
            style={styles.chatContainer}
            contentContainerStyle={styles.chatContent}
          >
            {messages.map((msg, index) => (
              <View
                key={index}
                style={[
                  styles.messageBubble,
                  msg.role === "user"
                    ? styles.userBubble
                    : msg.role === "system"
                    ? styles.systemBubble
                    : msg.isObjection
                    ? styles.objectionBubble
                    : styles.aiBubble,
                ]}
              >
                {msg.role === "system" && (
                  <Text style={styles.systemText}>{msg.text}</Text>
                )}
                {msg.role === "ai" && (
                  <>
                    <View style={styles.aiBubbleHeader}>
                      <Text style={styles.aiRole}>
                        👤 {selectedScenario.roleplay}
                      </Text>
                      {msg.isObjection && (
                        <View style={styles.objectionTag}>
                          <Text style={styles.objectionTagText}>PUSH-BACK</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.aiText}>{msg.text}</Text>
                    {msg.suggestedResponse && (
                      <TouchableOpacity
                        style={styles.hintButton}
                        onPress={() => setShowSuggestion(!showSuggestion)}
                      >
                        <Ionicons name="bulb-outline" size={14} color="#f59e0b" />
                        <Text style={styles.hintButtonText}>
                          {showSuggestion ? "Hide hint" : "Show suggested response"}
                        </Text>
                      </TouchableOpacity>
                    )}
                    {showSuggestion && msg.suggestedResponse && (
                      <View style={styles.hintBox}>
                        <Text style={styles.hintText}>
                          {msg.suggestedResponse}
                        </Text>
                      </View>
                    )}
                  </>
                )}
                {msg.role === "user" && (
                  <Text style={styles.userText}>{msg.text}</Text>
                )}
              </View>
            ))}
          </ScrollView>

          {/* Input */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.chatInput}
              placeholder="Type your response..."
              value={userInput}
              onChangeText={setUserInput}
              multiline
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleSend}
              disabled={!userInput.trim()}
            >
              <Ionicons name="send" size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    backgroundColor: "#c2410c",
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
  },
  headerBadge: {
    backgroundColor: "#b91c1c",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  headerBadgeText: { color: "#fecaca", fontSize: 11, fontWeight: "700" },
  title: { fontSize: 28, fontWeight: "800", color: "#ffffff", marginBottom: 6 },
  subtitle: { fontSize: 13, color: "#fed7aa", lineHeight: 19 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12,
  },
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#ffffff",
  },
  filterChipSelected: { borderColor: "#f97316", backgroundColor: "#fff7ed" },
  filterText: { fontSize: 13, color: "#475569", fontWeight: "600" },
  filterTextSelected: { color: "#ea580c" },
  scenarioCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 12,
  },
  scenarioLeft: { flex: 1, flexDirection: "row", gap: 12, alignItems: "flex-start" },
  scenarioIcon: { fontSize: 32 },
  scenarioText: { flex: 1 },
  scenarioTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 4,
  },
  scenarioTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a" },
  categoryBadge: {
    backgroundColor: "#fff7ed",
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  categoryBadgeText: { fontSize: 10, color: "#ea580c", fontWeight: "700" },
  scenarioDescription: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 18,
    marginBottom: 4,
  },
  scenarioRoleplay: { fontSize: 11, color: "#f97316", fontWeight: "700" },
  tipsCard: {
    backgroundColor: "#1c1917",
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  tipItem: { fontSize: 13, color: "#e7e5e4", lineHeight: 20 },
  simHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#fff7ed",
    justifyContent: "center",
    alignItems: "center",
  },
  simHeaderCenter: { flex: 1 },
  simTitle: { fontSize: 15, fontWeight: "800", color: "#0f172a" },
  simSubtitle: { fontSize: 11, color: "#64748b" },
  scoreBadge: {
    backgroundColor: "#10b981",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  scoreText: { fontSize: 13, fontWeight: "800", color: "#ffffff" },
  chatContainer: { flex: 1, backgroundColor: "#f8fafc" },
  chatContent: { padding: 16, gap: 12 },
  messageBubble: { borderRadius: 14, padding: 14, maxWidth: "92%" },
  systemBubble: {
    backgroundColor: "#1e1b4b",
    alignSelf: "center",
    maxWidth: "100%",
  },
  systemText: { color: "#c7d2fe", fontSize: 13, lineHeight: 18, textAlign: "center" },
  objectionBubble: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fca5a5",
    alignSelf: "flex-start",
  },
  aiBubble: {
    backgroundColor: "#f1f5f9",
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  userBubble: { backgroundColor: "#f97316", alignSelf: "flex-end" },
  aiBubbleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  aiRole: { fontSize: 11, fontWeight: "700", color: "#64748b" },
  objectionTag: {
    backgroundColor: "#ef4444",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  objectionTagText: { fontSize: 9, fontWeight: "800", color: "#ffffff" },
  aiText: { fontSize: 14, color: "#1e293b", lineHeight: 20 },
  userText: { fontSize: 14, color: "#ffffff", lineHeight: 20 },
  hintButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    padding: 6,
    backgroundColor: "#fffbeb",
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  hintButtonText: { fontSize: 12, color: "#d97706", fontWeight: "600" },
  hintBox: {
    backgroundColor: "#fef3c7",
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  hintText: { fontSize: 12, color: "#78350f", lineHeight: 18 },
  inputBar: {
    flexDirection: "row",
    padding: 12,
    gap: 8,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    alignItems: "flex-end",
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1e293b",
    maxHeight: 100,
    backgroundColor: "#f8fafc",
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f97316",
    justifyContent: "center",
    alignItems: "center",
  },
});
