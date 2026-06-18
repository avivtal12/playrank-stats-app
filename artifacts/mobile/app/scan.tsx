import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: W } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";

const SCANNER_SIZE = Math.min(W * 0.72, 280);

const STEPS = [
  "Detecting game",
  "Reading scoreboard",
  "Extracting statistics",
  "Calculating PSR rating",
];

const STEP_DURATIONS = [900, 1000, 1000, 1100];

function StepRow({
  label,
  state,
  colors,
}: {
  label: string;
  state: "waiting" | "active" | "done";
  colors: ReturnType<typeof useColors>;
}) {
  const dotOpacity = useSharedValue(0);

  useEffect(() => {
    if (state === "active") {
      dotOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 300 }),
          withTiming(0.2, { duration: 300 })
        ),
        -1,
        true
      );
    } else {
      dotOpacity.value = withTiming(state === "done" ? 0 : 0, { duration: 100 });
    }
  }, [state]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  return (
    <View style={styles.stepRow}>
      <View
        style={[
          styles.stepIcon,
          {
            backgroundColor:
              state === "done"
                ? "#4ADE8020"
                : state === "active"
                ? `${BLUE}20`
                : `${colors.border}60`,
            borderColor:
              state === "done"
                ? "#4ADE80"
                : state === "active"
                ? BLUE
                : colors.border,
          },
        ]}
      >
        {state === "done" ? (
          <Feather name="check" size={13} color="#4ADE80" />
        ) : state === "active" ? (
          <Animated.View style={[styles.activeDot, { backgroundColor: BLUE }, dotStyle]} />
        ) : (
          <View style={[styles.activeDot, { backgroundColor: colors.border }]} />
        )}
      </View>
      <Text
        style={[
          styles.stepLabel,
          {
            color:
              state === "done"
                ? "#4ADE80"
                : state === "active"
                ? colors.foreground
                : colors.mutedForeground,
            fontFamily: state === "done" ? "Exo2_600SemiBold" : "Exo2_400Regular",
          },
        ]}
      >
        {label}
        {state === "active" ? "..." : ""}
      </Text>
      {state === "done" && (
        <Feather name="check-circle" size={14} color="#4ADE80" />
      )}
    </View>
  );
}

