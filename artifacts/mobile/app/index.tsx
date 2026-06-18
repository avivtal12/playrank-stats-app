import { useAuth } from "@/context/AuthContext";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Dimensions, Image, Platform, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from "react-native-svg";

const AnimatedPath   = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const { width: W, height: H } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG   = "#0D1117";

// ── Identical strip boundaries to welcome screen ─────────────────────────────
const LEFT_MAX  = W * 0.26;   // soccer strip  0  → 26 %
const RIGHT_MIN = W * 0.74;   // basketball strip 74 % → 100 %
const SW = W - 10 - RIGHT_MIN; // right strip width

// ── Path length helpers ───────────────────────────────────────────────────────
const dist = (x1: number, y1: number, x2: number, y2: number) =>
  Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
const arcLen = (r: number, deg: number) => (deg / 360) * 2 * Math.PI * r;

// ── LEFT STRIP — soccer (blue) ─────────────────────────────────────────────
const S = {
  outerV:    { d: `M10 ${H*.04} L10 ${H*.80}`,                 len: dist(10,H*.04,10,H*.80) },
  topH:      { d: `M10 ${H*.04} L${LEFT_MAX} ${H*.04}`,        len: LEFT_MAX-10 },
  botH:      { d: `M10 ${H*.80} L${LEFT_MAX} ${H*.80}`,        len: LEFT_MAX-10 },
  halfH:     { d: `M10 ${H*.47} L${LEFT_MAX*.88} ${H*.47}`,    len: LEFT_MAX*.88-10 },
  penTopH1:  { d: `M10 ${H*.14} L${LEFT_MAX*.82} ${H*.14}`,    len: LEFT_MAX*.82-10 },
  penTopV:   { d: `M${LEFT_MAX*.82} ${H*.04} L${LEFT_MAX*.82} ${H*.22}`, len: dist(0,H*.04,0,H*.22) },
  penTopH2:  { d: `M10 ${H*.22} L${LEFT_MAX*.82} ${H*.22}`,    len: LEFT_MAX*.82-10 },
  goalV:     { d: `M${LEFT_MAX*.35} ${H*.04} L${LEFT_MAX*.35} ${H*.29}`, len: dist(0,H*.04,0,H*.29) },
  goalH1:    { d: `M10 ${H*.18} L${LEFT_MAX*.35} ${H*.18}`,    len: LEFT_MAX*.35-10 },
  goalH2:    { d: `M10 ${H*.29} L${LEFT_MAX*.35} ${H*.29}`,    len: LEFT_MAX*.35-10 },
  ccArc:     { d: `M${LEFT_MAX*.55} ${H*.41} A${LEFT_MAX*.40} ${LEFT_MAX*.40} 0 0 1 ${LEFT_MAX*.55} ${H*.54}`, len: arcLen(LEFT_MAX*.40, 130) },
  penBotH1:  { d: `M10 ${H*.59} L${LEFT_MAX*.82} ${H*.59}`,    len: LEFT_MAX*.82-10 },
  penBotV:   { d: `M${LEFT_MAX*.82} ${H*.59} L${LEFT_MAX*.82} ${H*.73}`, len: dist(0,H*.59,0,H*.73) },
  penBotH2:  { d: `M10 ${H*.73} L${LEFT_MAX*.82} ${H*.73}`,    len: LEFT_MAX*.82-10 },
};

