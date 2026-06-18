import { useAuth } from "@/context/AuthContext";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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
import Svg, { Circle, Defs, Line, Path, RadialGradient, Rect, Stop } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const { width: W, height: H } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG   = "#0D1117";

// Logo build targets
const LX = W / 2;
const GY = H * 0.355; // gold/crown Y
const RY = H * 0.435; // blue/R Y

const LOGO_SIZE = Math.min(W * 0.82, 330);

// ─── Deterministic star field (LCG seeded) ───────────────────────────────────
const STARS = (() => {
  const arr: Array<{ x: number; y: number; r: number; op: number; c: string }> = [];
  const palette = ["#FFFFFF", "#D4E8FF", "#FFE8CC", "#C8D8FF", "#F0F8FF"];
  let s = 0xCAFEBABE >>> 0;
  for (let i = 0; i < 130; i++) {
    s = ((s * 1664525 + 1013904223) >>> 0);
    const x = (s / 4294967296) * W;
    s = ((s * 1664525 + 1013904223) >>> 0);
    const y = (s / 4294967296) * H;
    s = ((s * 1664525 + 1013904223) >>> 0);
    const r = 0.30 + (s / 4294967296) * 1.70;
    s = ((s * 1664525 + 1013904223) >>> 0);
    const op = 0.10 + (s / 4294967296) * 0.90;
    s = ((s * 1664525 + 1013904223) >>> 0);
    const ci = Math.floor((s / 4294967296) * palette.length);
    arr.push({ x, y, r, op, c: palette[ci] });
  }
  return arr;
})();

// Bright cross-sparkle positions (hand-placed for composition)
const SPARKLES = [
  { x: W * 0.82, y: H * 0.07 },
  { x: W * 0.12, y: H * 0.14 },
  { x: W * 0.68, y: H * 0.22 },
  { x: W * 0.25, y: H * 0.72 },
  { x: W * 0.88, y: H * 0.62 },
  { x: W * 0.45, y: H * 0.88 },
];

// ─── Galaxy background ────────────────────────────────────────────────────────
function GalaxyBG() {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* Deep-space base gradient */}
      <LinearGradient
        colors={["#020407", "#050A10", "#080E18", "#050A10", "#020407"]}
        locations={[0, 0.15, 0.55, 0.85, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
        <Defs>
          {/* Purple/violet nebula — top-right */}
          <RadialGradient id="neb1" cx="78%" cy="14%" r="58%">
            <Stop offset="0%"   stopColor="#9333EA" stopOpacity="0.32" />
            <Stop offset="35%"  stopColor="#6D28D9" stopOpacity="0.16" />
            <Stop offset="70%"  stopColor="#4C1D95" stopOpacity="0.05" />
            <Stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
          </RadialGradient>
          {/* Deep-blue nebula — left-center */}
          <RadialGradient id="neb2" cx="12%" cy="46%" r="52%">
            <Stop offset="0%"   stopColor="#2563EB" stopOpacity="0.25" />
            <Stop offset="45%"  stopColor="#1E3A8A" stopOpacity="0.09" />
            <Stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
          </RadialGradient>
          {/* Teal/cyan nebula — bottom-center */}
          <RadialGradient id="neb3" cx="52%" cy="94%" r="55%">
            <Stop offset="0%"   stopColor="#0891B2" stopOpacity="0.22" />
            <Stop offset="50%"  stopColor="#0E7490" stopOpacity="0.07" />
            <Stop offset="100%" stopColor="#0E7490" stopOpacity="0" />
          </RadialGradient>
          {/* Magenta accent — top-center */}
          <RadialGradient id="neb4" cx="42%" cy="3%" r="38%">
            <Stop offset="0%"   stopColor="#DB2777" stopOpacity="0.14" />
            <Stop offset="60%"  stopColor="#9D174D" stopOpacity="0.04" />
            <Stop offset="100%" stopColor="#9D174D" stopOpacity="0" />
          </RadialGradient>
          {/* Gold warmth — around logo center */}
          <RadialGradient id="neb5" cx="50%" cy="40%" r="30%">
            <Stop offset="0%"   stopColor="#B45309" stopOpacity="0.10" />
            <Stop offset="100%" stopColor="#B45309" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* Nebula fills */}
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb1)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb2)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb3)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb4)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb5)" />

        {/* Star field */}
        {STARS.map((s, i) => (
          <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.op} />
        ))}

        {/* Bright 4-pointed sparkle stars */}
        {SPARKLES.map((sp, i) => (
          <React.Fragment key={`sp${i}`}>
            <Line x1={sp.x} y1={sp.y - 5} x2={sp.x} y2={sp.y + 5}
              stroke="#FFFFFF" strokeWidth={0.9} opacity={0.65} />
            <Line x1={sp.x - 5} y1={sp.y} x2={sp.x + 5} y2={sp.y}
              stroke="#FFFFFF" strokeWidth={0.9} opacity={0.65} />
            <Line x1={sp.x - 3} y1={sp.y - 3} x2={sp.x + 3} y2={sp.y + 3}
              stroke="#FFFFFF" strokeWidth={0.5} opacity={0.30} />
            <Line x1={sp.x + 3} y1={sp.y - 3} x2={sp.x - 3} y2={sp.y + 3}
              stroke="#FFFFFF" strokeWidth={0.5} opacity={0.30} />
            <Circle cx={sp.x} cy={sp.y} r={1.2} fill="#FFFFFF" opacity={0.90} />
          </React.Fragment>
        ))}
      </Svg>

      {/* Edge vignette */}
      <LinearGradient
        colors={["rgba(0,0,0,0.78)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0.78)"]}
        locations={[0, 0.12, 0.88, 1]}
        style={StyleSheet.absoluteFillObject}
      />
    </View>
  );
}

