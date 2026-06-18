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
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const { width: W, height: H } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG = "#0D1117";
const CYAN = "#38BDF8";

// ─── Field geometry ──────────────────────────────────────────────────────────
const FL = 18, FR = W - 18;
const FT = Platform.OS === "web" ? 95 : 60;
const FB = H * 0.73;
const FW = FR - FL, FH = FB - FT;
const FCX = W / 2, FCY = (FT + FB) / 2;

const circLen = (r: number) => 2 * Math.PI * r;
const arcLen = (r: number, deg: number) => (deg / 360) * 2 * Math.PI * r;

// ─── Soccer paths ─────────────────────────────────────────────────────────────
const SOC_OUTER = `M${FL} ${FT} L${FR} ${FT} L${FR} ${FB} L${FL} ${FB} Z`;
const SOC_OUTER_LEN = 2 * (FW + FH);
const SOC_HALF = `M${FL} ${FCY} L${FR} ${FCY}`;
const SOC_HALF_LEN = FW;
const SOC_CC_R = FW * 0.13;

const PA_W = FW * 0.56, PA_H = FH * 0.175;
const PA_L = FCX - PA_W / 2, PA_R = FCX + PA_W / 2;
const SOC_PEN_T = `M${PA_L} ${FT} L${PA_L} ${FT+PA_H} L${PA_R} ${FT+PA_H} L${PA_R} ${FT}`;
const SOC_PEN_T_LEN = 2 * PA_H + PA_W;
const SOC_PEN_B = `M${PA_L} ${FB} L${PA_L} ${FB-PA_H} L${PA_R} ${FB-PA_H} L${PA_R} ${FB}`;

const GA_W = FW * 0.27, GA_H = FH * 0.068;
const GA_L = FCX - GA_W / 2, GA_R = FCX + GA_W / 2;
const SOC_GOAL_T = `M${GA_L} ${FT} L${GA_L} ${FT+GA_H} L${GA_R} ${FT+GA_H} L${GA_R} ${FT}`;
const SOC_GOAL_T_LEN = 2 * GA_H + GA_W;
const SOC_GOAL_B = `M${GA_L} ${FB} L${GA_L} ${FB-GA_H} L${GA_R} ${FB-GA_H} L${GA_R} ${FB}`;

const ARC_R = SOC_CC_R;
const SOC_D_T = `M${FCX-ARC_R*.85} ${FT+PA_H} A${ARC_R} ${ARC_R} 0 0 1 ${FCX+ARC_R*.85} ${FT+PA_H}`;
const SOC_D_B = `M${FCX-ARC_R*.85} ${FB-PA_H} A${ARC_R} ${ARC_R} 0 0 0 ${FCX+ARC_R*.85} ${FB-PA_H}`;
const SOC_D_LEN = arcLen(ARC_R, 125);

const CR = 9;
const SOC_CTL = `M${FL} ${FT+CR} A${CR} ${CR} 0 0 1 ${FL+CR} ${FT}`;
const SOC_CTR = `M${FR-CR} ${FT} A${CR} ${CR} 0 0 1 ${FR} ${FT+CR}`;
const SOC_CBL = `M${FL+CR} ${FB} A${CR} ${CR} 0 0 1 ${FL} ${FB-CR}`;
const SOC_CBR = `M${FR} ${FB-CR} A${CR} ${CR} 0 0 1 ${FR-CR} ${FB}`;
const SOC_CORNER_LEN = arcLen(CR, 90);

// ─── Basketball paths ─────────────────────────────────────────────────────────
const BM = 16;
const BL = FL + BM, BR = FR - BM, BT = FT + BM, BB = FB - BM;
const BW = BR - BL, BH = BB - BT;
const BSK_OUTER = `M${BL} ${BT} L${BR} ${BT} L${BR} ${BB} L${BL} ${BB} Z`;
const BSK_OUTER_LEN = 2 * (BW + BH);
const BSK_HALF = `M${BL} ${FCY} L${BR} ${FCY}`;
const BSK_CC_R = FW * 0.098;

const KEY_W = BW * 0.40, KEY_H = BH * 0.205;
const KEY_L = FCX - KEY_W / 2, KEY_R = FCX + KEY_W / 2;
const BSK_KEY_T = `M${KEY_L} ${BT} L${KEY_L} ${BT+KEY_H} L${KEY_R} ${BT+KEY_H} L${KEY_R} ${BT}`;
const BSK_KEY_T_LEN = 2 * KEY_H + KEY_W;
const BSK_KEY_B = `M${KEY_L} ${BB} L${KEY_L} ${BB-KEY_H} L${KEY_R} ${BB-KEY_H} L${KEY_R} ${BB}`;

