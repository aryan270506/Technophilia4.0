
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import Dashboard from "../Dashboard/Dashboard";


const { width, height } = Dimensions.get("window");

export default function LoginScreen() {
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0.25)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const navigation = useNavigation();

const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");


const handleLogin = () => {
  // dummy credentials
  if (username === "admin" && password === "1234") {
    setError("");
    navigation.replace("Dashboard"); 
    // 👆 replace prevents going back to login
  } else {
    setError("Invalid credentials");
  }
};


  useEffect(() => {
    // Start animations on mount
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Zoom in/out animation for background logo
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoScale, {
            toValue: 1.15,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(logoOpacity, {
            toValue: 0.4,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(logoScale, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(logoOpacity, {
            toValue: 0.25,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // Pulse animation for login button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      {/* Background with Technophilia Logo - Stable with Zoom Animation */}
      <View style={styles.backgroundContainer}>
        {/* Glowing effect layers */}
        <Animated.View
          style={[
            styles.backgroundGlow,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        />
        <Animated.Image
          source={require("../../assets/final logo without bg.png")}
          style={[
            styles.backgroundLogo,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
          resizeMode="contain"
        />
        {/* Gradient Overlay */}
        <View style={styles.gradientOverlay} />
      </View>

      {/* Main Content */}
      <Animated.View
        style={[
          styles.contentContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* University Header */}
        <View style={styles.universityHeader}>
          <Image
            source={require("../../assets/Logo.png")}
            style={styles.universityLogo}
            resizeMode="contain"
          />
          <Text style={styles.universityName}>  Sanjay Ghodawat University</Text>
        </View>

        {/* ACSES Logo Badge */}
        <View style={styles.acsesContainer}>
          <View style={styles.acsesGlow} />
          <Image
            source={require("../../assets/ACSES LOGO-Photoroom (1).png")}
            style={styles.acsesLogo}
            resizeMode="contain"
          />
          <Text style={styles.acsesText}>ACSES Community</Text>
        </View>

        {/* Event Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.eventTitle}>TECHNOPHILIA</Text>
          <Text style={styles.eventVersion}>4.0</Text>
          <View style={styles.titleUnderline} />
        </View>

        {/* Login Box */}
        <View style={styles.loginBox}>
          <Text style={styles.loginHeader}>Welcome Back</Text>
          <Text style={styles.loginSubtext}>Sign in to continue</Text>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>👤</Text>
             <TextInput
  placeholder="Username / Email"
  style={styles.input}
  placeholderTextColor="#94a3b8"
  value={username}
  onChangeText={setUsername}
/>

            </View>

            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
  placeholder="Password"
  style={styles.input}
  secureTextEntry
  placeholderTextColor="#94a3b8"
  value={password}
  onChangeText={setPassword}
/>

            </View>
          </View>

         

          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              <Text style={styles.loginText}>Login</Text>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </Animated.View>

         
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Powered by ACSES • Technophilia4.0 2026
        </Text>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },

  backgroundContainer: {
    position: "absolute",
    width: width,
    height: height,
    justifyContent: "center",
    alignItems: "center",
  },

  backgroundGlow: {
    position: "absolute",
    width: width * 1.4,
    height: height * 1.4,
    backgroundColor: "#3b82f6",
    opacity: 0.25,
    borderRadius: width * 0.7,
  },

  backgroundLogo: {
    width: width * 1.2,
    height: height * 1.2,
    position: "absolute",
  },

  gradientOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(15, 23, 42, 0.70)", // More transparent to show logo better
  },

  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 30,
  },

  universityHeader: {
    alignItems: "center",
    marginBottom: 20,
  },

  universityLogo: {
    width: 150,
    height: 150,
    marginBottom: 8,
  },

  universityName: {
    fontSize: 40,
    fontWeight: "600",
    color: "#e2e8f0",
    letterSpacing: 0.5,
  },

  acsesContainer: {
    alignItems: "center",
    marginBottom: 30,
    position: "relative",
  },

  acsesGlow: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#3b82f6",
    opacity: 0.3,
    top: -10,
  },

  acsesLogo: {
    width: 100,
    height: 100,
    marginBottom: 8,
  },

  acsesText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  titleContainer: {
    alignItems: "center",
    marginBottom: 40,
  },

  eventTitle: {
    fontSize: 42,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 2,
    textShadowColor: "#3b82f6",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },

  eventVersion: {
    fontSize: 24,
    fontWeight: "700",
    color: "#3b82f6",
    marginTop: -5,
    letterSpacing: 4,
  },

  titleUnderline: {
    width: 80,
    height: 3,
    backgroundColor: "#3b82f6",
    marginTop: 10,
    borderRadius: 2,
  },

  loginBox: {
  width: "100%",          // mobile friendly
  maxWidth: 720,          // 👈 CARD WIDTH (adjust 480–560 if you want)
  maxLength:  720,
  alignSelf: "center",    // 👈 centers the card
  backgroundColor: "rgba(30, 41, 59, 0.9)",
  paddingVertical: 36,   // ⬆️ increases height
paddingHorizontal: 28,
  borderRadius: 24,
  borderWidth: 1,
  borderColor: "rgba(59, 130, 246, 0.3)",
  shadowColor: "#3b82f6",
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.4,
  shadowRadius: 20,
  elevation: 10,
},


  loginHeader: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
  },

  loginSubtext: {
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 24,
  },

  inputContainer: {
    marginBottom: 16,
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(100, 116, 139, 0.3)",
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
  },

  inputIcon: {
    fontSize: 20,
    marginRight: 12,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: "#ffffff",
  },

  forgotPassword: {
    color: "#3b82f6",
    fontSize: 13,
    textAlign: "right",
    marginBottom: 20,
    fontWeight: "500",
  },

  loginButton: {
    backgroundColor: "#3b82f6",
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },

  loginText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginRight: 8,
  },

  arrow: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "bold",
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(100, 116, 139, 0.3)",
  },

  dividerText: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
    marginHorizontal: 16,
  },

  registerButton: {
    backgroundColor: "transparent",
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(59, 130, 246, 0.4)",
  },

  registerText: {
    color: "#3b82f6",
    fontSize: 16,
    fontWeight: "600",
  },

  footer: {
    textAlign: "center",
    color: "#475569",
    fontSize: 12,
    marginTop: 24,
    fontWeight: "500",
  },
});