// ─── Web Audio singleton ───────────────────────────────────────────────────────
let _ctx: any = null;
function getCtx(): any {
  if (Platform.OS !== "web") return null;
  try {
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    if (!_ctx) _ctx = new AC();
    return _ctx;
  } catch { return null; }
}
function tryResume() {
  const c = getCtx();
  if (c && c.state === "suspended") c.resume().catch(() => {});
}
function unlockAudio() { tryResume(); }

function playElectric() {
  tryResume();
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") {
    // native rhythm pattern
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 90);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 180);
    return;
  }
  try {
    for (let i = 0; i < 5; i++) {
      const bsz = Math.floor(ctx.sampleRate * 0.028);
      const buf = ctx.createBuffer(1, bsz, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let j = 0; j < bsz; j++) d[j] = (Math.random() * 2 - 1) * (1 - j / bsz);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const flt = ctx.createBiquadFilter(); flt.type = "bandpass";
      flt.frequency.value = 2200 + i * 380; flt.Q.value = 3;
      const g = ctx.createGain();
      const t = ctx.currentTime + i * 0.085;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      src.connect(flt); flt.connect(g); g.connect(ctx.destination);
      src.start(t);
    }
  } catch {}
}

function playBurst() {
  tryResume();
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 80);
    return;
  }
  try {
    // Noise swoosh
    const bsz = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, bsz, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bsz; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bsz) * 0.9;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.30, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    src.connect(hp); hp.connect(g); g.connect(ctx.destination); src.start();
    // Impact tone
    const osc = ctx.createOscillator(); const og = ctx.createGain();
    osc.frequency.setValueAtTime(80, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.16);
    og.gain.setValueAtTime(0.18, ctx.currentTime);
    og.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(og); og.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.28);
  } catch {}
}

function playReveal() {
  tryResume();
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 70);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 140);
    setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 220);
    return;
  }
  try {
    const freqs = [220, 330, 440, 660, 880, 1100];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = i < 2 ? "triangle" : "sine";
      osc.frequency.value = f;
      const t = ctx.currentTime + i * 0.055;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.60);
      osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t + 0.65);
    });
  } catch {}
}

// ─── Arc stream component ──────────────────────────────────────────────────────
type StreamProps = {
  d: string;
  len: number;
  delay: number;
  dur: number;
  color: string;
  coreW?: number;
  opacity?: number;
};