const FT_R = KEY_W * 0.52;
const FT_TOP_Y = BT + KEY_H, FT_BOT_Y = BB - KEY_H;

const TPD = BH * 0.29;
const TP_T = `M${BL} ${BT+TPD*.52} A${BW*.52} ${TPD} 0 0 1 ${BR} ${BT+TPD*.52}`;
const TP_T_LEN = arcLen(BW * 0.52, 160);
const TP_B = `M${BL} ${BB-TPD*.52} A${BW*.52} ${TPD} 0 0 0 ${BR} ${BB-TPD*.52}`;

const RST_R = KEY_W * 0.28;
const RST_TY = BT + KEY_H * 0.24, RST_BY = BB - KEY_H * 0.24;
const BSK_RST_T = `M${FCX-RST_R*.92} ${RST_TY} A${RST_R} ${RST_R} 0 0 1 ${FCX+RST_R*.92} ${RST_TY}`;
const BSK_RST_B = `M${FCX-RST_R*.92} ${RST_BY} A${RST_R} ${RST_R} 0 0 0 ${FCX+RST_R*.92} ${RST_BY}`;
const BSK_RST_LEN = arcLen(RST_R, 155);

// ─── Animated line helpers ────────────────────────────────────────────────────
type LP = { d: string; len: number; delay: number; dur: number; color: string; glow?: string; sw?: number };
function FieldLine({ d, len, delay, dur, color, glow, sw = 1.4 }: LP) {
  const offset = useSharedValue(len + 4);
  useEffect(() => { offset.value = withDelay(delay, withTiming(0, { duration: dur, easing: Easing.out(Easing.cubic) })); }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <>
      {glow && (
        <AnimatedPath d={d} stroke={glow} strokeWidth={sw + 5} strokeLinecap="round" fill="none"
          strokeDasharray={`${len} ${len}`} animatedProps={props} opacity={0.3} />
      )}
      <AnimatedPath d={d} stroke={color} strokeWidth={sw} strokeLinecap="round" fill="none"
        strokeDasharray={`${len} ${len}`} animatedProps={props} />
    </>
  );
}

type CP = { cx: number; cy: number; r: number; delay: number; dur: number; color: string; glow?: string; sw?: number };
function FieldCircle({ cx, cy, r, delay, dur, color, glow, sw = 1.4 }: CP) {
  const len = circLen(r);
  const offset = useSharedValue(len + 4);
  useEffect(() => { offset.value = withDelay(delay, withTiming(0, { duration: dur, easing: Easing.out(Easing.cubic) })); }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <>
      {glow && (
        <AnimatedCircle cx={cx} cy={cy} r={r} stroke={glow} strokeWidth={sw + 5} fill="none"
          strokeDasharray={`${len} ${len}`} animatedProps={props} opacity={0.3} />
      )}
      <AnimatedCircle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={sw} fill="none"
        strokeDasharray={`${len} ${len}`} animatedProps={props} />
    </>
  );
}

// ─── Pulse ring component ────────────────────────────────────────────────────
function PulseRing({ delay, color }: { delay: number; color: string }) {
  const scale = useSharedValue(0.3);
  const opacity = useSharedValue(0);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(0.8, { duration: 200 }, () => {
      opacity.value = withTiming(0, { duration: 900 });
      scale.value = withTiming(3.5, { duration: 1100, easing: Easing.out(Easing.quad) });
    }));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  return (
    <Animated.View style={[styles.ring, { borderColor: color, borderWidth: 2, borderRadius: 70, width: 140, height: 140 }, style]} />
  );
}

