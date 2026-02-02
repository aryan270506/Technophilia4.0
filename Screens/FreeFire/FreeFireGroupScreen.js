import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { ref, set, onValue } from "firebase/database";
import { db } from "../firebase";
import { useNavigation } from "@react-navigation/native";


const EMPTY_SLOTS = Array(12).fill("");

export default function FreeFireGroupScreen() {
  const [mode, setMode] = useState("LIST"); // LIST | EDIT
  const [groups, setGroups] = useState({});
  const [activeGroup, setActiveGroup] = useState(null);
    const navigation = useNavigation();

  /* 🔹 Load groups from Firebase */
  useEffect(() => {
    const groupsRef = ref(db, "freefire");

    const unsubscribe = onValue(groupsRef, (snapshot) => {
      const data = snapshot.val() || {};
      setGroups(data);
    });

    return () => unsubscribe();
  }, []);

  const currentGroup = activeGroup ? groups[activeGroup] : null;

  /* 🔹 Open existing group */
  const openGroup = (key) => {
    setActiveGroup(key);
    setMode("EDIT");
  };

  /* 🔹 Add new group */
  const addNewGroup = () => {
    const nextKey = String.fromCharCode(65 + Object.keys(groups).length);

    setGroups((prev) => ({
      ...prev,
      [nextKey]: {
        name: `Group ${nextKey}`,
        teams: [...EMPTY_SLOTS],
      },
    }));

    setActiveGroup(nextKey);
    setMode("EDIT");
  };

  /* 🔹 Update group name */
  const updateGroupName = (text) => {
    setGroups({
      ...groups,
      [activeGroup]: {
        ...currentGroup,
        name: text,
      },
    });
  };

  /* 🔹 Update team slot */
  const updateTeam = (text, index) => {
    const updatedTeams = [...currentGroup.teams];
    updatedTeams[index] = text;

    setGroups({
      ...groups,
      [activeGroup]: {
        ...currentGroup,
        teams: updatedTeams,
      },
    });
  };

 const handleCreateTournament = () => {
  navigation.navigate("FreeFireTournamentScreen", {
    groupData: currentGroup,
    groupKey: activeGroup,
  });
};




  /* 🔹 Save to Firebase */
  const handleSave = async () => {
    try {
      await set(ref(db, "freefire"), groups);
      Alert.alert("Success", "Group saved successfully");
      setMode("LIST");
      setActiveGroup(null);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to save data");
    }
  };

  /* ===========================
     📋 LIST MODE UI
  ============================ */
  if (mode === "LIST") {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>FREE FIRE GROUPS</Text>

        {Object.keys(groups).length === 0 && (
          <Text style={styles.empty}>No groups created yet</Text>
        )}

        {Object.entries(groups).map(([key, group]) => (
          <TouchableOpacity
            key={key}
            style={styles.groupCard}
            onPress={() => openGroup(key)}
          >
            <Text style={styles.groupName}>{group.name}</Text>
            <Text style={styles.groupSub}>
              Teams: {group.teams.filter((t) => t.trim()).length}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.addButton} onPress={addNewGroup}>
          <Text style={styles.addText}>+ ADD GROUP</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  /* ===========================
     ✏️ EDIT MODE UI
  ============================ */
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>EDIT GROUP</Text>

      <TextInput
        style={styles.groupInput}
        value={currentGroup.name}
        onChangeText={updateGroupName}
        placeholder="Group Name"
        placeholderTextColor="#64748b"
      />

      {currentGroup.teams.map((team, index) => (
        <View key={index} style={styles.row}>
          <View style={styles.slotBox}>
            <Text style={styles.slotText}>Slot {index + 1}</Text>
          </View>

          <TextInput
            style={styles.teamInput}
            placeholder="Team Name"
            placeholderTextColor="#475569"
            value={team}
            onChangeText={(text) => updateTeam(text, index)}
          />
        </View>
      ))}

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
  <Text style={styles.saveText}>SAVE GROUP</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.tournamentButton}
  onPress={handleCreateTournament}
>
  <Text style={styles.tournamentText}>CREATE TOURNAMENT</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.backButton}
  onPress={() => {
    setMode("LIST");
    setActiveGroup(null);
  }}
>
  <Text style={styles.backText}>← BACK</Text>
</TouchableOpacity>

    </ScrollView>
  );
}

/* ===========================
   🎨 STYLES
=========================== */
const styles = StyleSheet.create({
  container: {
    backgroundColor: "#020617",
    padding: 20,
    paddingBottom: 60,
    flexGrow: 1,
  },

  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#ff6a00",
    textAlign: "center",
    marginBottom: 20,
  },

  empty: {
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 40,
  },

  groupCard: {
    backgroundColor: "#0f172a",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ff6a00",
  },

  groupName: {
    color: "#ff6a00",
    fontWeight: "900",
    fontSize: 18,
  },

  groupSub: {
    color: "#94a3b8",
    marginTop: 4,
  },

  tournamentButton: {
  backgroundColor: "#0f172a",
  paddingVertical: 18,
  borderRadius: 16,
  alignItems: "center",
  marginTop: 16,
  borderWidth: 2,
  borderColor: "#ff6a00",
},

tournamentText: {
  color: "#ff6a00",
  fontWeight: "900",
  fontSize: 16,
},


  addButton: {
    backgroundColor: "#ff6a00",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 30,
  },

  addText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },

  groupInput: {
    backgroundColor: "#0f172a",
    borderRadius: 14,
    padding: 16,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#ff6a00",
    marginBottom: 14,
    fontWeight: "700",
  },

  row: {
    flexDirection: "row",
    marginBottom: 10,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,106,0,0.4)",
  },

  slotBox: {
    width: "30%",
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
    padding: 14,
  },

  slotText: {
    color: "#ff6a00",
    fontWeight: "900",
  },

  teamInput: {
    width: "70%",
    backgroundColor: "#020617",
    padding: 14,
    color: "#fff",
    fontWeight: "700",
  },

  saveButton: {
    backgroundColor: "#ff6a00",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 30,
  },

  saveText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },

  backButton: {
    alignItems: "center",
    marginTop: 16,
  },

  backText: {
    color: "#94a3b8",
    fontWeight: "700",
  },
});
