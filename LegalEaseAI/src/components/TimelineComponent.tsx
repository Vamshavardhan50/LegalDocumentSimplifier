import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  Alert,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { CriticalDate } from "../../../lib/types";

const { width } = Dimensions.get("window");

interface TimelineComponentProps {
  criticalDates: CriticalDate[];
  onDatePress?: (date: CriticalDate) => void;
  onAddToCalendar?: (date: CriticalDate) => void;
  onSetReminder?: (date: CriticalDate, daysOffset: number) => void;
}

const TimelineComponent: React.FC<TimelineComponentProps> = ({
  criticalDates,
  onDatePress,
  onAddToCalendar,
  onSetReminder,
}) => {
  const [expandedDateIndex, setExpandedDateIndex] = useState<number | null>(
    null,
  );
  const [animation] = useState(new Animated.Value(0));

  const toggleDate = (index: number) => {
    const isExpanding = expandedDateIndex !== index;
    setExpandedDateIndex(isExpanding ? index : null);

    Animated.timing(animation, {
      toValue: isExpanding ? 1 : 0,
      duration: 300,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
  };

  const getPriorityColor = (priority: "CRITICAL" | "IMPORTANT" | "ROUTINE") => {
    switch (priority) {
      case "CRITICAL":
        return "#ef4444";
      case "IMPORTANT":
        return "#f59e0b";
      case "ROUTINE":
        return "#10b981";
      default:
        return "#6b7280";
    }
  };

  const getPriorityIcon = (priority: "CRITICAL" | "IMPORTANT" | "ROUTINE") => {
    switch (priority) {
      case "CRITICAL":
        return "alert-circle";
      case "IMPORTANT":
        return "warning";
      case "ROUTINE":
        return "checkmark-circle";
      default:
        return "calendar";
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const handleAddToCalendar = (date: CriticalDate) => {
    Alert.alert("Add to Calendar", `Add "${date.event}" to your calendar?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Add", onPress: () => onAddToCalendar?.(date) },
    ]);
  };

  const handleSetReminder = (date: CriticalDate) => {
    Alert.alert("Set Reminder", `Set a reminder for "${date.event}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "1 day before",
        onPress: () => onSetReminder?.(date, 1),
      },
      {
        text: "3 days before",
        onPress: () => onSetReminder?.(date, 3),
      },
      {
        text: "1 week before",
        onPress: () => onSetReminder?.(date, 7),
      },
    ]);
  };

  const renderTimelineItem = (date: CriticalDate, index: number) => {
    const isExpanded = expandedDateIndex === index;
    const priorityColor = getPriorityColor(date.priority);
    const daysUntil = calculateDaysUntil(date.date);

    return (
      <View key={index} style={styles.timelineItem}>
        {/* Timeline line and dot */}
        <View style={styles.timelineLeft}>
          <View
            style={[styles.timelineDot, { backgroundColor: priorityColor }]}
          />
          {index < criticalDates.length - 1 && (
            <View style={styles.timelineLine} />
          )}
        </View>

        {/* Content */}
        <TouchableOpacity
          style={[styles.dateCard, isExpanded && styles.dateCardExpanded]}
          onPress={() => toggleDate(index)}
          activeOpacity={0.7}
        >
          <View style={styles.dateHeader}>
            <View style={styles.dateHeaderLeft}>
              <Ionicons
                name={getPriorityIcon(date.priority) as any}
                size={20}
                color={priorityColor}
              />
              <Text style={styles.dateEvent}>{date.event}</Text>
            </View>
            <View
              style={[styles.priorityBadge, { backgroundColor: priorityColor }]}
            >
              <Text style={styles.priorityBadgeText}>{date.priority}</Text>
            </View>
          </View>

          <View style={styles.dateDetails}>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={16} color="#6b7280" />
              <Text style={styles.dateText}>{formatDate(date.date)}</Text>
              {daysUntil !== null && (
                <View style={styles.daysUntilBadge}>
                  <Text style={styles.daysUntilText}>
                    {daysUntil === 0
                      ? "Today"
                      : daysUntil === 1
                        ? "Tomorrow"
                        : `${daysUntil} days`}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.dateRow}>
              <Ionicons
                name="document-text-outline"
                size={16}
                color="#6b7280"
              />
              <Text style={styles.clauseReference}>
                Clause: {date.clause_reference}
              </Text>
            </View>
          </View>

          {isExpanded && (
            <Animated.View style={styles.expandedContent}>
              <View style={styles.expandedSection}>
                <Text style={styles.expandedTitle}>Action Required</Text>
                <Text style={styles.expandedText}>{date.action_required}</Text>
              </View>

              <View style={styles.expandedSection}>
                <Text style={styles.expandedTitle}>Consequence if Missed</Text>
                <Text style={styles.expandedText}>{date.consequence}</Text>
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.calendarButton]}
                  onPress={() => handleAddToCalendar(date)}
                >
                  <Ionicons name="calendar" size={18} color="#1e40af" />
                  <Text style={styles.actionButtonText}>Add to Calendar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.reminderButton]}
                  onPress={() => handleSetReminder(date)}
                >
                  <Ionicons name="notifications" size={18} color="#1e40af" />
                  <Text style={styles.actionButtonText}>Set Reminder</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          <View style={styles.dateFooter}>
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => onDatePress?.(date)}
            >
              <Text style={styles.moreButtonText}>View Details</Text>
              <Ionicons name="chevron-forward" size={16} color="#1e40af" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const calculateDaysUntil = (dateStr: string): number | null => {
    try {
      const targetDate = new Date(dateStr);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      targetDate.setHours(0, 0, 0, 0);
      const diffTime = targetDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays >= 0 ? diffDays : null;
    } catch {
      return null;
    }
  };

  const sortedDates = [...criticalDates].sort((a, b) => {
    try {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    } catch {
      return 0;
    }
  });

  const criticalCount = criticalDates.filter(
    (d) => d.priority === "CRITICAL",
  ).length;
  const importantCount = criticalDates.filter(
    (d) => d.priority === "IMPORTANT",
  ).length;
  const routineCount = criticalDates.filter(
    (d) => d.priority === "ROUTINE",
  ).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Critical Dates Timeline</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: "#ef4444" }]} />
            <Text style={styles.statText}>{criticalCount} Critical</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: "#f59e0b" }]} />
            <Text style={styles.statText}>{importantCount} Important</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: "#10b981" }]} />
            <Text style={styles.statText}>{routineCount} Routine</Text>
          </View>
        </View>
      </View>

      {sortedDates.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={60} color="#d1d5db" />
          <Text style={styles.emptyStateTitle}>No Critical Dates</Text>
          <Text style={styles.emptyStateText}>
            This document doesn't have any critical dates or deadlines.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.timelineContainer}>
            {sortedDates.map((date, index) => renderTimelineItem(date, index))}
          </View>
        </ScrollView>
      )}

      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton}>
          <Ionicons name="download-outline" size={20} color="#1e40af" />
          <Text style={styles.footerButtonText}>Export Timeline</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton}>
          <Ionicons name="share-outline" size={20} color="#1e40af" />
          <Text style={styles.footerButtonText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    overflow: "hidden",
  },
  header: {
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statText: {
    fontSize: 12,
    color: "#6b7280",
  },
  scrollView: {
    flex: 1,
  },
  timelineContainer: {
    padding: 16,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 16,
  },
  timelineLeft: {
    width: 30,
    alignItems: "center",
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    zIndex: 1,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: "#d1d5db",
    marginTop: 2,
  },
  dateCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginLeft: 8,
  },
  dateCardExpanded: {
    borderColor: "#3b82f6",
    borderWidth: 1.5,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dateHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  dateEvent: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginLeft: 8,
    flex: 1,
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
  dateDetails: {
    marginBottom: 12,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: "#374151",
    marginLeft: 8,
    marginRight: 12,
  },
  clauseReference: {
    fontSize: 13,
    color: "#6b7280",
    marginLeft: 8,
    fontStyle: "italic",
  },
  daysUntilBadge: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  daysUntilText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#4b5563",
  },
  expandedContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  expandedSection: {
    marginBottom: 12,
  },
  expandedTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4b5563",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  expandedText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: "row",
    marginTop: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 12,
  },
  calendarButton: {
    backgroundColor: "#eff6ff",
  },
  reminderButton: {
    backgroundColor: "#f0f9ff",
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e40af",
    marginLeft: 6,
  },
  dateFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  moreButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  moreButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e40af",
    marginRight: 4,
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6b7280",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  footerButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    marginHorizontal: 8,
    backgroundColor: "#f8fafc",
    borderRadius: 8,
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e40af",
    marginLeft: 8,
  },
});

export default TimelineComponent;

