import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { NavigationContainer, useNavigation } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAuthStore } from "../store/authStore";

// Screens
import {
  AnalysisDashboardScreen,
  DocumentInputScreen,
  HistoryScreen,
  HomeScreen,
  InfoScreen,
  ProfileScreen,
  ClauseBattleScreen,
  VoiceModeScreen,
  RegionalRightsScreen,
  NegotiationSimulatorScreen,
  CrowdIntelligenceScreen,
} from "../screens";
import AuthNavigator from "./AuthNavigator";

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  DocumentInput: undefined;
  AnalysisDashboard: undefined;
  ClauseBattle: undefined;
  VoiceMode: undefined;
  RegionalRights: undefined;
  NegotiationSimulator: undefined;
  CrowdIntelligence: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Innovations: undefined;
  History: undefined;
  Profile: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const hubStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  header: {
    padding: 24,
    paddingTop: 32,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#ffffff",
    marginBottom: 6,
  },
  headerSubtitle: { fontSize: 14, color: "#94a3b8", lineHeight: 20 },
  grid: { paddingHorizontal: 16, gap: 12 },
  card: {
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  tagBadge: {
    alignSelf: "flex-start",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 12,
  },
  tagText: { fontSize: 10, fontWeight: "800", color: "#ffffff" },
  cardTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#ffffff",
    marginBottom: 6,
  },
  cardSubtitle: { fontSize: 14, color: "rgba(255,255,255,0.7)", lineHeight: 20 },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 14,
    alignSelf: "flex-end",
  },
});

function InnovationsHub() {
  const navigation = useNavigation<NavProp>();

  const innovations = [
    {
      id: "ClauseBattle",
      title: "⚔️ Clause Battle",
      subtitle: "Your clause vs. fair standard — see the real gap",
      color: "#1e1b4b",
      accent: "#4f46e5",
      route: "ClauseBattle" as keyof RootStackParamList,
      tag: "INNOVATION 1",
    },
    {
      id: "VoiceMode",
      title: "🎤 Voice Mode",
      subtitle: "Speak your contract for 250M who can't read",
      color: "#064e3b",
      accent: "#059669",
      route: "VoiceMode" as keyof RootStackParamList,
      tag: "INNOVATION 2",
    },
    {
      id: "RegionalRights",
      title: "📍 Regional Rights",
      subtitle: "Your state's exact laws, sections & helplines",
      color: "#4c1d95",
      accent: "#7c3aed",
      route: "RegionalRights" as keyof RootStackParamList,
      tag: "INNOVATION 3",
    },
    {
      id: "NegotiationSimulator",
      title: "🥊 Negotiation Sim",
      subtitle: "Practice before the real talk — I'll push back hard",
      color: "#c2410c",
      accent: "#f97316",
      route: "NegotiationSimulator" as keyof RootStackParamList,
      tag: "INNOVATION 4",
    },
    {
      id: "CrowdIntelligence",
      title: "🌐 Crowd Intelligence",
      subtitle: "See what 3,500+ users found & how they won",
      color: "#0e7490",
      accent: "#06b6d4",
      route: "CrowdIntelligence" as keyof RootStackParamList,
      tag: "INNOVATION 5",
    },
  ];

  return (
    <SafeAreaView style={hubStyles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={hubStyles.header}>
          <Text style={hubStyles.headerTitle}>🚀 5 Innovations</Text>
          <Text style={hubStyles.headerSubtitle}>
            Tools no other legal AI has built — for India's 1.4 billion
          </Text>
        </View>

        <View style={hubStyles.grid}>
          {innovations.map((inn) => (
            <TouchableOpacity
              key={inn.id}
              style={[hubStyles.card, { backgroundColor: inn.color }]}
              onPress={() => navigation.navigate(inn.route as any)}
            >
              <View
                style={[hubStyles.tagBadge, { backgroundColor: inn.accent }]}
              >
                <Text style={hubStyles.tagText}>{inn.tag}</Text>
              </View>
              <Text style={hubStyles.cardTitle}>{inn.title}</Text>
              <Text style={hubStyles.cardSubtitle}>{inn.subtitle}</Text>
              <View style={[hubStyles.arrow, { backgroundColor: inn.accent }]}>
                <Ionicons name="arrow-forward" size={16} color="#ffffff" />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Innovations") {
            iconName = focused ? "sparkles" : "sparkles-outline";
          } else if (route.name === "History") {
            iconName = focused ? "time" : "time-outline";
          } else {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#64748b",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e2e8f0",
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen
        name="Innovations"
        component={InnovationsHub}
        options={{ tabBarLabel: "Innovations" }}
      />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated } = useAuthStore();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: "#2563eb" },
          headerTintColor: "#ffffff",
          headerTitleStyle: { fontWeight: "600" },
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen
            name="Auth"
            component={AuthNavigator}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="DocumentInput"
              component={DocumentInputScreen}
              options={{ title: "Upload Document" }}
            />
            <Stack.Screen
              name="AnalysisDashboard"
              component={AnalysisDashboardScreen}
              options={{ title: "Analysis Results" }}
            />
            <Stack.Screen
              name="ClauseBattle"
              component={ClauseBattleScreen}
              options={{
                title: "⚔️ Clause Battle",
                headerStyle: { backgroundColor: "#1e1b4b" },
              }}
            />
            <Stack.Screen
              name="VoiceMode"
              component={VoiceModeScreen}
              options={{
                title: "🎤 Voice Mode",
                headerStyle: { backgroundColor: "#064e3b" },
              }}
            />
            <Stack.Screen
              name="RegionalRights"
              component={RegionalRightsScreen}
              options={{
                title: "📍 Regional Rights",
                headerStyle: { backgroundColor: "#4c1d95" },
              }}
            />
            <Stack.Screen
              name="NegotiationSimulator"
              component={NegotiationSimulatorScreen}
              options={{
                title: "🥊 Negotiation Sim",
                headerStyle: { backgroundColor: "#c2410c" },
              }}
            />
            <Stack.Screen
              name="CrowdIntelligence"
              component={CrowdIntelligenceScreen}
              options={{
                title: "🌐 Crowd Intelligence",
                headerStyle: { backgroundColor: "#0e7490" },
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
