import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

import { useRoute, useNavigation } from "@react-navigation/native";

import { ref, push, onValue, update } from "firebase/database";
import { db } from "../firebase";
import { useEffect } from "react";



const placementPointsMap = {
  1: 12, 2: 9, 3: 8, 4: 7, 5: 6, 6: 5,
  7: 4, 8: 3, 9: 2, 10: 1, 11: 0, 12: 0,
};

export default function FreeFireTournamentScreen() {
    const [finalResults, setFinalResults] = useState(null);

    const navigation = useNavigation();
const route = useRoute();



  
  const groupData = route.params?.groupData;

  if (!groupData) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "white", textAlign: "center" }}>
          No group data found
        </Text>
      </View>
    );
  }

  useEffect(() => {
  const groupKey = route.params?.groupKey;
  if (!groupKey) return;

  const matchesRef = ref(db, `freefire/${groupKey}/matches`);

  const unsubscribe = onValue(matchesRef, snapshot => {
    if (!snapshot.exists()) {
      setMatches([]);
      return;
    }

    const data = snapshot.val();

    const loadedMatches = Object.entries(data).map(
      ([firebaseKey, matchData], index) => ({
        firebaseKey,              // useful later (edit/delete)
        id: matchData.matchNumber || index + 1,
        rows: matchData.results.map(r => ({
          team: r.team,
          kills: String(r.kills), // keep TextInput happy
        })),
        isSaved: true, // ✅ Mark as saved
        isEditing: false, // ✅ Not in edit mode
      })
    );

    setMatches(loadedMatches);
  });

  return () => unsubscribe();
}, []);


  const teams = groupData.teams.filter(t => t.trim());

  const [matches, setMatches] = useState([]);

  const saveMatchesToFirebase = async () => {
  try {
    const groupKey = route.params?.groupKey; // VERY IMPORTANT

    if (!groupKey) {
      alert("Group key missing");
      return;
    }

    for (const match of matches) {
     const formattedResults = match.rows.map((row, index) => {
  const placementPoints = placementPointsMap[index + 1] || 0;
  const kills = Number(row.kills) || 0;

  return {
    position: index + 1,
    team: row.team,
    kills,
    placementPoints,
    total: kills + placementPoints,
  };
});


      await push(ref(db, `freefire/${groupKey}/matches`), {
        createdAt: Date.now(),
        results: formattedResults,
      });
    }

    alert("Matches saved successfully ✅");
  } catch (err) {
    console.error(err);
    alert("Failed to save matches ❌");
  }
};


const calculateFinalResults = async () => {
  try {
    const groupKey = route.params?.groupKey;
    if (!groupKey) {
      alert("Group key missing");
      return;
    }

    // Fetch all matches
    const snapshot = await import("firebase/database").then(({ get, ref }) =>
      get(ref(db, `freefire/${groupKey}/matches`))
    );

    if (!snapshot.exists()) {
      alert("No matches found");
      return;
    }

    const matchesData = snapshot.val();

    const teamMap = {}; // { teamName: { kills, points } }

    Object.values(matchesData).forEach(match => {
      match.results.forEach(row => {
        if (!teamMap[row.team]) {
          teamMap[row.team] = { kills: 0, points: 0 };
        }

        teamMap[row.team].kills += row.kills;
        teamMap[row.team].points += row.total;
      });
    });

    // Convert to sorted array
    const ranked = Object.entries(teamMap)
      .map(([team, data]) => ({
        team,
        kills: data.kills,
        points: data.points,
      }))
      .sort((a, b) => b.points - a.points);

    setFinalResults(ranked);
  } catch (err) {
    console.error(err);
    alert("Failed to calculate final results");
  }
};


const saveSingleMatch = async (matchIndex) => {
  try {
    const groupKey = route.params?.groupKey;

    if (!groupKey) {
      alert("Group key missing");
      return;
    }

    const match = matches[matchIndex];

    // Validation (important)
    for (const row of match.rows) {
      if (!row.team) {
        alert("Please select all teams before saving");
        return;
      }
    }

    const results = match.rows.map((row, index) => {
  const placementPoints = placementPointsMap[index + 1];
  const kills = Number(row.kills) || 0;

  return {
    position: index + 1,
    team: row.team,
    kills,
    placementPoints,
    total: kills + placementPoints,
  };
});

    let firebaseKey;

    if (match.firebaseKey) {
      // Update existing match
      await update(ref(db, `freefire/${groupKey}/matches/${match.firebaseKey}`), {
        results,
        updatedAt: Date.now(),
      });
      firebaseKey = match.firebaseKey;
    } else {
      // Create new match
      const newRef = await push(ref(db, `freefire/${groupKey}/matches`), {
        createdAt: Date.now(),
        matchNumber: match.id,
        results,
      });
      firebaseKey = newRef.key;
    }

    // ✅ Update local state to mark as saved
    const updatedMatches = [...matches];
    updatedMatches[matchIndex] = {
      ...match,
      isSaved: true,
      isEditing: false,
      firebaseKey,
    };
    setMatches(updatedMatches);

    alert(`Match ${match.id} saved successfully ✅`);
  } catch (err) {
    console.error(err);
    alert("Failed to save match ❌");
  }
};

