import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedProps,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import { ThemedText } from "./themed-text";

const { width } = Dimensions.get("window");
const GAUGE_SIZE = width * 0.7;
const STROKE_WIDTH = 20;
const RADIUS = (GAUGE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface SpeedGaugeProps {
  speed: number;
  maxSpeed?: number;
}

export const SpeedGauge: React.FC<SpeedGaugeProps> = ({
  speed,
  maxSpeed = 100,
}) => {
  const animatedSpeed = useSharedValue(0);

  useEffect(() => {
    animatedSpeed.value = withSpring(speed, {
      damping: 15,
      stiffness: 90,
    });
  }, [speed]);

  const animatedProps = useAnimatedProps(() => {
    const percentage = Math.min(animatedSpeed.value / maxSpeed, 1);
    // Gauge is essentially a semi-circle from 225 deg to -45 deg (270 degrees total)
    const strokeDashoffset = CIRCUMFERENCE * (1 - percentage * 0.75);

    return {
      strokeDashoffset,
    };
  });

  const rotateZ = useDerivedValue(() => {
    const percentage = Math.min(animatedSpeed.value / maxSpeed, 1);
    const angle = percentage * 270 - 135; // Start at -135deg, end at 135deg
    return `${angle}deg`;
  });

  return (
    <View style={styles.container}>
      <Svg
        width={GAUGE_SIZE}
        height={GAUGE_SIZE}
        viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE}`}
      >
        <Defs>
          <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#4facfe" />
            <Stop offset="100%" stopColor="#00f2fe" />
          </LinearGradient>
        </Defs>

        {/* Background Track */}
        <Circle
          cx={GAUGE_SIZE / 2}
          cy={GAUGE_SIZE / 2}
          r={RADIUS}
          stroke="#E0E0E0"
          strokeWidth={STROKE_WIDTH}
          fill="transparent"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * 0.25} // Show only 75%
          strokeLinecap="round"
          transform={`rotate(135, ${GAUGE_SIZE / 2}, ${GAUGE_SIZE / 2})`}
        />

        {/* Progress Track */}
        <AnimatedPath
          d={`M ${GAUGE_SIZE / 2 + RADIUS * Math.cos((135 * Math.PI) / 180)} ${
            GAUGE_SIZE / 2 + RADIUS * Math.sin((135 * Math.PI) / 180)
          } A ${RADIUS} ${RADIUS} 0 1 1 ${
            GAUGE_SIZE / 2 + RADIUS * Math.cos((45 * Math.PI) / 180)
          } ${GAUGE_SIZE / 2 + RADIUS * Math.sin((45 * Math.PI) / 180)}`}
          stroke="url(#grad)"
          strokeWidth={STROKE_WIDTH}
          fill="transparent"
          strokeDasharray={CIRCUMFERENCE}
          animatedProps={animatedProps}
          strokeLinecap="round"
        />
      </Svg>

      <View style={styles.textContainer}>
        <ThemedText style={styles.speedText}>{speed.toFixed(1)}</ThemedText>
        <ThemedText style={styles.unitText}>Mbps</ThemedText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginVertical: 20,
  },
  textContainer: {
    position: "absolute",
    alignItems: "center",
  },
  speedText: {
    fontSize: 48,
    fontWeight: "bold",
  },
  unitText: {
    fontSize: 18,
    opacity: 0.7,
  },
});
