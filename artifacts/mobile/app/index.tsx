import { useAuth } from "@/context/AuthContext";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect } from "react";
import {
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const { width: W, height: H } = Dimensions.get("window");
const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG   = "#0D1117";

// ── Same strip boundaries as welcome screen ──────────────────────────────────
const LEFT_MAX  = W * 0.26;
const RIGHT_MIN = W * 0.74;
const SW = W - 10 - RIGHT_MIN;

// ── Sound helpers ─────────────────────────────────────────────────────────────
function playElectric() {
  if (Platform.OS !== "web") { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); return; }
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    for (let i = 0; i < 4; i++) {
      const bsz = Math.floor(ctx.sampleRate * 0.025);
      const buf = ctx.createBuffer(1, bsz, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let j = 0; j < bsz; j++) d[j] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const flt = ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 2400 + i * 300;
      const g = ctx.createGain();
      const t = ctx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
      src.connect(flt); flt.connect(g); g.connect(ctx.destination); src.start(t);
    }
  } catch {}
}

function playBurst() {
  if (Platform.OS !== "web") { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); return; }
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const bsz = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, bsz, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bsz; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    src.connect(hp); hp.connect(g); g.connect(ctx.destination); src.start();
    const osc = ctx.createOscillator(); const og = ctx.createGain();
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.12);
    og.gain.setValueAtTime(0.10, ctx.currentTime);
    og.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(og); og.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.18);
  } catch {}
}

function playReveal() {
  if (Platform.OS !== "web") { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); return; }
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [330, 440, 660, 880].forEach((f, i) => {
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = f;
      const t = ctx.currentTime + i * 0.055;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t + 0.5);
    });
  } catch {}
}

// ── Path helpers ──────────────────────────────────────────────────────────────
const linLen = (y1: number, y2: number) => Math.abs(y2 - y1);
const hLen   = (x1: number, x2: number) => Math.abs(x2 - x1);
const arcLen = (r: number, deg: number) => (deg / 360) * 2 * Math.PI * r;

const S = {
  outerV:   { d: `M10 ${H*.04} L10 ${H*.80}`,                                 len: linLen(H*.04,H*.80) },
  topH:     { d: `M10 ${H*.04} L${LEFT_MAX} ${H*.04}`,                        len: hLen(10,LEFT_MAX) },
  botH:     { d: `M10 ${H*.80} L${LEFT_MAX} ${H*.80}`,                        len: hLen(10,LEFT_MAX) },
  halfH:    { d: `M10 ${H*.47} L${LEFT_MAX*.88} ${H*.47}`,                    len: hLen(10,LEFT_MAX*.88) },
  penTopH1: { d: `M10 ${H*.14} L${LEFT_MAX*.82} ${H*.14}`,                    len: hLen(10,LEFT_MAX*.82) },
  penTopV:  { d: `M${LEFT_MAX*.82} ${H*.04} L${LEFT_MAX*.82} ${H*.22}`,       len: linLen(H*.04,H*.22) },
  penTopH2: { d: `M10 ${H*.22} L${LEFT_MAX*.82} ${H*.22}`,                    len: hLen(10,LEFT_MAX*.82) },
  goalV:    { d: `M${LEFT_MAX*.35} ${H*.04} L${LEFT_MAX*.35} ${H*.29}`,       len: linLen(H*.04,H*.29) },
  goalH1:   { d: `M10 ${H*.18} L${LEFT_MAX*.35} ${H*.18}`,                    len: hLen(10,LEFT_MAX*.35) },
  goalH2:   { d: `M10 ${H*.29} L${LEFT_MAX*.35} ${H*.29}`,                    len: hLen(10,LEFT_MAX*.35) },
  ccArc:    { d: `M${LEFT_MAX*.55} ${H*.41} A${LEFT_MAX*.40} ${LEFT_MAX*.40} 0 0 1 ${LEFT_MAX*.55} ${H*.54}`, len: arcLen(LEFT_MAX*.40,130) },
  penBotH1: { d: `M10 ${H*.59} L${LEFT_MAX*.82} ${H*.59}`,                    len: hLen(10,LEFT_MAX*.82) },
  penBotV:  { d: `M${LEFT_MAX*.82} ${H*.59} L${LEFT_MAX*.82} ${H*.73}`,       len: linLen(H*.59,H*.73) },
  penBotH2: { d: `M10 ${H*.73} L${LEFT_MAX*.82} ${H*.73}`,                    len: hLen(10,LEFT_MAX*.82) },
};
const B = {
  outerV:   { d: `M${W-10} ${H*.04} L${W-10} ${H*.80}`,                       len: linLen(H*.04,H*.80) },
  topH:     { d: `M${RIGHT_MIN} ${H*.04} L${W-10} ${H*.04}`,                  len: SW },
  botH:     { d: `M${RIGHT_MIN} ${H*.80} L${W-10} ${H*.80}`,                  len: SW },
  halfH:    { d: `M${RIGHT_MIN+SW*.12} ${H*.47} L${W-10} ${H*.47}`,           len: SW*.88 },
  arc3T:    { d: `M${RIGHT_MIN} ${H*.16} A${SW*.85} ${H*.15} 0 0 1 ${RIGHT_MIN} ${H*.42}`, len: arcLen(SW*.85,150) },
  keyV:     { d: `M${RIGHT_MIN+SW*.22} ${H*.04} L${RIGHT_MIN+SW*.22} ${H*.23}`,   len: linLen(H*.04,H*.23) },
  keyH:     { d: `M${RIGHT_MIN+SW*.22} ${H*.23} L${W-10} ${H*.23}`,           len: SW*.78 },
  ftArc:    { d: `M${RIGHT_MIN+SW*.22} ${H*.19} A${SW*.38} ${SW*.38} 0 0 1 ${W-10} ${H*.19}`, len: arcLen(SW*.38,150) },
  ccArc:    { d: `M${RIGHT_MIN+SW*.45} ${H*.41} A${SW*.40} ${SW*.40} 0 0 0 ${RIGHT_MIN+SW*.45} ${H*.54}`, len: arcLen(SW*.40,130) },
  arc3B:    { d: `M${RIGHT_MIN} ${H*.54} A${SW*.85} ${H*.15} 0 0 0 ${RIGHT_MIN} ${H*.76}`, len: arcLen(SW*.85,150) },
  keyBH:    { d: `M${RIGHT_MIN+SW*.22} ${H*.60} L${W-10} ${H*.60}`,           len: SW*.78 },
  keyBV:    { d: `M${RIGHT_MIN+SW*.22} ${H*.60} L${RIGHT_MIN+SW*.22} ${H*.80}`, len: linLen(H*.60,H*.80) },
};

