import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

import { SpeedGauge } from "@/components/SpeedGauge";
import { SpeedResultCard } from "@/components/SpeedResultCard";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useSpeedTest } from "@/hooks/useSpeedTest";

export default function HomeScreen() {
  const { phase, currentSpeed, result, error, startTest, stopTest } =
    useSpeedTest();

  const handleStartPress = () => {
    if (phase === "idle" || phase === "finished" || phase === "error") {
      startTest();
    } else {
      stopTest();
    }
  };

  const getPhaseText = () => {
    switch (phase) {
      case "latency":
        return "Measuring Latency...";
      case "download":
        return "Testing Download Speed...";
      case "upload":
        return "Testing Upload Speed...";
      case "finished":
        return "Test Complete";
      case "error":
        return "Test Failed";
      default:
        return "Ready to Test";
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Internet Speed
        </ThemedText>
        <ThemedText style={styles.subtitle}>{getPhaseText()}</ThemedText>
      </ThemedView>

      <View style={styles.gaugeWrapper}>
        <SpeedGauge speed={currentSpeed} maxSpeed={100} />
      </View>

      {result && (
        <SpeedResultCard
          latency={result.latency}
          jitter={result.jitter}
          download={result.downloadSpeed}
          upload={result.uploadSpeed}
          networkType={result.networkType}
        />
      )}

      {error && (
        <ThemedView style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        </ThemedView>
      )}

      <TouchableOpacity
        onPress={handleStartPress}
        activeOpacity={0.8}
        style={styles.buttonContainer}
      >
        <LinearGradient
          colors={["#4facfe", "#00f2fe"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.button}
        >
          <ThemedText style={styles.buttonText}>
            {phase === "idle" || phase === "finished" || phase === "error"
              ? "GO"
              : "STOP"}
          </ThemedText>
        </LinearGradient>
      </TouchableOpacity>

      <ThemedView style={styles.infoSection}>
        <ThemedText type="subtitle">About Speed Test</ThemedText>
        <ThemedText style={styles.infoText}>
          This test measures your network latency, download speed, and upload
          speed by communicating with multiple servers. It works on both WiFi
          and Cellular data.
        </ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingTop: 60,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "transparent",
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#4facfe",
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 4,
  },
  gaugeWrapper: {
    marginVertical: 40,
  },
  buttonContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginVertical: 30,
    elevation: 8,
    shadowColor: "#4facfe",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  button: {
    flex: 1,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 28,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 2,
  },
  errorContainer: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255, 0, 0, 0.1)",
    marginBottom: 20,
  },
  errorText: {
    color: "#ff4444",
    textAlign: "center",
  },
  infoSection: {
    marginTop: 40,
    width: "100%",
    padding: 20,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
  },
  infoText: {
    marginTop: 10,
    lineHeight: 20,
    opacity: 0.7,
  },
});
