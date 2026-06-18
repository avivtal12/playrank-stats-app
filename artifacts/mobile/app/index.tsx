import { useAuth } from "@/context/AuthContext";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width: W, height: H } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG = "#0D1117";

// Deterministic particles scattered around the screen
const PARTICLES: { x: number; y: number; size: number; color: string }[] = [
  { x: 0.08, y: 0.18, size: 3, color: GOLD },
  { x: 0.88, y: 0.22, size: 2, color: BLUE },
  { x: 0.12, y: 0.42, size: 2, color: GOLD },
  { x: 0.82, y: 0.38, size: 3, color: GOLD },
  { x: 0.22, y: 0.72, size: 2, color: BLUE },
  { x: 0.75, y: 0.68, size: 3, color: BLUE },
  { x: 0.5, y: 0.12, size: 2, color: GOLD },
  { x: 0.38, y: 0.85, size: 2, color: GOLD },
  { x: 0.65, y: 0.88, size: 3, color: BLUE },
  { x: 0.05, y: 0.6, size: 2, color: BLUE },
  { x: 0.93, y: 0.55, size: 2, color: GOLD },
  { x: 0.18, y: 0.28, size: 4, color: GOLD },
  { x: 0.78, y: 0.14, size: 3, color: BLUE },
  { x: 0.45, y: 0.94, size: 2, color: GOLD },
  { x: 0.95, y: 0.78, size: 3, color: BLUE },
  { x: 0.3, y: 0.08, size: 2, color: BLUE },
  { x: 0.6, y: 0.05, size: 3, color: GOLD },
  { x: 0.02, y: 0.35, size: 2, color: GOLD },
];

function FieldLines() {
  const cw = W * 0.28;
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* Outer field rectangle */}
      <View
        style={[
          styles.fieldRect,
          {
            left: W * 0.06,
            top: H * 0.08,
            width: W * 0.88,
            height: H * 0.84,
            borderColor: `${BLUE}22`,
          },
        ]}
      />
      {/* Center horizontal line */}
      <View
        style={[
          styles.fieldHLine,
          { top: H * 0.5, left: W * 0.06, width: W * 0.88, borderColor: `${BLUE}18` },
        ]}
      />
      {/* Center circle */}
      <View
        style={[
          styles.fieldCircle,
          {
            width: cw,
            height: cw,
            left: W * 0.5 - cw / 2,
            top: H * 0.5 - cw / 2,
            borderColor: `${BLUE}1A`,
          },
        ]}
      />
      {/* Penalty box — top */}
      <View
        style={[
          styles.fieldRect,
          {
            left: W * 0.27,
            top: H * 0.08,
            width: W * 0.46,
            height: H * 0.14,
            borderColor: `${BLUE}16`,
          },
        ]}
      />
      {/* Penalty box — bottom */}
      <View
        style={[
          styles.fieldRect,
          {
            left: W * 0.27,
            top: H * 0.78,
            width: W * 0.46,
            height: H * 0.14,
            borderColor: `${BLUE}16`,
          },
        ]}
      />
      {/* Gold diagonal accent lines */}
      <View
        style={[
          styles.diagLine,
          {
            width: W * 0.32,
            left: W * 0.06,
            top: H * 0.08,
            borderColor: `${GOLD}0E`,
            transform: [{ rotate: "35deg" }, { translateX: -W * 0.04 }],
          },
        ]}
      />
      <View
        style={[
          styles.diagLine,
          {
            width: W * 0.28,
            right: W * 0.06,
            top: H * 0.55,
            borderColor: `${GOLD}0C`,
            transform: [{ rotate: "-25deg" }],
          },
        ]}
      />
      {/* Corner dots */}
      {[
        { left: W * 0.06 - 3, top: H * 0.08 - 3 },
        { left: W * 0.94 - 3, top: H * 0.08 - 3 },
        { left: W * 0.06 - 3, top: H * 0.92 - 3 },
        { left: W * 0.94 - 3, top: H * 0.92 - 3 },
      ].map((pos, i) => (
        <View
          key={i}
          style={[styles.cornerDot, { left: pos.left, top: pos.top }]}
        />
      ))}
    </View>
  );
}

function Particles() {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {PARTICLES.map((p, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: W * p.x,
            top: H * p.y,
            width: p.size,
            height: p.size,
            borderRadius: p.size,
            backgroundColor: p.color + "90",
          }}
        />
      ))}
    </View>
  );
}