function Stream({ d, len, delay, dur, color, coreW = 0.7, opacity = 0.92 }: StreamProps) {
  const offset = useSharedValue(len + 2);
  useEffect(() => {
    offset.value = withDelay(delay, withTiming(0, { duration: dur, easing: Easing.out(Easing.cubic) }));
  }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  const arr = `${len + 2} ${len + 2}`;
  return (
    <>
      {/* outer bloom */}
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW * 14} fill="none"
        strokeDasharray={arr} animatedProps={props} opacity={0.04} strokeLinecap="round" />
      {/* inner glow */}
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW * 5} fill="none"
        strokeDasharray={arr} animatedProps={props} opacity={0.18} strokeLinecap="round" />
      {/* core */}
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW} fill="none"
        strokeDasharray={arr} animatedProps={props} opacity={opacity} strokeLinecap="round" />
    </>
  );
}

// ─── Expanding ring ────────────────────────────────────────────────────────────
function Ring({ delay, color, size, border = 1.5 }: { delay: number; color: string; size: number; border?: number }) {
  const sc = useSharedValue(0.3); const op = useSharedValue(0);
  useEffect(() => {
    op.value = withDelay(delay, withSequence(
      withTiming(0.9, { duration: 180 }),
      withTiming(0, { duration: 900 }),
    ));
    sc.value = withDelay(delay, withTiming(3.0, { duration: 1080, easing: Easing.out(Easing.quad) }));
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={[{
      position: "absolute",
      width: size, height: size, borderRadius: size / 2,
      borderWidth: border, borderColor: color,
    }, style]} />
  );
}

// ─── Glow orb (forms the logo parts during construction) ────────────────────
function GlowOrb({ delay, color, w, h, top }: { delay: number; color: string; w: number; h: number; top: number }) {
  const op = useSharedValue(0); const sc = useSharedValue(0.4);
  useEffect(() => {
    op.value = withDelay(delay, withSequence(
      withTiming(1, { duration: 260 }),
      withTiming(0.65, { duration: 600 }),
      withDelay(500, withTiming(0, { duration: 500 })),
    ));
    sc.value = withDelay(delay, withSpring(1, { damping: 8, stiffness: 60 }));
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={[{
      position: "absolute",
      width: w, height: h, borderRadius: h / 2,
      top,
      left: (LOGO_SIZE - w) / 2,
      backgroundColor: "transparent",
      shadowColor: color,
      shadowOffset: { width: 0, height: 0 },
      shadowRadius: 38,
      shadowOpacity: 1,
    }, style]} />
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SplashEntry() {
  const { user } = useAuth();

  // streams fade out after converging
  const streamsOp = useSharedValue(1);
  // logo construction
  const logoOp    = useSharedValue(0);
  const logoSc    = useSharedValue(0.65);
  const logoGlow  = useSharedValue(0);
  // text
  const brandOp   = useSharedValue(0);
  const brandY    = useSharedValue(22);
  const tagOp     = useSharedValue(0);
  // cta
  const ctaOp     = useSharedValue(0);
  const ctaY      = useSharedValue(30);

  useEffect(() => {
    // Attempt audio unlock on mount (may work if coming from a tap elsewhere)
    tryResume();
    if (Platform.OS === "web") {
      const unlock = () => { tryResume(); };
      window.addEventListener("click",      unlock, { once: true });
      window.addEventListener("touchstart", unlock, { once: true });
      window.addEventListener("keydown",    unlock, { once: true });
    }

    // Electric crackle as streams begin
    setTimeout(playElectric, 120);

    // Streams fade at t=1480
    streamsOp.value = withDelay(1480, withTiming(0.08, { duration: 460 }));

    // Burst at t=1640
    setTimeout(playBurst, 1640);

    // Logo construction glows appear at t=1900
    // (GlowOrb components handle their own delay)

    // Logo PNG springs in at t=2080
    logoOp.value  = withDelay(2080, withTiming(1, { duration: 400 }));
    logoSc.value  = withDelay(2080, withSpring(1, { damping: 5.0, stiffness: 62, mass: 0.9 }));
    logoGlow.value = withDelay(2080, withSequence(
      withTiming(1, { duration: 300 }),
      withTiming(0.55, { duration: 700 }),
    ));
    setTimeout(playReveal, 2080);

    // Brand text
    brandOp.value = withDelay(3300, withTiming(1, { duration: 460 }));
    brandY.value  = withDelay(3300, withTiming(0, { duration: 460, easing: Easing.out(Easing.cubic) }));
    tagOp.value   = withDelay(3900, withTiming(1, { duration: 380 }));

    // CTA
    ctaOp.value = withDelay(4380, withTiming(1, { duration: 540 }));
    ctaY.value  = withDelay(4380, withTiming(0, { duration: 540, easing: Easing.out(Easing.cubic) }));

    return () => {};
  }, []);

  const streamsStyle = useAnimatedStyle(() => ({ opacity: streamsOp.value }));
  const logoStyle    = useAnimatedStyle(() => ({ opacity: logoOp.value, transform: [{ scale: logoSc.value }] }));
  const logoGlowStyle = useAnimatedStyle(() => ({ opacity: logoGlow.value }));
  const brandStyle   = useAnimatedStyle(() => ({ opacity: brandOp.value, transform: [{ translateY: brandY.value }] }));
  const tagStyle     = useAnimatedStyle(() => ({ opacity: tagOp.value }));
  const ctaStyle     = useAnimatedStyle(() => ({ opacity: ctaOp.value, transform: [{ translateY: ctaY.value }] }));

  // ── Stream path definitions ─────────────────────────────────────────────────
  // Each path ends at the logo target (LX, GY) or (LX, RY)
  // Wide sweeping arcs for circular feel

  // BLUE streams → converge at blue/R target
  const B: StreamProps[] = [
    // From left, arcs UP dramatically then sweeps down to R center
    {
      d: `M -20 ${H * 0.55} C ${W * 0.28} ${H * 0.04}, ${W * 0.50} ${H * 0.08}, ${LX} ${RY}`,
      len: 1020, delay: 0, dur: 1540, color: BLUE, coreW: 0.72,
    },
    // From bottom-left, arcs far left then curves up-right
    {
      d: `M -20 ${H * 0.88} C ${W * 0.04} ${H * 0.62}, ${W * 0.12} ${H * 0.52}, ${LX} ${RY}`,
      len: 780, delay: 80, dur: 1420, color: BLUE, coreW: 0.65,
    },
    // From top-left corner, sweeps right across top then plunges to center
    {
      d: `M -20 -20 C ${W * 0.55} ${H * 0.03}, ${W * 0.65} ${H * 0.12}, ${LX} ${RY}`,
      len: 860, delay: 40, dur: 1480, color: BLUE, coreW: 0.68,
    },
    // From bottom-center-left, arcs left side then curves in
    {
      d: `M ${W * 0.22} ${H + 20} C -30 ${H * 0.82}, -30 ${H * 0.62}, ${LX} ${RY}`,
      len: 920, delay: 130, dur: 1460, color: BLUE, coreW: 0.62,
    },
    // From top-center-left, dips down-left then sweeps to R
    {
      d: `M ${W * 0.28} -20 C ${W * 0.08} ${H * 0.20}, ${W * 0.10} ${H * 0.36}, ${LX} ${RY}`,
      len: 660, delay: 60, dur: 1350, color: BLUE, coreW: 0.60,
    },
  ];

  // GOLD streams → converge at gold/crown target
  const G: StreamProps[] = [
    // From right, arcs UP dramatically then sweeps to crown
    {
      d: `M ${W + 20} ${H * 0.52} C ${W * 0.72} ${H * 0.02}, ${W * 0.52} ${H * 0.06}, ${LX} ${GY}`,
      len: 980, delay: 20, dur: 1520, color: GOLD, coreW: 0.72,
    },
    // From bottom-right, arcs far right then curves up-left
    {
      d: `M ${W + 20} ${H * 0.88} C ${W * 0.96} ${H * 0.60}, ${W * 0.88} ${H * 0.50}, ${LX} ${GY}`,
      len: 760, delay: 100, dur: 1400, color: GOLD, coreW: 0.65,
    },
    // From top-right corner, sweeps left across top then plunges to crown
    {
      d: `M ${W + 20} -20 C ${W * 0.45} ${H * 0.02}, ${W * 0.35} ${H * 0.10}, ${LX} ${GY}`,
      len: 840, delay: 50, dur: 1460, color: GOLD, coreW: 0.68,
    },
    // From bottom-center-right, arcs right then curves in
    {
      d: `M ${W * 0.78} ${H + 20} C ${W + 30} ${H * 0.80}, ${W + 30} ${H * 0.58}, ${LX} ${GY}`,
      len: 900, delay: 110, dur: 1440, color: GOLD, coreW: 0.62,
    },
    // From top-center-right, dips down-right then sweeps to crown
    {
      d: `M ${W * 0.72} -20 C ${W * 0.92} ${H * 0.18}, ${W * 0.88} ${H * 0.30}, ${LX} ${GY}`,
      len: 640, delay: 70, dur: 1340, color: GOLD, coreW: 0.60,
    },
  ];

  // Burst rings center
  const burstSc = useSharedValue(0.3); const burstOp = useSharedValue(0);
  useEffect(() => {
    burstOp.value = withDelay(1640, withSequence(
      withTiming(1,   { duration: 180 }),
      withTiming(0.5, { duration: 320 }),
      withTiming(0,   { duration: 440 }),
    ));
    burstSc.value = withDelay(1640, withTiming(8, { duration: 940, easing: Easing.out(Easing.quad) }));
  }, []);
  const burstStyle = useAnimatedStyle(() => ({ opacity: burstOp.value, transform: [{ scale: burstSc.value }] }));

  return (
    <View style={styles.root} onTouchStart={unlockAudio}>

      {/* ── Galaxy background — always visible ── */}
      <GalaxyBG />

      {/* ── SVG Stream layer ── */}
      <Animated.View style={[StyleSheet.absoluteFillObject, streamsStyle]} pointerEvents="none">
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
          <Defs>
            <RadialGradient id="bg1" cx="50%" cy="35%" r="60%">
              <Stop offset="0%"   stopColor={GOLD} stopOpacity="0.12" />
              <Stop offset="100%" stopColor={GOLD} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="bg2" cx="50%" cy="45%" r="55%">
              <Stop offset="0%"   stopColor={BLUE} stopOpacity="0.15" />
              <Stop offset="100%" stopColor={BLUE} stopOpacity="0" />
            </RadialGradient>
          </Defs>
        </Svg>
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
          {B.map((s, i) => <Stream key={`b${i}`} {...s} />)}
          {G.map((s, i) => <Stream key={`g${i}`} {...s} />)}
        </Svg>
      </Animated.View>

      {/* ── Burst ── */}
      <View style={[StyleSheet.absoluteFillObject, { alignItems: "center", justifyContent: "center" }]} pointerEvents="none">
        <Animated.View style={[styles.burst, burstStyle]} />
      </View>

      {/* ── Logo area ── */}
      <View style={styles.logoArea} pointerEvents="none">

        {/* Logo glow halo */}
        <Animated.View style={[styles.logoGlowHalo, logoGlowStyle]} />

        {/* Gold crown construction orb (fires before logo PNG) */}
        <GlowOrb delay={1900} color={GOLD}
          w={LOGO_SIZE * 0.68} h={LOGO_SIZE * 0.38}
          top={LOGO_SIZE * 0.01} />

        {/* Blue R construction orb */}
        <GlowOrb delay={1960} color={BLUE}
          w={LOGO_SIZE * 0.58} h={LOGO_SIZE * 0.50}
          top={LOGO_SIZE * 0.36} />

        {/* Rings erupting from logo center at reveal */}
        <View style={{ position: "absolute", alignItems: "center", justifyContent: "center",
          top: LOGO_SIZE * 0.18, left: 0, right: 0 }}>
          <Ring delay={2080} color={GOLD}           size={LOGO_SIZE * 0.78} />
          <Ring delay={2200} color={BLUE}           size={LOGO_SIZE * 0.78} border={1.2} />
          <Ring delay={2340} color={`${GOLD}66`}   size={LOGO_SIZE * 0.78} border={1.0} />
        </View>

        {/* Logo PNG */}
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={require("@/assets/images/playrank-logo-final.png")}
            style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
            resizeMode="contain"
          />
        </Animated.View>

        {/* PLAY RANK metallic text */}
        <Animated.View style={[styles.brandRow, brandStyle]}>
          {/* PLAY — metallic silver-white */}
          <View>
            <Text style={[styles.brandWord, { color: "#BDD4F0" }]}>PLAY</Text>
            {/* Shimmer line */}
            <LinearGradient
              colors={["transparent", "rgba(255,255,255,0.22)", "transparent"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.shimmer}
            />
          </View>
          {/* RANK — metallic blue */}
          <View>
            <Text style={[styles.brandWord, { color: "#4B91FF" }]}>RANK</Text>
            <LinearGradient
              colors={["transparent", "rgba(75,145,255,0.30)", "transparent"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.shimmer}
            />
          </View>
        </Animated.View>

        <Animated.View style={[styles.tagRow, tagStyle]}>
          <View style={styles.tagDash} />
          <Text style={styles.tagText}>EVERY MATCH COUNTS</Text>
          <View style={styles.tagDash} />
        </Animated.View>
      </View>

      {/* ── CTA ── */}
      <Animated.View style={[styles.cta, ctaStyle]}>
        <TouchableOpacity style={styles.btnPrimary} activeOpacity={0.82}
          onPress={() => {
            unlockAudio();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            if (user) router.replace("/(tabs)/");
            else router.push("/(auth)/login");
          }}>
          <Feather name="user" size={19} color="#fff" />
          <Text style={styles.btnPrimaryText}>SIGN IN</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnSecondary} activeOpacity={0.82}
          onPress={() => {
            unlockAudio();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/(auth)/register");
          }}>
          <Feather name="user-plus" size={19} color={BLUE} />
          <Text style={styles.btnSecondaryText}>REGISTER</Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.orLine} />
        </View>

        <TouchableOpacity style={styles.btnEmail} activeOpacity={0.82}
          onPress={() => {
            unlockAudio();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(auth)/login");
          }}>
          <Feather name="mail" size={19} color="#475569" />
          <Text style={styles.btnEmailText}>Continue with Email</Text>
        </TouchableOpacity>

        <View style={styles.footerBlock}>
          <Text style={styles.footerText}>ALL PLATFORMS. ONE RANK.</Text>
          <View style={styles.platforms}>
            {[
              { label: "PS",    c: "#0070D1" },
              { label: "XBOX",  c: "#107C10" },
              { label: "NSW",   c: "#E4000F" },
              { label: "STEAM", c: "#66C0F4" },
              { label: "PC",    c: "#94A3B8" },
            ].map(({ label, c }) => (
              <View key={label} style={[styles.badge, { borderColor: `${c}55` }]}>
                <Text style={[styles.badgeText, { color: c }]}>{label}</Text>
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
    paddingBottom: Platform.OS === "web" ? 24 : 16,
  },

  // Burst
  burst: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#4B91FF",
    shadowColor: "#4B91FF",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 56,
    shadowOpacity: 1,
  },

  // Logo
  logoArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: Platform.OS === "web" ? 48 : 20,
    gap: 0,
  },
  logoGlowHalo: {
    position: "absolute",
    width: LOGO_SIZE * 1.05,
    height: LOGO_SIZE * 0.55,
    borderRadius: LOGO_SIZE * 0.28,
    backgroundColor: "transparent",
    shadowColor: "#FFCC00",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 64,
    shadowOpacity: 1,
    top: -LOGO_SIZE * 0.04,
  },
  logoWrap: {
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 48,
    shadowOpacity: 0.80,
  },

  // Metallic brand text
  brandRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: -10,
    gap: 4,
  },
  brandWord: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 46,
    letterSpacing: 5,
    includeFontPadding: false,
  },
  shimmer: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    height: 1.5,
    borderRadius: 1,
  },

  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 7,
  },
  tagDash: { height: 1.5, width: 22, backgroundColor: GOLD },
  tagText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 11,
    color: GOLD,
    letterSpacing: 3.2,
  },

  // CTA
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
    letterSpacing: 2.5,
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
    letterSpacing: 2.5,
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "100%",
  },
  orLine: { flex: 1, height: 1, backgroundColor: "#1E293B" },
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
    gap: 9,
    marginTop: 2,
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
