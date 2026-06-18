import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import {
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGame } from "@/context/GameContext";

const { width: W } = Dimensions.get("window");
const GOLD = "#FFD166";
const BLUE = "#2563EB";
const GREEN = "#4ADE80";

// Deterministic confetti pieces
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 57 + 40) % W,
  color: i % 3 === 0 ? GOLD : i % 3 === 1 ? BLUE : GREEN,
  size: 5 + (i % 4),
  delay: i * 80,
  duration: 900 + (i % 5) * 100,
}));

function ConfettiPiece({ x, color, size, delay, duration }: typeof CONFETTI[0]) {
  const translateY = useSharedValue(-20);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 200 }));
    translateY.value = withDelay(
      delay,
      withTiming(120, { duration })
    );
    return () => {
      cancelAnimation(opacity);
      cancelAnimation(translateY);
    };
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: x,
          top: 0,
          width: size,
          height: size,
          borderRadius: 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export default function ResultScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    psrChange: string;
    won: string;
    game: string;
    opponent: string;
    myScore: string;
    oppScore: string;
  }>();
  const { leaderboard } = useGame();

  const psrChange = parseInt(params.psrChange ?? "0");
  const won = params.won === "true";
  const isPositive = psrChange >= 0;
  const resultColor = isPositive ? GREEN : "#F87171";

  // Find rank (approximate)
  const newRank = leaderboard.length > 0 ? leaderboard.length - 2 : null;

  // Animation values
  const psrScale = useSharedValue(0.2);
  const psrOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.5);
  const glowOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const rankOpacity = useSharedValue(0);
  const buttonsOpacity = useSharedValue(0);
  const ringPulse = useSharedValue(1);

  useEffect(() => {
    Haptics.notificationAsync(
      won
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning
    ).catch(() => {});

    psrOpacity.value = withDelay(200, withTiming(1, { duration: 400 }));
    psrScale.value = withDelay(200, withSpring(1, { damping: 6, stiffness: 80 }));

    glowOpacity.value = withDelay(200, withTiming(0.6, { duration: 500 }));
    glowScale.value = withDelay(200, withTiming(1.8, { duration: 800 }));

    // Pulsing ring
    ringPulse.value = withDelay(
      600,
      withRepeat(
        withSequence(
          withTiming(1.06, { duration: 700 }),
          withTiming(1, { duration: 700 })
        ),
        -1,
        true
      )
    );

    subtitleOpacity.value = withDelay(700, withTiming(1, { duration: 400 }));
    rankOpacity.value = withDelay(1000, withTiming(1, { duration: 400 }));
    buttonsOpacity.value = withDelay(1300, withTiming(1, { duration: 400 }));

    return () => {
      cancelAnimation(ringPulse);
    };
  }, []);

  const psrStyle = useAnimatedStyle(() => ({
    opacity: psrOpacity.value,
    transform: [{ scale: psrScale.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringPulse.value }],
  }));
  const subtitleStyle = useAnimatedStyle(() => ({ opacity: subtitleOpacity.value }));
  const rankStyle = useAnimatedStyle(() => ({ opacity: rankOpacity.value }));
  const buttonsStyle = useAnimatedStyle(() => ({ opacity: buttonsOpacity.value }));

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + webTop,
          paddingBottom: insets.bottom + 20,
        },
      ]}
    >
      {/* Confetti */}
      {won && (
        <View style={styles.confettiLayer} pointerEvents="none">
          {CONFETTI.map((c, i) => (
            <ConfettiPiece key={i} {...c} />
          ))}
        </View>
      )}

      {/* Main content */}
      <View style={styles.content}>
        {/* PSR badge */}
        <View style={styles.psrCenter}>
          {/* Glow circle */}
          <Animated.View
            style={[
              styles.glowCircle,
              { backgroundColor: `${resultColor}18` },
              glowStyle,
            ]}
          />

          {/* Pulsing ring */}
          <Animated.View
            style={[
              styles.psrRing,
              { borderColor: `${resultColor}50` },
              ringStyle,
            ]}
          />

          {/* PSR value */}
          <Animated.View style={[styles.psrBadge, psrStyle]}>
            <Text
              style={[
                styles.psrSign,
                { color: resultColor, fontFamily: "Exo2_800ExtraBold" },
              ]}
            >
              {isPositive ? "+" : ""}{psrChange}
            </Text>
            <Text style={[styles.psrUnit, { color: resultColor, fontFamily: "Exo2_700Bold" }]}>
              PSR
            </Text>
          </Animated.View>
        </View>

        {/* Match submitted */}
        <Animated.View style={[styles.submittedTag, { backgroundColor: `${GREEN}15`, borderColor: `${GREEN}40` }, subtitleStyle]}>
          <Feather name="check-circle" size={14} color={GREEN} />
          <Text style={[styles.submittedText, { color: GREEN, fontFamily: "Exo2_600SemiBold" }]}>
            Match Submitted!
          </Text>
        </Animated.View>

        <Animated.Text
          style={[styles.headline, { color: colors.foreground, fontFamily: "Exo2_700Bold" }, subtitleStyle]}
        >
          {won ? "Great job! You earned" : "Tough match. You lost"}
        </Animated.Text>

        <Animated.Text
          style={[styles.detail, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }, subtitleStyle]}
        >
          {params.game} · vs {params.opponent} · {params.myScore}–{params.oppScore}
        </Animated.Text>

        {/* Rank update */}
        <Animated.View
          style={[
            styles.rankCard,
            { backgroundColor: colors.card, borderColor: colors.border },
            rankStyle,
          ]}
        >
          <View style={styles.rankRow}>
            <View style={styles.rankItem}>
              <Text style={[styles.rankLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
                PSR CHANGE
              </Text>
              <Text style={[styles.rankValue, { color: resultColor, fontFamily: "Exo2_700Bold" }]}>
                {isPositive ? "+" : ""}{psrChange}
              </Text>
            </View>
            <View style={[styles.rankDivider, { backgroundColor: colors.border }]} />
            <View style={styles.rankItem}>
              <Text style={[styles.rankLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
                STATUS
              </Text>
              <Text style={[styles.rankValue, { color: "#94A3B8", fontFamily: "Exo2_700Bold" }]}>
                PENDING
              </Text>
            </View>
            <View style={[styles.rankDivider, { backgroundColor: colors.border }]} />
            <View style={styles.rankItem}>
              <Text style={[styles.rankLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
                RESULT
              </Text>
              <Text
                style={[
                  styles.rankValue,
                  {
                    color: won ? GREEN : "#F87171",
                    fontFamily: "Exo2_700Bold",
                  },
                ]}
              >
                {won ? "WIN" : "LOSS"}
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Buttons */}
      <Animated.View style={[styles.buttons, buttonsStyle]}>
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: BLUE }]}
          onPress={() => router.replace("/(tabs)/leaderboard")}
          activeOpacity={0.85}
        >
          <Feather name="award" size={18} color="#fff" />
          <Text style={[styles.primaryBtnText, { fontFamily: "Exo2_700Bold" }]}>
            VIEW LEADERBOARD
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryBtn, { borderColor: colors.border }]}
          onPress={() => router.replace("/(tabs)/")}
          activeOpacity={0.85}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>
            Back to Home
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  confettiLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 160,
    overflow: "hidden",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 14,
  },
  psrCenter: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  glowCircle: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  psrRing: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1.5,
  },
  psrBadge: {
    alignItems: "center",
    gap: 2,
  },
  psrSign: {
    fontSize: 72,
    lineHeight: 80,
  },
  psrUnit: {
    fontSize: 22,
    letterSpacing: 3,
  },
  submittedTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  submittedText: { fontSize: 13 },
  headline: { fontSize: 18, textAlign: "center" },
  detail: { fontSize: 13, textAlign: "center" },
  rankCard: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  rankRow: { flexDirection: "row" },
  rankItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    gap: 4,
  },
  rankDivider: { width: 1 },
  rankLabel: { fontSize: 10, letterSpacing: 1 },
  rankValue: { fontSize: 18 },
  buttons: {
    paddingHorizontal: 24,
    gap: 10,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 54,
    borderRadius: 14,
  },
  primaryBtnText: { color: "#fff", fontSize: 15, letterSpacing: 1 },
  secondaryBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { fontSize: 14 },
});