// ✅ Enable editing mode
const enableEditMode = (matchIndex) => {
  const updatedMatches = [...matches];
  updatedMatches[matchIndex].isEditing = true;
  setMatches(updatedMatches);
};

  

  const addMatch = () => {
    setMatches(prev => [
      ...prev,
      {
        id: prev.length + 1,
        rows: Array.from({ length: teams.length }, () => ({
          team: "",
          kills: "",
        })),
        isSaved: false, // ✅ New matches are not saved
        isEditing: false,
      },
    ]);
  };

  const updateRow = (matchIndex, rowIndex, field, value) => {
    const updated = [...matches];
    updated[matchIndex].rows[rowIndex][field] = value;
    setMatches(updated);
  };

  const calculateTotal = (kills, position) => {
    const killPoints = Number(kills) || 0;
    const placementPoints = placementPointsMap[position] || 0;
    return killPoints + placementPoints;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>FREE FIRE TOURNAMENT</Text>

      <TouchableOpacity style={styles.addMatchButton} onPress={addMatch}>
        <Text style={styles.addMatchText}>+ ADD MATCH</Text>
      </TouchableOpacity>

      {matches.map((match, matchIndex) => {
  // ✅ Teams already selected in THIS match
  const selectedTeams = match.rows
    .map(r => r.team)
    .filter(Boolean);

  const isReadOnly = match.isSaved && !match.isEditing;

  return (
    <View key={match.id} style={styles.matchCard}>
      <Text style={styles.matchTitle}>MATCH {match.id}</Text>

      {/* HEADER */}
      <View style={styles.headerRow}>
        <Text style={styles.hPos}>#</Text>
        <Text style={styles.hTeam}>                                                                                            TEAMS</Text>
        <Text style={styles.hKills}>                                       K</Text>
        <Text style={styles.hTotal}>                                                 PTS</Text>
      </View>

      {/* ROWS */}
      {match.rows.map((row, rowIndex) => {
        const position = rowIndex + 1;

        return (
          <View key={rowIndex} style={styles.row}>
            {/* POSITION */}
            <Text style={styles.posText}>{position}</Text>

            {/* TEAM SELECT (ONLY ONCE PER MATCH) */}
            <View style={styles.pickerWrapper}>
              <Text style={styles.selectedText}>
                {row.team || "Select team"}
              </Text>

              {!isReadOnly && (
                <Picker
                  selectedValue={row.team}
                  onValueChange={(value) =>
                    updateRow(matchIndex, rowIndex, "team", value)
                  }
                  style={styles.hiddenPicker}
                >
                  <Picker.Item label="Select team" value="" />

                  {teams
                    .filter(
                      team =>
                        !selectedTeams.includes(team) ||
                        team === row.team
                    )
                    .map(team => (
                      <Picker.Item
                        key={team}
                        label={team}
                        value={team}
                      />
                    ))}
                </Picker>
              )}
            </View>

            {/* KILLS */}
            <TextInput
              style={styles.killsInput}
              keyboardType="numeric"
              placeholder="Kills"
              placeholderTextColor="#64748b"
              value={row.kills}
              onChangeText={(text) =>
                updateRow(matchIndex, rowIndex, "kills", text)
              }
              editable={!isReadOnly}
            />

            {/* TOTAL POINTS */}
            <View style={styles.totalBox}>
              <Text style={styles.totalText}>
                {calculateTotal(row.kills, position)}
              </Text>
            </View>
          </View>
        );
      })}

      {/* ✅ SAVE OR EDIT BUTTON */}
      {!match.isSaved || match.isEditing ? (
        <TouchableOpacity
          style={styles.saveMatchButton}
          onPress={() => saveSingleMatch(matchIndex)}
        >
          <Text style={styles.saveMatchText}>
            SAVE MATCH {match.id}
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.editMatchButton}
          onPress={() => enableEditMode(matchIndex)}
        >
          <Text style={styles.editMatchText}>
            EDIT MATCH {match.id}
          </Text>
        </TouchableOpacity>
      )}

      
    </View>
  );
})}


{/* ✅ FINAL RESULTS BUTTON (GLOBAL) */}
<TouchableOpacity
  style={styles.finalResultsButton}
  onPress={() =>
    navigation.navigate("FinalStandingsScreenna", {
  groupKey: route.params.groupKey,
  groupName: groupData.name,
})
  }
