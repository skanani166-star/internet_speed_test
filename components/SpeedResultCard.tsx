import React from "react";
import { StyleSheet, View } from "react-native";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";
import { IconSymbol } from "./ui/icon-symbol";

interface ResultItemProps {
  label: string;
  value: string;
  unit: string;
  icon: string;
}

const ResultItem: React.FC<ResultItemProps> = ({
  label,
  value,
  unit,
  icon,
}) => (
  <View style={styles.item}>
    <View style={styles.iconContainer}>
      <IconSymbol name={icon as any} size={24} color="#4facfe" />
    </View>
    <View>
      <ThemedText style={styles.label}>{label}</ThemedText>
      <View style={styles.valueContainer}>
        <ThemedText style={styles.value}>{value}</ThemedText>
        <ThemedText style={styles.unit}>{unit}</ThemedText>
      </View>
    </View>
  </View>
);

interface SpeedResultCardProps {
  latency: number;
  jitter: number;
  download: number;
  upload: number;
  networkType: string;
}

export const SpeedResultCard: React.FC<SpeedResultCardProps> = ({
  latency,
  jitter,
  download,
  upload,
  networkType,
}) => {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.networkInfo}>
        <IconSymbol name="network" size={16} color="#4facfe" />
        <ThemedText style={styles.networkText}>
          Connected via {networkType}
        </ThemedText>
      </View>

      <View style={styles.row}>
        <ResultItem
          label="Latency"
          value={latency.toString()}
          unit="ms"
          icon="timer"
        />
        <ResultItem
          label="Jitter"
          value={jitter.toString()}
          unit="ms"
          icon="waveform"
        />
      </View>
      <View style={styles.divider} />
      <View style={styles.row}>
        <ResultItem
          label="Download"
          value={download.toFixed(1)}
          unit="Mbps"
          icon="arrow.down.circle"
        />
        <ResultItem
          label="Upload"
          value={upload.toFixed(1)}
          unit="Mbps"
          icon="arrow.up.circle"
        />
      </View>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 20,
    marginVertical: 10,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    width: "100%",
  },
  networkInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "rgba(79, 172, 254, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    gap: 6,
  },
  networkText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4facfe",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(79, 172, 254, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  label: {
    fontSize: 12,
    opacity: 0.6,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  valueContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  value: {
    fontSize: 20,
    fontWeight: "bold",
  },
  unit: {
    fontSize: 12,
    marginLeft: 4,
    opacity: 0.6,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginVertical: 15,
  },
});
