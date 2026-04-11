import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { AnalysisResult } from "../../../lib/types";

interface RightsAwarenessProps {
  rights: AnalysisResult["rights_awareness"];
  location?: string;
  onLocationUpdate?: (location: string) => void;
}

interface LocationInfo {
  city?: string;
  state?: string;
  country?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

const RightsAwareness: React.FC<RightsAwarenessProps> = ({
  rights,
  location: propLocation,
  onLocationUpdate,
}) => {
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    laws: false,
    violations: false,
    contacts: false,
  });

  useEffect(() => {
    if (propLocation) {
      const parts = propLocation.split(",").map((p) => p.trim());
      setLocationInfo({
        city: parts[0] || "Unknown",
        state: parts[1] || "",
        country: parts[2] || "",
      });
    } else {
      requestLocationPermission();
    }
  }, [propLocation]);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        fetchCurrentLocation();
      } else {
        setLocationInfo({
          city: "Location permission denied",
          country: "Using default jurisdiction",
        });
      }
    } catch (error) {
      console.error("Location permission error:", error);
      setLocationInfo({
        city: "Unable to determine location",
        country: "Check device settings",
      });
    }
  };

  const fetchCurrentLocation = async () => {
    setLoadingLocation(true);
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;
      const geocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (geocode.length > 0) {
        const address = geocode[0];
        const newLocationInfo: LocationInfo = {
          city: address.city || address.subregion || "Unknown City",
          state: address.region || "",
          country: address.country || "",
          coordinates: { latitude, longitude },
        };

        setLocationInfo(newLocationInfo);

        if (onLocationUpdate) {
          const locationString = [
            newLocationInfo.city,
            newLocationInfo.state,
            newLocationInfo.country,
          ]
            .filter(Boolean)
            .join(", ");
          onLocationUpdate(locationString);
        }
      }
    } catch (error) {
      console.error("Location fetch error:", error);
      Alert.alert(
        "Location Error",
        "Unable to fetch your location. Using default jurisdiction.",
        [{ text: "OK" }],
      );
      setLocationInfo({
        city: "Default Jurisdiction",
        country: "Check your location settings",
      });
    } finally {
      setLoadingLocation(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleContactPress = (contact: {
    organization: string;
    contact: string;
  }) => {
    const { organization, contact: contactInfo } = contact;

    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanContact = contactInfo.replace(/[^\d+]/g, "");

    if (phoneRegex.test(cleanContact)) {
      Linking.openURL(`tel:${cleanContact}`).catch(() => {
        Alert.alert("Error", "Could not open phone dialer");
      });
    } else if (contactInfo.includes("@")) {
      Linking.openURL(`mailto:${contactInfo}`).catch(() => {
        Alert.alert("Error", "Could not open email app");
      });
    } else if (contactInfo.startsWith("http")) {
      Linking.openURL(contactInfo).catch(() => {
        Alert.alert("Error", "Could not open browser");
      });
    } else {
      Alert.alert(organization, `Contact: ${contactInfo}`, [
        { text: "Copy", onPress: () => console.log("Copy contact") },
        { text: "OK", style: "cancel" },
      ]);
    }
  };

  const handleLookupLaw = (lawReference: string) => {
    const searchQuery = encodeURIComponent(lawReference);
    const url = `https://www.google.com/search?q=${searchQuery}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Error", "Could not open browser");
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Ionicons name="book" size={24} color="#3B82F6" />
          <Text style={styles.headerTitle}>Know Your Rights</Text>
        </View>
        <Text style={styles.headerSubtitle}>
          Legal protections and resources based on your location
        </Text>
      </View>

      <View style={styles.locationSection}>
        <View style={styles.locationHeader}>
          <Ionicons name="location" size={20} color="#6B7280" />
          <Text style={styles.locationTitle}>Current Jurisdiction</Text>
          {loadingLocation && (
            <ActivityIndicator size="small" color="#3B82F6" />
          )}
        </View>

        {locationInfo ? (
          <View style={styles.locationInfo}>
            <View style={styles.locationTextContainer}>
              <Text style={styles.locationText}>
                {locationInfo.city}
                {locationInfo.state ? `, ${locationInfo.state}` : ""}
                {locationInfo.country ? `, ${locationInfo.country}` : ""}
              </Text>
              {locationInfo.coordinates && (
                <Text style={styles.coordinatesText}>
                  {locationInfo.coordinates.latitude.toFixed(4)}°,{" "}
                  {locationInfo.coordinates.longitude.toFixed(4)}°
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.locationUpdateButton}
              onPress={fetchCurrentLocation}
              disabled={loadingLocation}
            >
              <Ionicons
                name="refresh"
                size={18}
                color={loadingLocation ? "#9CA3AF" : "#3B82F6"}
              />
              <Text
                style={[
                  styles.locationUpdateText,
                  loadingLocation && styles.locationUpdateTextDisabled,
                ]}
              >
                Update
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.locationPlaceholder}>
            <Text style={styles.locationPlaceholderText}>
              Location not available
            </Text>
            <TouchableOpacity
              style={styles.enableLocationButton}
              onPress={requestLocationPermission}
            >
              <Text style={styles.enableLocationText}>Enable Location</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {rights.key_rights.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="scale" size={20} color="#3B82F6" />
              <Text style={styles.sectionTitle}>Your Key Rights</Text>
            </View>
            <View style={styles.rightsList}>
              {rights.key_rights.map((right, index) => (
                <View key={index} style={styles.rightCard}>
                  <Text style={styles.rightText}>{right.right}</Text>
                  <TouchableOpacity
                    style={styles.lawReferenceButton}
                    onPress={() => handleLookupLaw(right.law_reference)}
                  >
                    <Text style={styles.lawReferenceText}>
                      {right.law_reference}
                    </Text>
                    <Ionicons name="open-outline" size={16} color="#3B82F6" />
                  </TouchableOpacity>
                  <Text style={styles.rightExample}>
                    <Text style={styles.rightExampleLabel}>Example: </Text>
                    {right.example}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {rights.applicable_laws.length > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.expandableHeader}
              onPress={() => toggleSection("laws")}
            >
              <View style={styles.sectionHeader}>
                <Ionicons name="document-text" size={20} color="#8B5CF6" />
                <Text style={styles.sectionTitle}>
                  Applicable Laws ({rights.applicable_laws.length})
                </Text>
              </View>
              <Ionicons
                name={expandedSections.laws ? "chevron-up" : "chevron-down"}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>

            {expandedSections.laws && (
              <View style={styles.expandedContent}>
                <View style={styles.lawsList}>
                  {rights.applicable_laws.map((law, index) => (
                    <View key={index} style={styles.lawItem}>
                      <View style={styles.lawBullet} />
                      <Text style={styles.lawText}>{law}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {rights.common_violations.length > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.expandableHeader}
              onPress={() => toggleSection("violations")}
            >
              <View style={styles.sectionHeader}>
                <Ionicons name="warning" size={20} color="#F59E0B" />
                <Text style={styles.sectionTitle}>Watch Out For</Text>
              </View>
              <Ionicons
                name={
                  expandedSections.violations ? "chevron-up" : "chevron-down"
                }
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>

            {expandedSections.violations && (
              <View style={styles.expandedContent}>
                <View style={styles.violationsContainer}>
                  {rights.common_violations.map((violation, index) => (
                    <View key={index} style={styles.violationItem}>
                      <View style={styles.violationBullet} />
                      <Text style={styles.violationText}>{violation}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {rights.what_to_do_if_violated && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={styles.sectionTitle}>
                If Your Rights Are Violated
              </Text>
            </View>
            <View style={styles.violationActionCard}>
              <Text style={styles.violationActionText}>
                {rights.what_to_do_if_violated}
              </Text>
            </View>
          </View>
        )}

        {rights.useful_contacts.length > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.expandableHeader}
              onPress={() => toggleSection("contacts")}
            >
              <View style={styles.sectionHeader}>
                <Ionicons name="call" size={20} color="#10B981" />
                <Text style={styles.sectionTitle}>
                  Useful Contacts ({rights.useful_contacts.length})
                </Text>
              </View>
              <Ionicons
                name={expandedSections.contacts ? "chevron-up" : "chevron-down"}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>

            {expandedSections.contacts && (
              <View style={styles.expandedContent}>
                <View style={styles.contactsList}>
                  {rights.useful_contacts.map((contact, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.contactCard}
                      onPress={() => handleContactPress(contact)}
                    >
                      <View style={styles.contactHeader}>
                        <Text style={styles.contactOrganization}>
                          {contact.organization}
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#9CA3AF"
                        />
                      </View>
                      <Text style={styles.contactPurpose}>
                        {contact.purpose}
                      </Text>
                      <Text style={styles.contactInfo}>{contact.contact}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerNote}>
          <Ionicons name="information-circle" size={18} color="#6B7280" />
          <Text style={styles.footerNoteText}>
            Legal information is for educational purposes. Consult a qualified
            attorney for specific advice.
          </Text>
        </View>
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
  locationSection: {
    padding: 16,
    backgroundColor: "#F9FAFB",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    flex: 1,
  },
  locationInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    padding: 12,
  },
  locationTextContainer: {
    flex: 1,
    gap: 4,
  },
  locationText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#111827",
  },
  coordinatesText: {
    fontSize: 12,
    color: "#6B7280",
    fontFamily: "monospace",
  },
  locationUpdateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#EFF6FF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  locationUpdateText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#3B82F6",
  },
  locationUpdateTextDisabled: {
    color: "#9CA3AF",
  },
  locationPlaceholder: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    gap: 12,
  },
  locationPlaceholderText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  enableLocationButton: {
    backgroundColor: "#3B82F6",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  enableLocationText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  scrollView: {
    maxHeight: 400,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    flex: 1,
  },
  expandableHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  expandedContent: {
    marginTop: 12,
  },
  rightsList: {
    gap: 12,
    marginTop: 12,
  },
  rightCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    gap: 8,
  },
  rightText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  lawReferenceButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#EFF6FF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  lawReferenceText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1D4ED8",
  },
  rightExample: {
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 20,
  },
  rightExampleLabel: {
    fontWeight: "600",
    color: "#111827",
  },
  lawsList: {
    gap: 8,
  },
  lawItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  lawBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#8B5CF6",
    marginTop: 7,
  },
  lawText: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  violationsContainer: {
    gap: 8,
  },
  violationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  violationBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#F59E0B",
    marginTop: 7,
  },
  violationText: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  violationActionCard: {
    marginTop: 12,
    backgroundColor: "#FEF2F2",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 12,
  },
  violationActionText: {
    fontSize: 14,
    color: "#7F1D1D",
    lineHeight: 20,
  },
  contactsList: {
    gap: 10,
  },
  contactCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    gap: 6,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  contactOrganization: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  contactPurpose: {
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 18,
  },
  contactInfo: {
    fontSize: 13,
    fontWeight: "500",
    color: "#2563EB",
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    padding: 14,
    backgroundColor: "#F9FAFB",
  },
  footerNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  footerNoteText: {
    flex: 1,
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
});

export default RightsAwareness;