export default function ScanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ matchData: string }>();
  const [currentStep, setCurrentStep] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didNavigate = useRef(false);

  // Scanner ring animations
  const outerAngle = useSharedValue(0);
  const innerAngle = useSharedValue(0);
  const pulse1 = useSharedValue(1);
  const pulse2 = useSharedValue(1);
  const glowOp = useSharedValue(0.3);
  const progressFrac = useSharedValue(0);

  useEffect(() => {
    // Outer ring rotates clockwise
    outerAngle.value = withRepeat(
      withTiming(360, { duration: 3200 }),
      -1
    );
    // Inner ring rotates counter-clockwise
    innerAngle.value = withRepeat(
      withTiming(-360, { duration: 2000 }),
      -1
    );
    // Pulse rings
    pulse1.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 800 }),
        withTiming(1.0, { duration: 800 })
      ),
      -1,
      true
    );
    pulse2.value = withRepeat(
      withSequence(
        withDelay(400, withTiming(1.08, { duration: 800 })),
        withTiming(1.0, { duration: 800 })
      ),
      -1,
      true
    );
    // Glow pulse
    glowOp.value = withRepeat(
      withSequence(
        withTiming(0.75, { duration: 900 }),
        withTiming(0.2, { duration: 900 })
      ),
      -1,
      true
    );

    // Step progression
    const advance = (step: number) => {
      if (didNavigate.current) return;
      if (step >= STEPS.length) {
        progressFrac.value = withTiming(1, { duration: 200 });
        timerRef.current = setTimeout(() => {
          if (didNavigate.current) return;
          didNavigate.current = true;
          router.replace({
            pathname: "/verify",
            params: { matchData: params.matchData ?? "" },
          });
        }, 500);
        return;
      }
      setCurrentStep(step);
      const frac = (step + 1) / STEPS.length;
      progressFrac.value = withTiming(frac, {
        duration: STEP_DURATIONS[step] * 0.85,
      });
      timerRef.current = setTimeout(() => advance(step + 1), STEP_DURATIONS[step]);
    };

    timerRef.current = setTimeout(() => advance(0), 350);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${outerAngle.value}deg` }],
  }));
  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${innerAngle.value}deg` }],
  }));
  const pulse1Style = useAnimatedStyle(() => ({
    transform: [{ scale: pulse1.value }],
    opacity: 0.3,
  }));
  const pulse2Style = useAnimatedStyle(() => ({
    transform: [{ scale: pulse2.value }],
    opacity: 0.18,
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOp.value }));
  const progressStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progressFrac.value * 100)}%` as any,
  }));

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + webTop + 20,
          paddingBottom: insets.bottom + 20,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>
          AI SCAN
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          Reading match data...
        </Text>
      </View>

      {/* Scanner rings */}
      <View style={[styles.scannerWrap, { width: SCANNER_SIZE, height: SCANNER_SIZE }]}>
        {/* Outermost pulse ring */}
        <Animated.View
          style={[
            styles.absRing,
            {
              width: SCANNER_SIZE * 1.1,
              height: SCANNER_SIZE * 1.1,
              borderRadius: SCANNER_SIZE,
              borderColor: `${BLUE}28`,
              borderWidth: 1,
            },
            pulse2Style,
          ]}
        />
        {/* Outer rotating ring — top half opaque, bottom half faded (radar sweep feel) */}
        <Animated.View
          style={[
            styles.absRing,
            {
              width: SCANNER_SIZE,
              height: SCANNER_SIZE,
              borderRadius: SCANNER_SIZE,
              borderWidth: 2,
              borderColor: BLUE,
              borderTopColor: `${BLUE}25`,
              borderRightColor: `${BLUE}25`,
            },
            outerStyle,
          ]}
        />
        {/* Middle pulsing ring */}
        <Animated.View
          style={[
            styles.absRing,
            {
              width: SCANNER_SIZE * 0.76,
              height: SCANNER_SIZE * 0.76,
              borderRadius: SCANNER_SIZE,
              borderColor: `${BLUE}45`,
              borderWidth: 1,
            },
            pulse1Style,
          ]}
        />
        {/* Inner counter-rotating ring */}
        <Animated.View
          style={[
            styles.absRing,
            {
              width: SCANNER_SIZE * 0.58,
              height: SCANNER_SIZE * 0.58,
              borderRadius: SCANNER_SIZE,
              borderColor: GOLD,
              borderWidth: 1.5,
              borderTopColor: `${GOLD}18`,
              borderLeftColor: `${GOLD}18`,
            },
            innerStyle,
          ]}
        />
        {/* Center glow */}
        <Animated.View
          style={[
            styles.absRing,
            {
              width: SCANNER_SIZE * 0.36,
              height: SCANNER_SIZE * 0.36,
              borderRadius: SCANNER_SIZE,
              backgroundColor: `${BLUE}35`,
              borderWidth: 0,
            },
            glowStyle,
          ]}
        />
        {/* Logo */}
        <Image
          source={require("@/assets/images/playrank-logo-final.png")}
          style={{ width: SCANNER_SIZE * 0.32, height: SCANNER_SIZE * 0.32 }}
          resizeMode="contain"
        />
      </View>

      {/* Steps card */}
      <View
        style={[
          styles.stepsCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.stepsHeader, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>
          SCANNING MATCH DATA
        </Text>

        {STEPS.map((step, i) => (
          <StepRow
            key={i}
            label={step}
            state={i < currentStep ? "done" : i === currentStep ? "active" : "waiting"}
            colors={colors}
          />
        ))}

        {/* Progress bar */}
        <View style={[styles.progressTrack, { backgroundColor: colors.secondary }]}>
          <Animated.View style={[styles.progressFill, { backgroundColor: BLUE }, progressStyle]} />
        </View>
        <Text style={[styles.pleaseWait, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          Please wait...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 28,
  },
  header: { alignItems: "center", gap: 4 },
  title: { fontSize: 22, letterSpacing: 2 },
  subtitle: { fontSize: 14 },
  scannerWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  absRing: {
    position: "absolute",
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  stepsCard: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  stepsHeader: {
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stepLabel: {
    flex: 1,
    fontSize: 14,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 4,
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  pleaseWait: {
    fontSize: 12,
    textAlign: "center",
  },
});