// ── Animated line ─────────────────────────────────────────────────────────────
type LP = { d: string; len: number; delay: number; dur: number; color: string; coreW?: number };
function FieldLine({ d, len, delay, dur, color, coreW = 0.65 }: LP) {
  const offset = useSharedValue(len + 4);
  useEffect(() => {
    offset.value = withDelay(delay, withTiming(0, { duration: dur, easing: Easing.out(Easing.cubic) }));
  }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <>
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW * 10} fill="none"
        strokeDasharray={`${len} ${len}`} animatedProps={props} opacity={0.05} strokeLinecap="round" />
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW * 4} fill="none"
        strokeDasharray={`${len} ${len}`} animatedProps={props} opacity={0.20} strokeLinecap="round" />
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW} fill="none"
        strokeDasharray={`${len} ${len}`} animatedProps={props} opacity={0.90} strokeLinecap="round" />
    </>
  );
}

// ── Sparkle ───────────────────────────────────────────────────────────────────
function Sparkle({ x, y, delay, color }: { x: number; y: number; delay: number; color: string }) {
  const op = useSharedValue(0);
  const sc = useSharedValue(0.1);
  useEffect(() => {
    op.value = withDelay(delay, withSequence(
      withTiming(1, { duration: 70 }),
      withTiming(0.7, { duration: 130 }),
      withTiming(0, { duration: 280 }),
    ));
    sc.value = withDelay(delay, withSequence(
      withTiming(2.2, { duration: 120 }),
      withTiming(0.4, { duration: 360 }),
    ));
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={[{ position: "absolute", left: x - 3, top: y - 3, width: 6, height: 6 }, style]}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color,
        shadowColor: color, shadowRadius: 6, shadowOpacity: 1, shadowOffset: { width: 0, height: 0 } }} />
    </Animated.View>
  );
}