export default function SplashEntry() {
  const { user, isLoading } = useAuth();
  const userRef = useRef(user);
  const loadingRef = useRef(isLoading);

  useEffect(() => {
    userRef.current = user;
    loadingRef.current = isLoading;
  }, [user, isLoading]);

  // Shared animation values
  const screenOpacity = useSharedValue(1);
  const fieldOpacity = useSharedValue(0);
  const particleOpacity = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.15);
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.4);
  const brandOpacity = useSharedValue(0);
  const brandY = useSharedValue(24);
  const taglineOpacity = useSharedValue(0);

  const navigate = () => {
    if (loadingRef.current) {
      setTimeout(navigate, 150);
      return;
    }
    if (userRef.current) {
      router.replace("/(tabs)/");
    } else {
      router.replace("/(auth)/welcome");
    }
  };

  useEffect(() => {
    // Phase 1 – Sports field lines (0–900ms)
    fieldOpacity.value = withTiming(1, { duration: 900 });

    // Particles (300–1100ms)
    particleOpacity.value = withDelay(300, withTiming(1, { duration: 800 }));

    // Phase 2 – Logo scales in (900–2100ms)
    logoOpacity.value = withDelay(900, withTiming(1, { duration: 700 }));
    logoScale.value = withDelay(
      900,
      withSpring(1, { damping: 7, stiffness: 70, mass: 1 })
    );

    // Glow pulse
    glowOpacity.value = withDelay(
      900,
      withSequence(
        withTiming(0.75, { duration: 600 }),
        withTiming(0.35, { duration: 500 }),
        withTiming(0.55, { duration: 400 })
      )
    );
    glowScale.value = withDelay(900, withTiming(1.9, { duration: 1100 }));

    // Phase 3 – PLAYRANK wordmark (2100–2700ms)
    brandOpacity.value = withDelay(2100, withTiming(1, { duration: 500 }));
    brandY.value = withDelay(2100, withTiming(0, { duration: 500 }));

    // Phase 4 – Tagline (2700–3200ms)
    taglineOpacity.value = withDelay(2700, withTiming(1, { duration: 450 }));

    // Phase 5 – Fade out + navigate (4000–4600ms)
    screenOpacity.value = withDelay(
      4000,
      withTiming(0, { duration: 600 }, (finished) => {
        if (finished) runOnJS(navigate)();
      })
    );
  }, []);

  // Animated styles
  const screenStyle = useAnimatedStyle(() => ({ opacity: screenOpacity.value }));
  const fieldStyle = useAnimatedStyle(() => ({ opacity: fieldOpacity.value }));
  const particleStyle = useAnimatedStyle(() => ({ opacity: particleOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const brandStyle = useAnimatedStyle(() => ({
    opacity: brandOpacity.value,
    transform: [{ translateY: brandY.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));

  return (
    <Animated.View style={[styles.root, screenStyle]}>
      {/* Sports field decoration */}
      <Animated.View style={[StyleSheet.absoluteFillObject, fieldStyle]}>
        <FieldLines />
      </Animated.View>

      {/* Particles */}
      <Animated.View style={[StyleSheet.absoluteFillObject, particleStyle]}>
        <Particles />
      </Animated.View>

      {/* Logo section — vertically centered */}
      <View style={styles.logoSection}>
        {/* Blue glow circle behind logo */}
        <Animated.View style={[styles.glow, glowStyle]} />

        {/* The actual crown+R logo */}
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={require("@/assets/images/playrank-logo-final.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      {/* Text section */}
      <View style={styles.textSection}>
        <Animated.Text
          style={[styles.brandText, brandStyle]}
          allowFontScaling={false}
        >
          {"PLAY"}
          <Text style={{ color: GOLD }}>{"RANK"}</Text>
        </Animated.Text>

        <Animated.View style={[styles.sloganRow, taglineStyle]}>
          <View style={[styles.sloganLine, { backgroundColor: GOLD }]} />
          <Text style={styles.sloganText} allowFontScaling={false}>
            EVERY MATCH COUNTS
          </Text>
          <View style={[styles.sloganLine, { backgroundColor: GOLD }]} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldRect: {
    position: "absolute",
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  fieldHLine: {
    position: "absolute",
    height: 1,
    borderTopWidth: 1,
    backgroundColor: "transparent",
  },
  fieldCircle: {
    position: "absolute",
    borderWidth: 1,
    borderRadius: 999,
    backgroundColor: "transparent",
  },
  diagLine: {
    position: "absolute",
    height: 1,
    borderTopWidth: 1,
    backgroundColor: "transparent",
  },
  cornerDot: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: `${GOLD}50`,
  },
  logoSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  glow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: `${BLUE}22`,
    // Shadow glow (iOS + web)
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 60,
    shadowOpacity: 1,
  },
  logoWrap: {
    alignItems: "center",
    justifyContent: "center",
    // Blue drop-shadow glow on the logo
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 40,
    shadowOpacity: 0.7,
  },
  logo: {
    width: 260,
    height: 260,
  },
  textSection: {
    paddingBottom: Platform.OS === "web" ? 100 : 80,
    alignItems: "center",
    gap: 10,
  },
  brandText: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 44,
    color: "#F8FAFC",
    letterSpacing: 6,
  },
  sloganRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sloganLine: {
    height: 1,
    width: 22,
  },
  sloganText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 12,
    color: GOLD,
    letterSpacing: 3,
  },
});
