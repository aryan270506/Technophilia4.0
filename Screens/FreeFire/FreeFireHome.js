import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function FreeFireHome({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>FREE FIRE</Text>
      <Text style={styles.subtitle}>Tournament Dashboard</Text>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.navigate("FreeFireGroupScreen")}

      >
        <Text style={styles.buttonText}>CREATE GROUP</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    color: "#ff6a00",
  },
  subtitle: {
    color: "#94a3b8",
    marginBottom: 30,
  },
  primaryButton: {
    backgroundColor: "#ff6a00",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 14,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "900",
  },
});