// ── Pulse ring ────────────────────────────────────────────────────────────────
function PulseRing({ delay, color }: { delay: number; color: string }) {
  const sc = useSharedValue(0.4);
  const op = useSharedValue(0);
  useEffect(() => {
    op.value = withDelay(delay, withSequence(
      withTiming(0.9, { duration: 160 }),
      withTiming(0, { duration: 900 }),
    ));
    sc.value = withDelay(delay, withTiming(4.5, { duration: 1060, easing: Easing.out(Easing.quad) }));
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ scale: sc.value }] }));
  return <Animated.View style={[styles.ring, { borderColor: color }, style]} />;
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function SplashEntry() {
  const { user } = useAuth();

  // Shared values
  const fieldsOp = useSharedValue(1);
  const burstOp  = useSharedValue(0);
  const burstSc  = useSharedValue(0);
  const logoOp   = useSharedValue(0);
  const logoSc   = useSharedValue(0.06);
  const brandOp  = useSharedValue(0);
  const brandY   = useSharedValue(20);
  const tagOp    = useSharedValue(0);
  // CTA buttons — fade in AFTER animation instead of auto-navigating
  const ctaOp    = useSharedValue(0);
  const ctaY     = useSharedValue(28);

  useEffect(() => {
    setTimeout(playElectric, 60);

    fieldsOp.value = withDelay(1500, withTiming(0.10, { duration: 550 }));

    burstOp.value  = withDelay(1620, withSequence(
      withTiming(1, { duration: 160 }),
      withTiming(0.6, { duration: 280 }),
      withTiming(0, { duration: 480 }),
    ));
    burstSc.value = withDelay(1620, withTiming(6, { duration: 920, easing: Easing.out(Easing.quad) }));
    setTimeout(playBurst, 1620);

    logoOp.value = withDelay(2080, withTiming(1, { duration: 420 }));
    logoSc.value = withDelay(2080, withSpring(1, { damping: 5.5, stiffness: 70, mass: 0.85 }));
    setTimeout(playReveal, 2080);

    brandOp.value = withDelay(3300, withTiming(1, { duration: 450 }));
    brandY.value  = withDelay(3300, withTiming(0, { duration: 450, easing: Easing.out(Easing.cubic) }));

    tagOp.value = withDelay(3840, withTiming(1, { duration: 360 }));

    // CTA buttons slide up after tagline — NO auto-navigation
    ctaOp.value = withDelay(4300, withTiming(1, { duration: 500 }));
    ctaY.value  = withDelay(4300, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, []);

  const fieldsStyle = useAnimatedStyle(() => ({ opacity: fieldsOp.value }));
  const burstStyle  = useAnimatedStyle(() => ({ opacity: burstOp.value, transform: [{ scale: burstSc.value }] }));
  const logoStyle   = useAnimatedStyle(() => ({ opacity: logoOp.value, transform: [{ scale: logoSc.value }] }));
  const brandStyle  = useAnimatedStyle(() => ({ opacity: brandOp.value, transform: [{ translateY: brandY.value }] }));
  const tagStyle    = useAnimatedStyle(() => ({ opacity: tagOp.value }));
  const ctaStyle    = useAnimatedStyle(() => ({ opacity: ctaOp.value, transform: [{ translateY: ctaY.value }] }));

  const sparks: Array<{ x: number; y: number; delay: number; color: string }> = [
    { x: 10,              y: H*.04,  delay: 130,  color: BLUE },
    { x: LEFT_MAX*.82,    y: H*.04,  delay: 430,  color: BLUE },
    { x: LEFT_MAX*.82,    y: H*.22,  delay: 600,  color: BLUE },
    { x: LEFT_MAX*.35,    y: H*.29,  delay: 700,  color: BLUE },
    { x: 10,              y: H*.80,  delay: 820,  color: BLUE },
    { x: W-10,            y: H*.04,  delay: 180,  color: GOLD },
    { x: RIGHT_MIN,       y: H*.16,  delay: 400,  color: GOLD },
    { x: RIGHT_MIN+SW*.22, y: H*.23, delay: 620,  color: GOLD },
    { x: W-10,            y: H*.23,  delay: 720,  color: GOLD },
    { x: RIGHT_MIN,       y: H*.42,  delay: 900,  color: GOLD },
    { x: W-10,            y: H*.80,  delay: 960,  color: GOLD },
  ];

  return (
    <View style={styles.root}>

      {/* ── Field lines ── */}
      <Animated.View style={[StyleSheet.absoluteFillObject, fieldsStyle]} pointerEvents="none">
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
          <Defs>
            <RadialGradient id="gGold" cx="50%" cy="23%" r="52%">
              <Stop offset="0%"   stopColor="#FFCC00" stopOpacity="0.35" />
              <Stop offset="30%"  stopColor="#FFB800" stopOpacity="0.14" />
              <Stop offset="65%"  stopColor={GOLD}    stopOpacity="0.04" />
              <Stop offset="100%" stopColor={GOLD}    stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="gBlue" cx="50%" cy="43%" r="46%">
              <Stop offset="0%"   stopColor="#4F8EF7" stopOpacity="0.20" />
              <Stop offset="50%"  stopColor={BLUE}    stopOpacity="0.05" />
              <Stop offset="100%" stopColor={BLUE}    stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx={W/2} cy={H*.23} rx={W*.80} ry={H*.28} fill="url(#gGold)" />
          <Ellipse cx={W/2} cy={H*.43} rx={W*.75} ry={H*.26} fill="url(#gBlue)" />
          {/* Soccer ball top-left */}
          <Circle cx={W*.09} cy={H*.083} r={22} fill="#182840" opacity={0.92} />
          <Circle cx={W*.09} cy={H*.083} r={22} stroke="#4B90F8" strokeWidth={1.2} fill="none" opacity={0.60} />
          <Circle cx={W*.09} cy={H*.083} r={7}  fill="#234285" opacity={0.80} />
          <Path d={`M${W*.09} ${H*.083-7} L${W*.09-6} ${H*.083+3.5} L${W*.09+6} ${H*.083+3.5} Z`} fill="#3B82F6" opacity={0.65} />
          {/* Small soccer ball bottom-left */}
          <Circle cx={W*.09} cy={H*.685} r={13} fill="#182840" opacity={0.50} />
          <Circle cx={W*.09} cy={H*.685} r={13} stroke="#4B90F8" strokeWidth={1} fill="none" opacity={0.38} />
          <Circle cx={W*.09} cy={H*.685} r={4}  fill="#234285" opacity={0.45} />
        </Svg>

        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
          {/* LEFT — soccer */}
          <FieldLine {...S.outerV}   delay={0}   dur={1150} color={BLUE} coreW={0.65} />
          <FieldLine {...S.topH}     delay={70}  dur={500}  color={BLUE} coreW={0.65} />
          <FieldLine {...S.botH}     delay={90}  dur={500}  color={BLUE} coreW={0.65} />
          <FieldLine {...S.halfH}    delay={190} dur={400}  color={BLUE} coreW={0.55} />
          <FieldLine {...S.penTopH1} delay={310} dur={320}  color={BLUE} coreW={0.55} />
          <FieldLine {...S.penTopV}  delay={390} dur={330}  color={BLUE} coreW={0.55} />
          <FieldLine {...S.penTopH2} delay={450} dur={300}  color={BLUE} coreW={0.50} />
          <FieldLine {...S.goalV}    delay={510} dur={290}  color={BLUE} coreW={0.48} />
          <FieldLine {...S.goalH1}   delay={545} dur={240}  color={BLUE} coreW={0.48} />
          <FieldLine {...S.goalH2}   delay={570} dur={240}  color={BLUE} coreW={0.48} />
          <FieldLine {...S.ccArc}    delay={620} dur={420}  color={BLUE} coreW={0.60} />
          <FieldLine {...S.penBotH1} delay={700} dur={300}  color={BLUE} coreW={0.55} />
          <FieldLine {...S.penBotV}  delay={755} dur={290}  color={BLUE} coreW={0.55} />
          <FieldLine {...S.penBotH2} delay={810} dur={280}  color={BLUE} coreW={0.50} />
          {/* RIGHT — basketball */}
          <FieldLine {...B.outerV}   delay={50}  dur={1100} color={GOLD} coreW={0.65} />
          <FieldLine {...B.topH}     delay={110} dur={460}  color={GOLD} coreW={0.65} />
          <FieldLine {...B.botH}     delay={130} dur={460}  color={GOLD} coreW={0.65} />
          <FieldLine {...B.halfH}    delay={220} dur={380}  color={GOLD} coreW={0.55} />
          <FieldLine {...B.arc3T}    delay={340} dur={650}  color={GOLD} coreW={0.68} />
          <FieldLine {...B.keyV}     delay={460} dur={320}  color={GOLD} coreW={0.50} />
          <FieldLine {...B.keyH}     delay={515} dur={340}  color={GOLD} coreW={0.50} />
          <FieldLine {...B.ftArc}    delay={575} dur={370}  color={GOLD} coreW={0.48} />
          <FieldLine {...B.ccArc}    delay={635} dur={410}  color={GOLD} coreW={0.58} />
          <FieldLine {...B.arc3B}    delay={755} dur={650}  color={GOLD} coreW={0.68} />
          <FieldLine {...B.keyBH}    delay={870} dur={320}  color={GOLD} coreW={0.50} />
          <FieldLine {...B.keyBV}    delay={920} dur={340}  color={GOLD} coreW={0.50} />
        </Svg>

        {sparks.map((s, i) => <Sparkle key={i} {...s} />)}
      </Animated.View>

      {/* ── Burst ── */}
      <View style={styles.center} pointerEvents="none">
        <Animated.View style={[styles.burst, burstStyle]} />
      </View>
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1630} color={BLUE} />
      </View>
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1800} color={GOLD} />
      </View>
      <View style={styles.center} pointerEvents="none">
        <PulseRing delay={1960} color={`${BLUE}88`} />
      </View>

      {/* ── Logo (centered in top ~60% of screen) ── */}
      <View style={styles.logoArea} pointerEvents="none">
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={require("@/assets/images/playrank-logo-final.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
        <Animated.View style={[styles.brandRow, brandStyle]}>
          <Text style={[styles.brandWord, { color: "#EEF2FF" }]}>PLAY</Text>
          <Text style={[styles.brandWord, { color: GOLD }]}>RANK</Text>
        </Animated.View>
        <Animated.View style={[styles.tagRow, tagStyle]}>
          <View style={styles.tagDash} />
          <Text style={styles.tagText}>EVERY MATCH COUNTS</Text>
          <View style={styles.tagDash} />
        </Animated.View>
      </View>

      {/* ── CTA — slides up after animation, user must press ── */}
      <Animated.View style={[styles.cta, ctaStyle]}>

        {/* SIGN IN — solid blue */}
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            if (user) router.replace("/(tabs)/");
            else router.push("/(auth)/login");
          }}
          activeOpacity={0.85}
        >
          <Feather name="user" size={19} color="#fff" />
          <Text style={styles.btnPrimaryText}>SIGN IN</Text>
        </TouchableOpacity>

        {/* REGISTER — outlined */}
        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/(auth)/register");
          }}
          activeOpacity={0.85}
        >
          <Feather name="user-plus" size={19} color={BLUE} />
          <Text style={styles.btnSecondaryText}>REGISTER</Text>
        </TouchableOpacity>

        {/* or divider */}
        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.orLine} />
        </View>

        {/* Continue with Email — dark outlined */}
        <TouchableOpacity
          style={styles.btnEmail}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(auth)/login");
          }}
          activeOpacity={0.85}
        >
          <Feather name="mail" size={19} color="#64748B" />
          <Text style={styles.btnEmailText}>Continue with Email</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footerBlock}>
          <Text style={styles.footerText}>ALL PLATFORMS. ONE RANK.</Text>
          <View style={styles.platforms}>
            {[
              { label: "PS",    color: "#0070D1" },
              { label: "XBOX",  color: "#107C10" },
              { label: "NSW",   color: "#E4000F" },
              { label: "STEAM", color: "#66C0F4" },
              { label: "PC",    color: "#94A3B8" },
            ].map(({ label, color }) => (
              <View key={label} style={[styles.badge, { borderColor: `${color}55` }]}>
                <Text style={[styles.badgeText, { color }]}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: Platform.OS === "web" ? 28 : 16,
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
  },
  burst: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: BLUE,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 48,
    shadowOpacity: 1,
  },

  /* Logo block */
  logoArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: Platform.OS === "web" ? 48 : 20,
    gap: 4,
  },
  logoWrap: {
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 40,
    shadowOpacity: 0.80,
  },
  logo: {
    width:  W * 0.70,
    height: W * 0.70,
    maxWidth:  290,
    maxHeight: 290,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: -10,
  },
  brandWord: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 42,
    letterSpacing: 5,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  tagDash: {
    height: 1.5,
    width: 20,
    backgroundColor: GOLD,
  },
  tagText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 11,
    color: GOLD,
    letterSpacing: 3,
  },

  /* CTA */
  cta: {
    width: "100%",
    paddingHorizontal: 24,
    gap: 12,
    alignItems: "center",
  },
  btnPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    width: "100%",
    borderRadius: 14,
    backgroundColor: BLUE,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 22,
    shadowOpacity: 0.55,
  },
  btnPrimaryText: {
    fontFamily: "Exo2_700Bold",
    color: "#fff",
    fontSize: 16,
    letterSpacing: 2,
  },
  btnSecondary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    width: "100%",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BLUE,
    backgroundColor: "transparent",
  },
  btnSecondaryText: {
    fontFamily: "Exo2_700Bold",
    color: BLUE,
    fontSize: 15,
    letterSpacing: 2,
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "100%",
    marginTop: 2,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#1E293B",
  },
  orText: {
    fontFamily: "Exo2_400Regular",
    color: "#475569",
    fontSize: 13,
  },
  btnEmail: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E293B",
    backgroundColor: "#0F172A",
  },
  btnEmailText: {
    fontFamily: "Exo2_500Medium",
    color: "#CBD5E1",
    fontSize: 15,
  },
  footerBlock: {
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  footerText: {
    fontFamily: "Exo2_600SemiBold",
    color: GOLD,
    fontSize: 11,
    letterSpacing: 2.5,
  },
  platforms: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: "Exo2_700Bold",
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
