import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "./Screens/Login/Login"; // ✅ capitalized import
import Dashboard from "./Screens/Dashboard/Dashboard";

// Free Fire Screens
import FreeFireGroupScreen from "./Screens/FreeFire/FreeFireGroupScreen";
import GroupsSummaryScreen from "./Screens/FreeFire/GroupsSummaryScreen";
import FreeFireTournamentScreen from "./Screens/FreeFire/FreeFireTournamentScreen";
import FinalStandingsScreen from "./Screens/FreeFire/FinalStandingsScreen";

// BGMI Screens (to be ignored as per recent edits)
import BGMIGroupScreen from "./Screens/BGMI/BgmiGroupScreen";
import BGMITournamentScreen from "./Screens/BGMI/BgmiTournamentScreen";
import BGMIFinalStandingsScreen from "./Screens/BGMI/BgmiFinalStandingScreen";





const Stack = createNativeStackNavigator(); // ✅ DEFINE STACK

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Dashboard" component={Dashboard} />


        
        <Stack.Screen name="FreeFireGroupScreen" component={FreeFireGroupScreen} />
        <Stack.Screen name="GroupsSummary" component={GroupsSummaryScreen} />
        <Stack.Screen name="FreeFireTournamentScreen" component={FreeFireTournamentScreen} />
        <Stack.Screen name="FinalStandingsScreenna" component={FinalStandingsScreen} />
        <Stack.Screen name="BGMIGroupScreen" component={BGMIGroupScreen} />
        <Stack.Screen name="BGMITournamentScreen" component={BGMITournamentScreen} />
        <Stack.Screen name="BGMIFinalStandingsScreen" component={BGMIFinalStandingsScreen} />


        
       
      </Stack.Navigator>
    </NavigationContainer>
  );
}