// ─── Main splash component ────────────────────────────────────────────────────
export default function SplashEntry() {
  const { user, isLoading } = useAuth();
  const userRef = useRef(user);
  const loadingRef = useRef(isLoading);
  useEffect(() => { userRef.current = user; loadingRef.current = isLoading; }, [user, isLoading]);

  const navigate = () => {
    if (loadingRef.current) { setTimeout(navigate, 150); return; }
    if (userRef.current) router.replace("/(tabs)/");
    else router.replace("/(auth)/welcome");
  };

  // ── Shared values ──
  const fieldsOpacity  = useSharedValue(1);
  // Energy burst (frame 2)
  const burstScale     = useSharedValue(0);
  const burstOpacity   = useSharedValue(0);
  // Logo reveal (frame 3)
  const logoScale      = useSharedValue(0.05);
  const logoOpacity    = useSharedValue(0);
  const logoGlowSize   = useSharedValue(0);
  const logoGlowOpacity = useSharedValue(0);
  // Crown drop
  const crownY         = useSharedValue(-60);
  const crownOpacity   = useSharedValue(0);
  // Text
  const brandOpacity   = useSharedValue(0);
  const brandY         = useSharedValue(24);
  const taglineOpacity = useSharedValue(0);
  // Screen
  const screenOpacity  = useSharedValue(1);

  useEffect(() => {
    // ── Phase 1 → 2 transition: fields fade at t=1500ms ──
    fieldsOpacity.value = withDelay(1500, withTiming(0.12, { duration: 600 }));

    // ── Phase 2: Energy burst at t=1600ms ──
    burstOpacity.value  = withDelay(1600, withSequence(
      withTiming(1,   { duration: 200 }),
      withTiming(0.7, { duration: 300 }),
      withTiming(0,   { duration: 500 }),
    ));
    burstScale.value = withDelay(1600, withTiming(5, { duration: 1000, easing: Easing.out(Easing.quad) }));

    // Glow halo behind logo
    logoGlowOpacity.value = withDelay(1700, withSequence(
      withTiming(1, { duration: 300 }),
      withDelay(800, withTiming(0.3, { duration: 600 })),
    ));
    logoGlowSize.value = withDelay(1700, withTiming(260, { duration: 800, easing: Easing.out(Easing.quad) }));

    // ── Phase 3: Logo blazes in at t=2000ms ──
    logoOpacity.value = withDelay(2000, withTiming(1, { duration: 400 }));
    logoScale.value   = withDelay(2000, withSpring(1, { damping: 6, stiffness: 80, mass: 0.8 }));

    // ── PLAYRANK text at t=3200ms ──
    brandOpacity.value = withDelay(3200, withTiming(1, { duration: 500 }));
    brandY.value       = withDelay(3200, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));
    taglineOpacity.value = withDelay(3700, withTiming(1, { duration: 400 }));

    // ── Fade to welcome at t=4600ms ──
    screenOpacity.value = withDelay(4600, withTiming(0, { duration: 600 }, (done) => {
      if (done) runOnJS(navigate)();
    }));
  }, []);

  // ── Animated styles ──
  const screenStyle  = useAnimatedStyle(() => ({ opacity: screenOpacity.value }));
  const fieldsStyle  = useAnimatedStyle(() => ({ opacity: fieldsOpacity.value }));
  const burstStyle   = useAnimatedStyle(() => ({
    opacity: burstOpacity.value,
    transform: [{ scale: burstScale.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: logoGlowOpacity.value,
    width: logoGlowSize.value,
    height: logoGlowSize.value,
    borderRadius: logoGlowSize.value / 2,
  }));
  const logoStyle    = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const brandStyle   = useAnimatedStyle(() => ({
    opacity: brandOpacity.value,
    transform: [{ translateY: brandY.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));

  const SVG_H = FB + 20;

  return (
    <Animated.View style={[styles.root, screenStyle]}>

      {/* ── Field layer ── */}
      <Animated.View style={[StyleSheet.absoluteFillObject, fieldsStyle]} pointerEvents="none">
        <Svg width={W} height={SVG_H} style={{ position: "absolute", top: 0, left: 0 }}>

          {/* SOCCER FIELD — BLUE neon */}
          <FieldLine d={SOC_OUTER}   len={SOC_OUTER_LEN}  delay={0}   dur={1300} color={`${BLUE}DD`} glow={BLUE}  sw={1.6} />
          <FieldLine d={SOC_HALF}    len={SOC_HALF_LEN}   delay={180} dur={640}  color={`${BLUE}BB`} glow={BLUE} />
          <FieldCircle cx={FCX} cy={FCY} r={SOC_CC_R}     delay={320} dur={760}  color={`${BLUE}DD`} glow={BLUE}  sw={1.5} />
          <FieldLine d={SOC_PEN_T}   len={SOC_PEN_T_LEN}  delay={480} dur={560}  color={`${BLUE}99`} glow={BLUE} />
          <FieldLine d={SOC_PEN_B}   len={SOC_PEN_T_LEN}  delay={520} dur={560}  color={`${BLUE}99`} glow={BLUE} />
          <FieldLine d={SOC_GOAL_T}  len={SOC_GOAL_T_LEN} delay={630} dur={360}  color={`${BLUE}80`} />
          <FieldLine d={SOC_GOAL_B}  len={SOC_GOAL_T_LEN} delay={660} dur={360}  color={`${BLUE}80`} />
          <FieldLine d={SOC_D_T}     len={SOC_D_LEN}      delay={730} dur={460}  color={`${BLUE}88`} />
          <FieldLine d={SOC_D_B}     len={SOC_D_LEN}      delay={760} dur={460}  color={`${BLUE}88`} />
          <FieldLine d={SOC_CTL}     len={SOC_CORNER_LEN} delay={850} dur={240}  color={`${BLUE}80`} />
          <FieldLine d={SOC_CTR}     len={SOC_CORNER_LEN} delay={870} dur={240}  color={`${BLUE}80`} />
          <FieldLine d={SOC_CBL}     len={SOC_CORNER_LEN} delay={890} dur={240}  color={`${BLUE}80`} />
          <FieldLine d={SOC_CBR}     len={SOC_CORNER_LEN} delay={910} dur={240}  color={`${BLUE}80`} />
          <Circle cx={FCX} cy={FT + FH*0.1} r={2.5} fill={`${BLUE}88`} />
          <Circle cx={FCX} cy={FB - FH*0.1} r={2.5} fill={`${BLUE}88`} />
          <Circle cx={FCX} cy={FCY} r={3} fill={`${BLUE}CC`} />

          {/* BASKETBALL COURT — GOLD neon */}
          <FieldLine d={BSK_OUTER}  len={BSK_OUTER_LEN}  delay={660}  dur={1050} color={`${GOLD}CC`} glow={GOLD} sw={1.5} />
          <FieldLine d={BSK_HALF}   len={BW}             delay={850}  dur={500}  color={`${GOLD}AA`} glow={GOLD} />
          <FieldCircle cx={FCX} cy={FCY} r={BSK_CC_R}   delay={980}  dur={660}  color={`${GOLD}CC`} glow={GOLD} sw={1.4} />
          <FieldLine d={BSK_KEY_T}  len={BSK_KEY_T_LEN}  delay={1030} dur={540}  color={`${GOLD}99`} />
          <FieldLine d={BSK_KEY_B}  len={BSK_KEY_T_LEN}  delay={1070} dur={540}  color={`${GOLD}99`} />
          <FieldCircle cx={FCX} cy={FT_TOP_Y} r={FT_R}  delay={1130} dur={600}  color={`${GOLD}88`} />
          <FieldCircle cx={FCX} cy={FT_BOT_Y} r={FT_R}  delay={1170} dur={600}  color={`${GOLD}88`} />
          <FieldLine d={TP_T}       len={TP_T_LEN}       delay={1220} dur={700}  color={`${GOLD}CC`} glow={GOLD} sw={1.5} />
          <FieldLine d={TP_B}       len={TP_T_LEN}       delay={1260} dur={700}  color={`${GOLD}CC`} glow={GOLD} sw={1.5} />
          <FieldLine d={BSK_RST_T}  len={BSK_RST_LEN}    delay={1380} dur={360}  color={`${GOLD}77`} />
          <FieldLine d={BSK_RST_B}  len={BSK_RST_LEN}    delay={1410} dur={360}  color={`${GOLD}77`} />
          <Path d={`M${FCX-14} ${BT} L${FCX+14} ${BT}`} stroke={`${GOLD}88`} strokeWidth={2.5} />
          <Path d={`M${FCX-14} ${BB} L${FCX+14} ${BB}`} stroke={`${GOLD}88`} strokeWidth={2.5} />
        </Svg>
      </Animated.View>

      {/* ── Energy burst (frame 2) ── */}
      <View style={styles.center} pointerEvents="none">
        <Animated.View style={[styles.burst, burstStyle]} />
      </View>

      {/* ── Pulse rings ── */}
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1620} color={BLUE} />
      </View>
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1780} color={GOLD} />
      </View>
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1940} color={CYAN} />
      </View>

      {/* ── Logo glow + logo ── */}
      <View style={styles.center} pointerEvents="none">
        <Animated.View style={[styles.logoGlow, glowStyle]} />
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={require("@/assets/images/playrank-logo-final.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      {/* ── Text section ── */}
      <View style={styles.textSection}>
        <Animated.View style={[styles.brandRow, brandStyle]}>
          <Text style={[styles.brandWord, { color: "#F8FAFC" }]}>PLAY</Text>
          <Text style={[styles.brandWord, { color: GOLD }]}>RANK</Text>
        </Animated.View>
        <Animated.View style={[styles.sloganRow, taglineStyle]}>
          <View style={[styles.dash, { backgroundColor: GOLD }]} />
          <Text style={styles.sloganText}>EVERY MATCH COUNTS</Text>
          <View style={[styles.dash, { backgroundColor: GOLD }]} />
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
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
  },
  burst: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: BLUE,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 40,
    shadowOpacity: 1,
  },
  logoGlow: {
    position: "absolute",
    backgroundColor: `${BLUE}18`,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 80,
    shadowOpacity: 1,
  },
  logoWrap: {
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 40,
    shadowOpacity: 0.8,
  },
  logo: {
    width: 240,
    height: 240,
  },
  textSection: {
    position: "absolute",
    bottom: Platform.OS === "web" ? 90 : 55,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  brandWord: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 46,
    letterSpacing: 5,
  },
  sloganRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dash: {
    height: 1,
    width: 22,
  },
  sloganText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 11,
    color: GOLD,
    letterSpacing: 3,
  },
});