// ── RIGHT STRIP — basketball (gold) ───────────────────────────────────────────
const B = {
  outerV:    { d: `M${W-10} ${H*.04} L${W-10} ${H*.80}`,                 len: dist(0,H*.04,0,H*.80) },
  topH:      { d: `M${RIGHT_MIN} ${H*.04} L${W-10} ${H*.04}`,            len: SW },
  botH:      { d: `M${RIGHT_MIN} ${H*.80} L${W-10} ${H*.80}`,            len: SW },
  halfH:     { d: `M${RIGHT_MIN+SW*.12} ${H*.47} L${W-10} ${H*.47}`,     len: SW*.88 },
  arc3T:     { d: `M${RIGHT_MIN} ${H*.16} A${SW*.85} ${H*.15} 0 0 1 ${RIGHT_MIN} ${H*.42}`, len: arcLen(SW*.85, 150) },
  keyV:      { d: `M${RIGHT_MIN+SW*.22} ${H*.04} L${RIGHT_MIN+SW*.22} ${H*.23}`, len: dist(0,H*.04,0,H*.23) },
  keyH:      { d: `M${RIGHT_MIN+SW*.22} ${H*.23} L${W-10} ${H*.23}`,     len: SW*.78 },
  ftArc:     { d: `M${RIGHT_MIN+SW*.22} ${H*.19} A${SW*.38} ${SW*.38} 0 0 1 ${W-10} ${H*.19}`, len: arcLen(SW*.38, 150) },
  ccArc:     { d: `M${RIGHT_MIN+SW*.45} ${H*.41} A${SW*.40} ${SW*.40} 0 0 0 ${RIGHT_MIN+SW*.45} ${H*.54}`, len: arcLen(SW*.40, 130) },
  arc3B:     { d: `M${RIGHT_MIN} ${H*.54} A${SW*.85} ${H*.15} 0 0 0 ${RIGHT_MIN} ${H*.76}`, len: arcLen(SW*.85, 150) },
  keyBH:     { d: `M${RIGHT_MIN+SW*.22} ${H*.60} L${W-10} ${H*.60}`,     len: SW*.78 },
  keyBV:     { d: `M${RIGHT_MIN+SW*.22} ${H*.60} L${RIGHT_MIN+SW*.22} ${H*.80}`, len: dist(0,H*.60,0,H*.80) },
};

// ── Light streaks — same as welcome screen ────────────────────────────────────
const STREAKS = [
  { d: `M${W*.40} ${H*.17} Q${W*.22} ${H*.24} ${W*.05} ${H*.09}`, len: 200, color: "#FFDD44", sw: 1.6, op: 0.30 },
  { d: `M${W*.38} ${H*.19} Q${W*.15} ${H*.34} ${W*.04} ${H*.44}`, len: 160, color: GOLD,      sw: 1.0, op: 0.20 },
  { d: `M${W*.60} ${H*.17} Q${W*.78} ${H*.24} ${W*.95} ${H*.09}`, len: 200, color: "#FFDD44", sw: 1.6, op: 0.30 },
  { d: `M${W*.62} ${H*.19} Q${W*.85} ${H*.34} ${W*.96} ${H*.44}`, len: 160, color: GOLD,      sw: 1.0, op: 0.20 },
];

// ── Animated helpers ──────────────────────────────────────────────────────────
type LP = { d: string; len: number; delay: number; dur: number; color: string; glow?: string; sw?: number; opacity?: number };
function FieldLine({ d, len, delay, dur, color, glow, sw = 1.3, opacity = 1 }: LP) {
  const offset = useSharedValue(len + 4);
  useEffect(() => {
    offset.value = withDelay(delay, withTiming(0, { duration: dur, easing: Easing.out(Easing.cubic) }));
  }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <>
      {glow && (
        <AnimatedPath d={d} stroke={glow} strokeWidth={sw + 5} strokeLinecap="round"
          fill="none" strokeDasharray={`${len} ${len}`} animatedProps={props} opacity={0.25} />
      )}
      <AnimatedPath d={d} stroke={color} strokeWidth={sw} strokeLinecap="round"
        fill="none" strokeDasharray={`${len} ${len}`} animatedProps={props} opacity={opacity} />
    </>
  );
}

// ── Pulse ring ────────────────────────────────────────────────────────────────
function PulseRing({ delay, color }: { delay: number; color: string }) {
  const scale   = useSharedValue(0.3);
  const opacity = useSharedValue(0);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(0.8, { duration: 200 }, () => {
      opacity.value = withTiming(0, { duration: 900 });
    }));
    scale.value = withDelay(delay, withTiming(4.0, { duration: 1100, easing: Easing.out(Easing.quad) }));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  return <Animated.View style={[styles.ring, { borderColor: color }, style]} />;
}

