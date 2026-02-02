import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  ScrollView,
  TouchableOpacity
} from "react-native";
import { Image } from "react-native";

import { ref, get } from "firebase/database";
import { db } from "../firebase";
import { useRoute, useNavigation } from "@react-navigation/native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";



export default function BGMIFinalStandingsScreen() {
  const navigation = useNavigation();
const route = useRoute();


const { groupKey, groupName } = route.params || {};f
if (!groupKey) {
  return (
    <View style={{ flex: 1, backgroundColor: "#020617", justifyContent: "center" }}>
      <Text style={{ color: "white", textAlign: "center" }}>
        Group data missing
      </Text>
    </View>
  );
}

const generatePDF = async () => {
  const html = `
    <html>
      <body style="font-family: Arial; background:#020617; color:white; padding:20px">
        <h1 style="text-align:center; color:#ff6a00">TECHNOPHILIA 4.0</h1>
        <h2 style="text-align:center;">FINAL STANDINGS</h2>
        <h3 style="text-align:center; color:#94a3b8">${groupName}</h3>

        <table width="100%" border="1" cellpadding="8" cellspacing="0"
          style="border-collapse:collapse; margin-top:20px;">
          <tr style="background:#0f172a; color:#ff6a00">
            <th>#</th>
            <th>Team</th>
            <th>Kills</th>
            <th>PP</th>
            <th>Total</th>
          </tr>

          ${standings
            .map(
              (team, index) => `
              <tr>
                <td align="center">${index + 1}</td>
                <td>${team.team}</td>
                <td align="center">${team.kills}</td>
                <td align="center">${team.placementPoints}</td>
                <td align="center"><b>${team.total}</b></td>
              </tr>`
            )
            .join("")}
        </table>
      </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });

  await Sharing.shareAsync(uri);
};



  const [standings, setStandings] = useState([]);

  useEffect(() => {
  console.log("FinalStandingsScreen mounted");
}, []);


  useEffect(() => {
    const fetchResults = async () => {
      const snapshot = await get(ref(db, `BGMI/${groupKey}/matches`));
      if (!snapshot.exists()) return;

      const matches = snapshot.val();
      const teamMap = {};

      Object.values(matches).forEach(match => {
        match.results.forEach(r => {
          if (!teamMap[r.team]) {
            teamMap[r.team] = {
              kills: 0,
              placementPoints: 0,
              total: 0,
            };
          }

          teamMap[r.team].kills += r.kills;
          teamMap[r.team].placementPoints += r.placementPoints;
          teamMap[r.team].total += r.total;
        });
      });

      const ranked = Object.entries(teamMap)
        .map(([team, data]) => ({ team, ...data }))
        .sort((a, b) => b.total - a.total);

      setStandings(ranked);
    };

    fetchResults();
  }, []);

  return (
    <View style={styles.screen}>
      <Image
        source={require("../../assets/final logo without bg.png")}
        style={styles.backgroundImage}
        resizeMode="contain"
      />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.event}>TECHNOPHILIA 4.0</Text>
        <Text style={styles.title}>BGMI FINAL STANDINGS</Text>
        <Text style={styles.group}>{groupName}</Text>

        {/* TABLE HEADER */}
        <View style={styles.header}>
          <Text style={styles.hRank}>#</Text>
          <Text style={styles.hTeam}>TEAM</Text>
          <Text style={styles.h}>K</Text>
          <Text style={styles.h}>PP</Text>
          <Text style={styles.h}>PTS</Text>
        </View>

        {standings.map((item, index) => (
          <View key={item.team} style={styles.row}>
            <Text style={styles.rank}>{index + 1}</Text>
            <Text style={styles.team}>{item.team}</Text>
            <Text style={styles.cell}>{item.kills}</Text>
            <Text style={styles.cell}>{item.placementPoints}</Text>
            <Text style={styles.total}>{item.total}</Text>
          </View>
        ))}

        <TouchableOpacity
  style={{
    backgroundColor: "#22c55e",
    padding: 16,
    borderRadius: 14,
    marginTop: 20,
    alignItems: "center",
  }}
  onPress={generatePDF}
>
  <Text style={{ color: "#020617", fontWeight: "900", fontSize: 16 }}>
    DOWNLOAD / SHARE PDF
  </Text>
</TouchableOpacity>

      </ScrollView>
    </View>


  );
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#020617",
  },

  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.1,
  },

  container: {
    padding: 20,
    paddingBottom: 60,
  },

  event: {
    textAlign: "center",
    fontSize: 26,
    fontWeight: "900",
    color: "#ff6a00",
  },

  title: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "900",
    color: "#fff",
    marginTop: 6,
  },

  group: {
    textAlign: "center",
    fontSize: 16,
    color: "#94a3b8",
    marginBottom: 20,
  },

  header: {
    flexDirection: "row",
    marginBottom: 10,
  },

  hRank: { width: "8%", color: "#94a3b8" },
  hTeam: { width: "36%", color: "#94a3b8" },
  h: { width: "18%", color: "#94a3b8", textAlign: "center" },

  row: {
    flexDirection: "row",
    backgroundColor: "rgba(15,23,42,0.9)",
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
  },

  rank: {
    width: "8%",
    color: "#ff6a00",
    fontWeight: "900",
  },

  team: {
    width: "36%",
    color: "#fff",
    fontWeight: "700",
  },

  cell: {
    width: "18%",
    color: "#fff",
    textAlign: "center",
  },

  total: {
    width: "18%",
    color: "#ff6a00",
    textAlign: "center",
    fontWeight: "900",
  },
});