>
    
  <Text style={styles.finalResultsText}>
    FINAL RESULTS
  </Text>
</TouchableOpacity>








    </ScrollView>
  );
}







const styles = StyleSheet.create({
  container: {
    backgroundColor: "#020617",
    padding: 16,
    paddingBottom: 60,
  },
  saveMatchButton: {
  backgroundColor: "#22c55e",
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  marginTop: 12,
},

saveMatchText: {
  color: "#020617",
  fontWeight: "900",
  fontSize: 15,
},

editMatchButton: {
  backgroundColor: "#3b82f6", // blue color for edit
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  marginTop: 12,
},

editMatchText: {
  color: "#ffffff",
  fontWeight: "900",
  fontSize: 15,
},


  pickerBox: {
  width: "44%",
  backgroundColor: "#020617",
  borderRadius: 10,
  marginRight: 6,
  justifyContent: "center",
},

picker: {
  color: "#fff",
},

finalCard: {
  backgroundColor: "#0b1220",
  borderRadius: 18,
  padding: 14,
  marginTop: 20,
  borderWidth: 2,
  borderColor: "#facc15",
},

finalTitle: {
  textAlign: "center",
  fontWeight: "900",
  fontSize: 18,
  color: "#facc15",
  marginBottom: 12,
},

teamName: {
  width: "44%",
  color: "#fff",
  fontWeight: "700",
},

killsText: {
  width: "16%",
  color: "#fff",
  textAlign: "center",
},

pointsText: {
  width: "20%",
  color: "#facc15",
  textAlign: "center",
  fontWeight: "900",
},


finalResultsButton: {
  backgroundColor: "#facc15", // gold
  paddingVertical: 16,
  borderRadius: 16,
  alignItems: "center",
  marginTop: 30,
},

finalResultsText: {
  color: "#020617",
  fontWeight: "900",
  fontSize: 16,
},




  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#ff6a00",
    textAlign: "center",
    marginBottom: 20,
  },

  addMatchButton: {
    backgroundColor: "#ff6a00",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },

  addMatchText: {
    color: "#fff",
    fontWeight: "900",
  },

  matchCard: {
    backgroundColor: "#0b1220",
    borderRadius: 18,
    padding: 14,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#ff6a00",
  },

  matchTitle: {
    color: "#ff6a00",
    fontWeight: "900",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 12,
  },

  headerRow: {
    flexDirection: "row",
    marginBottom: 8,
  },

  hPos: { width: "8%", color: "#94a3b8", fontWeight: "800" },
  hTeam: { width: "44%", color: "#94a3b8", fontWeight: "800" },
  hKills: { width: "16%", color: "#94a3b8", fontWeight: "800" },
  hTotal: { width: "20%", color: "#94a3b8", fontWeight: "800" },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  posText: {
    width: "8%",
    color: "#ff6a00",
    fontWeight: "900",
  },

  saveTournamentButton: {
  backgroundColor: "#22c55e",
  paddingVertical: 16,
  borderRadius: 14,
  alignItems: "center",
  marginBottom: 20,
},

saveTournamentText: {
  color: "#020617",
  fontWeight: "900",
  fontSize: 16,
},


  teamInput: {
    width: "44%",
    backgroundColor: "#020617",
    color: "#fff",
    padding: 10,
    borderRadius: 10,
    marginRight: 6,
    fontWeight: "700",
  },

  killsInput: {
    width: "16%",
    backgroundColor: "#020617",
    color: "#fff",
    padding: 10,
    borderRadius: 10,
    marginRight: 6,
    textAlign: "center",
    fontWeight: "700",
  },

  totalBox: {
    width: "20%",
    backgroundColor: "#ff6a00",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  totalText: {
    color: "#fff",
    fontWeight: "900",
  },

  pickerWrapper: {
  width: "44%",
  backgroundColor: "#020617", // DARK BACKGROUND
  borderRadius: 12,
  marginRight: 6,
  borderWidth: 2,
  borderColor: "#ff6a00",
  justifyContent: "center",
},

picker: {
  color: "#ffffff",          // TEXT COLOR
  height: 48,
  width: "100%",
},

selectedText: {
  color: "#ffffff",
  fontWeight: "700",
  fontSize: 16,
  height: 48,                 // must match picker height
  lineHeight: 48,             // 🔥 THIS CENTERS TEXT VERTICALLY
  paddingHorizontal: 12,
},


hiddenPicker: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  opacity: 0, // hide native picker UI
},
saveMatchButton: {
  backgroundColor: "#22c55e",
  paddingVertical: 14,
  borderRadius: 14,
  alignItems: "center",
  marginTop: 16,
},

saveMatchText: {
  color: "#020617",
  fontWeight: "900",
  fontSize: 15,
},


});