// ── Main component ────────────────────────────────────────────────────────────
export default function SplashEntry() {
  const { user, isLoading } = useAuth();
  const userRef    = useRef(user);
  const loadingRef = useRef(isLoading);
  useEffect(() => { userRef.current = user; loadingRef.current = isLoading; }, [user, isLoading]);

  const navigate = () => {
    if (loadingRef.current) { setTimeout(navigate, 150); return; }
    if (userRef.current) router.replace("/(tabs)/");
    else router.replace("/(auth)/welcome");
  };

  // Shared values
  const fieldsOpacity  = useSharedValue(1);
  const burstOpacity   = useSharedValue(0);
  const burstScale     = useSharedValue(0);
  const logoOpacity    = useSharedValue(0);
  const logoScale      = useSharedValue(0.08);
  const brandOpacity   = useSharedValue(0);
  const brandY         = useSharedValue(22);
  const taglineOpacity = useSharedValue(0);
  const screenOpacity  = useSharedValue(1);

  useEffect(() => {
    // Fields dim to ghost at t=1500ms
    fieldsOpacity.value = withDelay(1500, withTiming(0.12, { duration: 600 }));

    // Energy burst at t=1600ms
    burstOpacity.value = withDelay(1600, withSequence(
      withTiming(1,   { duration: 180 }),
      withTiming(0.7, { duration: 300 }),
      withTiming(0,   { duration: 520 }),
    ));
    burstScale.value = withDelay(1600, withTiming(5.5, { duration: 1000, easing: Easing.out(Easing.quad) }));

    // Logo at t=2050ms
    logoOpacity.value = withDelay(2050, withTiming(1, { duration: 450 }));
    logoScale.value   = withDelay(2050, withSpring(1, { damping: 6, stiffness: 75, mass: 0.9 }));

    // PLAYRANK at t=3250ms
    brandOpacity.value = withDelay(3250, withTiming(1, { duration: 480 }));
    brandY.value       = withDelay(3250, withTiming(0, { duration: 480, easing: Easing.out(Easing.cubic) }));

    // Tagline at t=3800ms
    taglineOpacity.value = withDelay(3800, withTiming(1, { duration: 380 }));

    // Fade + navigate at t=4700ms
    screenOpacity.value = withDelay(4700, withTiming(0, { duration: 600 }, (done) => {
      if (done) runOnJS(navigate)();
    }));
  }, []);

  const screenStyle  = useAnimatedStyle(() => ({ opacity: screenOpacity.value }));
  const fieldsStyle  = useAnimatedStyle(() => ({ opacity: fieldsOpacity.value }));
  const burstStyle   = useAnimatedStyle(() => ({ opacity: burstOpacity.value, transform: [{ scale: burstScale.value }] }));
  const logoStyle    = useAnimatedStyle(() => ({ opacity: logoOpacity.value, transform: [{ scale: logoScale.value }] }));
  const brandStyle   = useAnimatedStyle(() => ({ opacity: brandOpacity.value, transform: [{ translateY: brandY.value }] }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));

  return (
    <Animated.View style={[styles.root, screenStyle]}>

      {/* ── FIELD LINES (same geometry + colors as welcome screen) ── */}
      <Animated.View style={[StyleSheet.absoluteFillObject, fieldsStyle]} pointerEvents="none">
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
          <Defs>
            <RadialGradient id="gGold" cx="50%" cy="23%" r="52%">
              <Stop offset="0%"   stopColor="#FFCC00" stopOpacity="0.38" />
              <Stop offset="30%"  stopColor="#FFB800" stopOpacity="0.16" />
              <Stop offset="65%"  stopColor={GOLD}    stopOpacity="0.05" />
              <Stop offset="100%" stopColor={GOLD}    stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="gBlue" cx="50%" cy="43%" r="46%">
              <Stop offset="0%"   stopColor="#4F8EF7" stopOpacity="0.22" />
              <Stop offset="50%"  stopColor={BLUE}    stopOpacity="0.06" />
              <Stop offset="100%" stopColor={BLUE}    stopOpacity="0" />
            </RadialGradient>
          </Defs>

          {/* Static glow halos (no animation — always visible through fade) */}
          <Ellipse cx={W/2} cy={H*.23} rx={W*.80} ry={H*.28} fill="url(#gGold)" />
          <Ellipse cx={W/2} cy={H*.43} rx={W*.75} ry={H*.26} fill="url(#gBlue)" />

          {/* Sports balls (static, inside field layer) */}
          {/* Soccer ball top-left */}
          <Circle cx={W*.09} cy={H*.083} r={22} fill="#182840" opacity={0.92} />
          <Circle cx={W*.09} cy={H*.083} r={22} stroke="#4B90F8" strokeWidth={1.2} fill="none" opacity={0.60} />
          <Circle cx={W*.09} cy={H*.083} r={7}  fill="#234285" opacity={0.80} />
          <Path d={`M${W*.09} ${H*.083-7} L${W*.09-6} ${H*.083+3.5} L${W*.09+6} ${H*.083+3.5} Z`} fill="#3B82F6" opacity={0.65} />

          {/* Basketball bottom-right */}
          <Circle cx={W*.90} cy={H*.755} r={27} fill="#7C2D12" opacity={0.85} />
          <Circle cx={W*.90} cy={H*.755} r={27} stroke="#F97316" strokeWidth={1.3} fill="none" opacity={0.55} />
          <Path d={`M${W*.90-27} ${H*.755} A27 27 0 0 1 ${W*.90+27} ${H*.755}`} stroke="#92400E" strokeWidth={1.2} fill="none" opacity={0.65} />
          <Path d={`M${W*.90-27} ${H*.755} A27 27 0 0 0 ${W*.90+27} ${H*.755}`} stroke="#92400E" strokeWidth={1.2} fill="none" opacity={0.65} />
          <Path d={`M${W*.90} ${H*.755-27} L${W*.90} ${H*.755+27}`} stroke="#92400E" strokeWidth={1.2} opacity={0.65} />

          {/* Small basketball top-right */}
          <Circle cx={W*.88} cy={H*.165} r={13} fill="#7C2D12" opacity={0.50} />
          <Circle cx={W*.88} cy={H*.165} r={13} stroke="#F97316" strokeWidth={1} fill="none" opacity={0.38} />
          <Path d={`M${W*.88-13} ${H*.165} A13 13 0 0 1 ${W*.88+13} ${H*.165}`} stroke="#92400E" strokeWidth={1} fill="none" opacity={0.42} />
          <Path d={`M${W*.88} ${H*.165-13} L${W*.88} ${H*.165+13}`} stroke="#92400E" strokeWidth={1} opacity={0.42} />

          {/* Small soccer ball bottom-left */}
          <Circle cx={W*.09} cy={H*.685} r={13} fill="#182840" opacity={0.50} />
          <Circle cx={W*.09} cy={H*.685} r={13} stroke="#4B90F8" strokeWidth={1} fill="none" opacity={0.38} />
          <Circle cx={W*.09} cy={H*.685} r={4}  fill="#234285" opacity={0.45} />
        </Svg>

        {/* Animated field lines — drawn progressively */}
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>

          {/* ═══ LEFT STRIP — soccer blue ═══ */}
          <FieldLine {...S.outerV}   delay={0}    dur={1200} color={`${BLUE}DD`} glow={BLUE}  sw={1.6} />
          <FieldLine {...S.topH}     delay={80}   dur={550}  color={`${BLUE}CC`} glow={BLUE} />
          <FieldLine {...S.botH}     delay={100}  dur={550}  color={`${BLUE}CC`} glow={BLUE} />
          <FieldLine {...S.halfH}    delay={200}  dur={420}  color={`${BLUE}AA`} />
          <FieldLine {...S.penTopH1} delay={320}  dur={340}  color={`${BLUE}99`} />
          <FieldLine {...S.penTopV}  delay={400}  dur={350}  color={`${BLUE}99`} />
          <FieldLine {...S.penTopH2} delay={460}  dur={320}  color={`${BLUE}88`} />
          <FieldLine {...S.goalV}    delay={520}  dur={310}  color={`${BLUE}80`} />
          <FieldLine {...S.goalH1}   delay={560}  dur={260}  color={`${BLUE}80`} />
          <FieldLine {...S.goalH2}   delay={590}  dur={260}  color={`${BLUE}80`} />
          <FieldLine {...S.ccArc}    delay={640}  dur={440}  color={`${BLUE}AA`} glow={BLUE} />
          <FieldLine {...S.penBotH1} delay={720}  dur={320}  color={`${BLUE}99`} />
          <FieldLine {...S.penBotV}  delay={780}  dur={310}  color={`${BLUE}99`} />
          <FieldLine {...S.penBotH2} delay={840}  dur={300}  color={`${BLUE}88`} />

          {/* ═══ RIGHT STRIP — basketball gold ═══ */}
          <FieldLine {...B.outerV}   delay={60}   dur={1150} color={`${GOLD}CC`} glow={GOLD}  sw={1.5} />
          <FieldLine {...B.topH}     delay={130}  dur={500}  color={`${GOLD}BB`} glow={GOLD} />
          <FieldLine {...B.botH}     delay={150}  dur={500}  color={`${GOLD}BB`} glow={GOLD} />
          <FieldLine {...B.halfH}    delay={240}  dur={400}  color={`${GOLD}99`} />
          <FieldLine {...B.arc3T}    delay={360}  dur={680}  color={`${GOLD}CC`} glow={GOLD} sw={1.4} />
          <FieldLine {...B.keyV}     delay={480}  dur={340}  color={`${GOLD}88`} />
          <FieldLine {...B.keyH}     delay={540}  dur={360}  color={`${GOLD}88`} />
          <FieldLine {...B.ftArc}    delay={600}  dur={390}  color={`${GOLD}80`} />
          <FieldLine {...B.ccArc}    delay={660}  dur={430}  color={`${GOLD}99`} glow={GOLD} />
          <FieldLine {...B.arc3B}    delay={780}  dur={680}  color={`${GOLD}CC`} glow={GOLD} sw={1.4} />
          <FieldLine {...B.keyBH}    delay={900}  dur={340}  color={`${GOLD}88`} />
          <FieldLine {...B.keyBV}    delay={960}  dur={360}  color={`${GOLD}88`} />

          {/* ═══ Light streaks ═══ */}
          {STREAKS.map((st, i) => (
            <FieldLine key={i} {...st} delay={1000 + i * 80} dur={420}
              color={st.color} opacity={st.op} />
          ))}
        </Svg>
      </Animated.View>

      {/* ── Energy burst ── */}
      <View style={styles.center} pointerEvents="none">
        <Animated.View style={[styles.burst, burstStyle]} />
      </View>

      {/* ── Pulse rings (same colors) ── */}
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1620} color={BLUE} />
      </View>
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1780} color={GOLD} />
      </View>

      {/* ── Logo ── */}
      <View style={styles.center} pointerEvents="none">
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={require("@/assets/images/playrank-logo-final.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      {/* ── Text ── */}
      <View style={styles.textSection}>
        <Animated.View style={[styles.brandRow, brandStyle]}>
          <Text style={[styles.brandWord, { color: "#EEF2FF" }]}>PLAY</Text>
          <Text style={[styles.brandWord, { color: GOLD }]}>RANK</Text>
        </Animated.View>
        <Animated.View style={[styles.tagRow, taglineStyle]}>
          <View style={styles.tagDash} />
          <Text style={styles.tagText}>EVERY MATCH COUNTS</Text>
          <View style={styles.tagDash} />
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
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 2,
  },
  burst: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: BLUE,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 40,
    shadowOpacity: 1,
  },
  logoWrap: {
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 38,
    shadowOpacity: 0.75,
  },
  logo: {
    width:  W * 0.75,
    height: W * 0.75,
    maxWidth:  320,
    maxHeight: 320,
  },
  textSection: {
    position: "absolute",
    bottom: Platform.OS === "web" ? 88 : 52,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 8,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  brandWord: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 44,
    letterSpacing: 5,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tagDash: {
    height: 1.5,
    width: 22,
    backgroundColor: GOLD,
  },
  tagText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 11,
    color: GOLD,
    letterSpacing: 3,
  },
});
