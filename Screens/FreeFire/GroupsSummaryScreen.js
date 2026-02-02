import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

export default function GroupsSummaryScreen({ route }) {
  const groups = route?.params?.groups ?? {};

  // Ensure groups is always an object
  const groupEntries = Object.entries(
    typeof groups === "object" && groups !== null ? groups : {}
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>GROUP SUMMARY</Text>

      <Text style={styles.subtitle}>
        Total Groups: {groupEntries.length}
      </Text>

      {groupEntries.length === 0 && (
        <Text style={styles.emptyCenter}>No groups found</Text>
      )}

      {groupEntries.map(([key, group]) => {
        // SAFELY validate teams array and values
        const teams = Array.isArray(group?.teams)
          ? group.teams.filter(
              (t) => typeof t === "string" && t.trim().length > 0
            )
          : [];

        return (
          <View key={key} style={styles.groupCard}>
            <Text style={styles.groupName}>
              {typeof group?.name === "string" && group.name.trim()
                ? group.name
                : "Unnamed Group"}
            </Text>

            {teams.length === 0 ? (
              <Text style={styles.empty}>No teams added</Text>
            ) : (
              teams.map((team, index) => (
                <Text
                  key={`${key}-${index}`}
                  style={styles.team}
                >
                  {index + 1}. {team}
                </Text>
              ))
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#020617",
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#ff6a00",
    textAlign: "center",
    marginBottom: 6,
  },

  subtitle: {
    textAlign: "center",
    color: "#94a3b8",
    marginBottom: 20,
    fontSize: 14,
  },

  groupCard: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,106,0,0.4)",
  },

  groupName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#ff6a00",
    marginBottom: 10,
  },

  team: {
    color: "#ffffff",
    fontWeight: "700",
    marginBottom: 6,
    fontSize: 14,
  },

  empty: {
    color: "#64748b",
    fontStyle: "italic",
    fontSize: 13,
  },

  emptyCenter: {
    color: "#64748b",
    textAlign: "center",
    marginTop: 40,
    fontStyle: "italic",
    fontSize: 14,
  },
});
