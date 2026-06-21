import { useAuth } from "@/context/AuthContext";
import type { SocialData, SocialPlatform } from "@/context/AuthContext";
import SocialConsentModal from "@/components/SocialConsentModal";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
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
import Svg, {
  Circle,
  Defs,
  Line,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const { width: W, height: H } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG   = "#0D1117";

const LX = W / 2;
const GY = H * 0.355;
const RY = H * 0.435;

const LOGO_SIZE = Math.min(W * 0.82, 330);

// ─── Soccer field layout (Blue, from left) ───────────────────────────────────
const SF_L  = W * 0.03,  SF_R = W * 0.97;
const SF_T  = H * 0.10,  SF_B = H * 0.53;
const SF_CX = W / 2,     SF_CY = (SF_T + SF_B) / 2;
const SF_W  = SF_R - SF_L, SF_H = SF_B - SF_T;
const SF_CR = SF_H * 0.15;
const SF_PA_W = SF_W * 0.19, SF_PA_H = SF_H * 0.52;
const SF_PA_T = SF_CY - SF_PA_H / 2, SF_PA_B = SF_CY + SF_PA_H / 2;
const SF_GA_W = SF_W * 0.08, SF_GA_H = SF_H * 0.28;
const SF_GA_T = SF_CY - SF_GA_H / 2, SF_GA_B = SF_CY + SF_GA_H / 2;

// ─── Basketball court layout (Gold, from right) ───────────────────────────────
const BC_L  = W * 0.04,  BC_R = W * 0.96;
const BC_T  = H * 0.11,  BC_B = H * 0.52;
const BC_CX = W / 2,     BC_CY = (BC_T + BC_B) / 2;
const BC_W  = BC_R - BC_L, BC_H = BC_B - BC_T;
const BC_CR = BC_H * 0.13;
const BC_KEY_W = BC_W * 0.17, BC_KEY_H = BC_H * 0.42;
const BC_KEY_T = BC_CY - BC_KEY_H / 2, BC_KEY_B = BC_CY + BC_KEY_H / 2;
const BC_FT_R  = BC_KEY_H * 0.27;
const BC_3P_R  = BC_H * 0.88;

// ─── Deterministic star field (LCG) ──────────────────────────────────────────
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

const SPARKLES = [
  { x: W * 0.82, y: H * 0.07 },
  { x: W * 0.12, y: H * 0.14 },
  { x: W * 0.68, y: H * 0.22 },
  { x: W * 0.25, y: H * 0.72 },
  { x: W * 0.88, y: H * 0.62 },
  { x: W * 0.45, y: H * 0.88 },
];

// ─── Web Audio singleton ──────────────────────────────────────────────────────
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

function playElectric() {
  tryResume();
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running") {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 90);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 200);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 320);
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

// ─── Galaxy background with faint sport field outlines ────────────────────────
function GalaxyBG() {
  // Soccer field paths for ghost background
  const sfOuter = `M ${SF_L} ${SF_T} L ${SF_R} ${SF_T} L ${SF_R} ${SF_B} L ${SF_L} ${SF_B} Z M ${SF_CX} ${SF_T} L ${SF_CX} ${SF_B}`;
  const sfCircle = `M ${SF_CX} ${SF_CY - SF_CR} A ${SF_CR} ${SF_CR} 0 1 1 ${SF_CX} ${SF_CY + SF_CR} A ${SF_CR} ${SF_CR} 0 1 1 ${SF_CX} ${SF_CY - SF_CR} Z`;
  const sfLeft   = `M ${SF_L} ${SF_PA_T} L ${SF_L + SF_PA_W} ${SF_PA_T} L ${SF_L + SF_PA_W} ${SF_PA_B} L ${SF_L} ${SF_PA_B}`;
  const sfRight  = `M ${SF_R} ${SF_PA_T} L ${SF_R - SF_PA_W} ${SF_PA_T} L ${SF_R - SF_PA_W} ${SF_PA_B} L ${SF_R} ${SF_PA_B}`;

  // Basketball court paths for ghost background
  const bcOuter = `M ${BC_L} ${BC_T} L ${BC_R} ${BC_T} L ${BC_R} ${BC_B} L ${BC_L} ${BC_B} Z M ${BC_CX} ${BC_T} L ${BC_CX} ${BC_B}`;
  const bcCircle = `M ${BC_CX} ${BC_CY - BC_CR} A ${BC_CR} ${BC_CR} 0 1 1 ${BC_CX} ${BC_CY + BC_CR} A ${BC_CR} ${BC_CR} 0 1 1 ${BC_CX} ${BC_CY - BC_CR} Z`;
  const bcKeyL   = `M ${BC_L} ${BC_KEY_T} L ${BC_L + BC_KEY_W} ${BC_KEY_T} L ${BC_L + BC_KEY_W} ${BC_KEY_B} L ${BC_L} ${BC_KEY_B}`;
  const bcKeyR   = `M ${BC_R} ${BC_KEY_T} L ${BC_R - BC_KEY_W} ${BC_KEY_T} L ${BC_R - BC_KEY_W} ${BC_KEY_B} L ${BC_R} ${BC_KEY_B}`;
  const bc3ptL   = `M ${BC_L + BC_KEY_W * 0.35} ${BC_CY - BC_3P_R * 0.74} A ${BC_3P_R} ${BC_3P_R} 0 0 1 ${BC_L + BC_KEY_W * 0.35} ${BC_CY + BC_3P_R * 0.74}`;
  const bc3ptR   = `M ${BC_R - BC_KEY_W * 0.35} ${BC_CY + BC_3P_R * 0.74} A ${BC_3P_R} ${BC_3P_R} 0 0 1 ${BC_R - BC_KEY_W * 0.35} ${BC_CY - BC_3P_R * 0.74}`;

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <LinearGradient
        colors={["#020407", "#050A10", "#080E18", "#050A10", "#020407"]}
        locations={[0, 0.15, 0.55, 0.85, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
        <Defs>
          <RadialGradient id="neb1" cx="78%" cy="14%" r="58%">
            <Stop offset="0%"   stopColor="#9333EA" stopOpacity="0.30" />
            <Stop offset="40%"  stopColor="#6D28D9" stopOpacity="0.14" />
            <Stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="neb2" cx="12%" cy="46%" r="52%">
            <Stop offset="0%"   stopColor="#2563EB" stopOpacity="0.22" />
            <Stop offset="50%"  stopColor="#1E3A8A" stopOpacity="0.08" />
            <Stop offset="100%" stopColor="#1E3A8A" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="neb3" cx="52%" cy="94%" r="55%">
            <Stop offset="0%"   stopColor="#0891B2" stopOpacity="0.20" />
            <Stop offset="55%"  stopColor="#0E7490" stopOpacity="0.06" />
            <Stop offset="100%" stopColor="#0E7490" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="neb4" cx="42%" cy="3%" r="38%">
            <Stop offset="0%"   stopColor="#DB2777" stopOpacity="0.12" />
            <Stop offset="100%" stopColor="#9D174D" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="neb5" cx="50%" cy="38%" r="28%">
            <Stop offset="0%"   stopColor="#B45309" stopOpacity="0.09" />
            <Stop offset="100%" stopColor="#B45309" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Rect x={0} y={0} width={W} height={H} fill="url(#neb1)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb2)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb3)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb4)" />
        <Rect x={0} y={0} width={W} height={H} fill="url(#neb5)" />

        {/* Soccer field ghost lines */}
        <Path d={sfOuter}  fill="none" stroke={BLUE} strokeWidth={1.4} opacity={0.22} />
        <Path d={sfCircle} fill="none" stroke={BLUE} strokeWidth={1.4} opacity={0.22} />
        <Path d={sfLeft}   fill="none" stroke={BLUE} strokeWidth={1.4} opacity={0.22} />
        <Path d={sfRight}  fill="none" stroke={BLUE} strokeWidth={1.4} opacity={0.22} />

        {/* Basketball court ghost lines */}
        <Path d={bcOuter}  fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.22} />
        <Path d={bcCircle} fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.22} />
        <Path d={bcKeyL}   fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.22} />
        <Path d={bcKeyR}   fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.22} />
        <Path d={bc3ptL}   fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.22} />
        <Path d={bc3ptR}   fill="none" stroke={GOLD} strokeWidth={1.4} opacity={0.22} />

        {/* Star field */}
        {STARS.map((s, i) => (
          <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.op} />
        ))}

        {/* Bright cross-sparkle stars */}
        {SPARKLES.map((sp, i) => (
          <React.Fragment key={`sp${i}`}>
            <Line x1={sp.x}     y1={sp.y - 5} x2={sp.x}     y2={sp.y + 5} stroke="#FFFFFF" strokeWidth={0.9} opacity={0.65} />
            <Line x1={sp.x - 5} y1={sp.y}     x2={sp.x + 5} y2={sp.y}     stroke="#FFFFFF" strokeWidth={0.9} opacity={0.65} />
            <Line x1={sp.x - 3} y1={sp.y - 3} x2={sp.x + 3} y2={sp.y + 3} stroke="#FFFFFF" strokeWidth={0.5} opacity={0.28} />
            <Line x1={sp.x + 3} y1={sp.y - 3} x2={sp.x - 3} y2={sp.y + 3} stroke="#FFFFFF" strokeWidth={0.5} opacity={0.28} />
            <Circle cx={sp.x} cy={sp.y} r={1.2} fill="#FFFFFF" opacity={0.90} />
          </React.Fragment>
        ))}
      </Svg>

      <LinearGradient
        colors={["rgba(0,0,0,0.76)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0.76)"]}
        locations={[0, 0.12, 0.88, 1]}
        style={StyleSheet.absoluteFillObject}
      />
    </View>
  );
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
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW * 14} fill="none"
        strokeDasharray={arr} animatedProps={props} opacity={0.04} strokeLinecap="round" />
      <AnimatedPath d={d} stroke={color} strokeWidth={coreW * 5} fill="none"
        strokeDasharray={arr} animatedProps={props} opacity={0.18} strokeLinecap="round" />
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

// ─── Glow orb ─────────────────────────────────────────────────────────────────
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
  const { user, socialLogin, register } = useAuth();
  const [consentPlatform, setConsentPlatform] = useState<SocialPlatform | null>(null);

  // Email sign-up modal state
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [emEmail, setEmEmail]       = useState("");
  const [emUsername, setEmUsername] = useState("");
  const [emPassword, setEmPassword] = useState("");
  const [emConfirm, setEmConfirm]   = useState("");
  const [emShowPw, setEmShowPw]     = useState(false);
  const [emLoading, setEmLoading]   = useState(false);
  const [emError, setEmError]       = useState("");
  const emUserRef = useRef<TextInput>(null);
  const emPwRef   = useRef<TextInput>(null);
  const emCfRef   = useRef<TextInput>(null);

  const openEmailModal = () => {
    setEmEmail(""); setEmUsername(""); setEmPassword("");
    setEmConfirm(""); setEmError(""); setEmLoading(false);
    setEmailModalVisible(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleEmailSignup = async () => {
    const e = emEmail.trim(); const u = emUsername.trim();
    const p = emPassword; const c = emConfirm;
    if (!e || !u || !p) { setEmError("Please fill in all fields."); return; }
    if (!/\S+@\S+\.\S+/.test(e)) { setEmError("Enter a valid email address."); return; }
    if (u.length < 3) { setEmError("Username must be at least 3 characters."); return; }
    if (p.length < 6) { setEmError("Password must be at least 6 characters."); return; }
    if (p !== c) { setEmError("Passwords don't match."); return; }
    setEmError(""); setEmLoading(true);
    const result = await register({ username: u, email: e, password: p, platform: "PC", favoriteGame: "FIFA 25" });
    setEmLoading(false);
    if (!result.success) { setEmError(result.error ?? "Registration failed."); return; }
    setEmailModalVisible(false);
    router.replace("/(auth)/profile-setup");
  };

  const handleSocialAllow = async (data: SocialData) => {
    setConsentPlatform(null);
    await socialLogin(data);
    router.replace("/(auth)/profile-setup");
  };

  const streamsOp = useSharedValue(1);
  const logoOp    = useSharedValue(0);
  const logoSc    = useSharedValue(0.65);
  const logoGlow  = useSharedValue(0);
  const brandOp   = useSharedValue(0);
  const brandY    = useSharedValue(22);
  const tagOp     = useSharedValue(0);
  const ctaOp     = useSharedValue(0);
  const ctaY      = useSharedValue(30);

  useEffect(() => {
    // Audio unlock attempt on mount
    if (Platform.OS === "web") {
      const unlock = () => { tryResume(); };
      window.addEventListener("click",      unlock, { once: true });
      window.addEventListener("touchstart", unlock, { once: true });
      window.addEventListener("keydown",    unlock, { once: true });
    }

    // Electric crackle / haptic when fields start drawing
    setTimeout(playElectric, 120);

    // Burst haptic / sound when fields fade
    setTimeout(playBurst, 3140);

    // Reveal fanfare / haptic when logo springs in
    setTimeout(playReveal, 3580);

    // Field lines fade at t=2980ms (original 1480 + 1500)
    streamsOp.value = withDelay(2980, withTiming(0.06, { duration: 500 }));

    // Logo springs in at t=3580ms (original 2080 + 1500)
    logoOp.value   = withDelay(3580, withTiming(1, { duration: 400 }));
    logoSc.value   = withDelay(3580, withSpring(1, { damping: 5.0, stiffness: 62, mass: 0.9 }));
    logoGlow.value = withDelay(3580, withSequence(
      withTiming(1, { duration: 300 }),
      withTiming(0.55, { duration: 700 }),
    ));

    // Brand text at t=4800ms (original 3300 + 1500)
    brandOp.value = withDelay(4800, withTiming(1, { duration: 460 }));
    brandY.value  = withDelay(4800, withTiming(0, { duration: 460, easing: Easing.out(Easing.cubic) }));
    tagOp.value   = withDelay(5400, withTiming(1, { duration: 380 }));

    // CTA at t=5880ms (original 4380 + 1500)
    ctaOp.value = withDelay(5880, withTiming(1, { duration: 540 }));
    ctaY.value  = withDelay(5880, withTiming(0, { duration: 540, easing: Easing.out(Easing.cubic) }));
  }, []);

  const streamsStyle  = useAnimatedStyle(() => ({ opacity: streamsOp.value }));
  const logoStyle     = useAnimatedStyle(() => ({ opacity: logoOp.value, transform: [{ scale: logoSc.value }] }));
  const logoGlowStyle = useAnimatedStyle(() => ({ opacity: logoGlow.value }));
  const brandStyle    = useAnimatedStyle(() => ({ opacity: brandOp.value, transform: [{ translateY: brandY.value }] }));
  const tagStyle      = useAnimatedStyle(() => ({ opacity: tagOp.value }));
  const ctaStyle      = useAnimatedStyle(() => ({ opacity: ctaOp.value, transform: [{ translateY: ctaY.value }] }));

  // ── Soccer field paths (Blue, from left) ──────────────────────────────────
  const B: StreamProps[] = [
    // P1 — outer boundary: enter from left, trace full rectangle
    {
      d: `M -20 ${SF_CY} L ${SF_L} ${SF_CY} L ${SF_L} ${SF_T} L ${SF_R} ${SF_T} L ${SF_R} ${SF_B} L ${SF_L} ${SF_B} L ${SF_L} ${SF_CY}`,
      len: Math.round(SF_W * 2 + SF_H * 2 + SF_L + 20),
      delay: 0, dur: 2200, color: BLUE, coreW: 0.75,
    },
    // P2 — center line (top to bottom)
    {
      d: `M ${SF_CX} ${SF_T} L ${SF_CX} ${SF_B}`,
      len: Math.round(SF_H),
      delay: 180, dur: 1600, color: BLUE, coreW: 0.65,
    },
    // P3 — center circle (two arcs to form a full circle)
    {
      d: `M ${SF_CX} ${SF_CY - SF_CR} A ${SF_CR} ${SF_CR} 0 1 1 ${SF_CX} ${SF_CY + SF_CR} A ${SF_CR} ${SF_CR} 0 1 1 ${SF_CX} ${SF_CY - SF_CR} Z`,
      len: Math.round(2 * Math.PI * SF_CR),
      delay: 380, dur: 1500, color: BLUE, coreW: 0.60,
    },
    // P4 — left penalty area + goal area
    {
      d: `M ${SF_L} ${SF_PA_T} L ${SF_L + SF_PA_W} ${SF_PA_T} L ${SF_L + SF_PA_W} ${SF_PA_B} L ${SF_L} ${SF_PA_B} M ${SF_L} ${SF_GA_T} L ${SF_L + SF_GA_W} ${SF_GA_T} L ${SF_L + SF_GA_W} ${SF_GA_B} L ${SF_L} ${SF_GA_B}`,
      len: Math.round(SF_PA_W * 2 + SF_PA_H + SF_GA_W * 2 + SF_GA_H),
      delay: 80, dur: 1800, color: BLUE, coreW: 0.60,
    },
    // P5 — right penalty area + goal area
    {
      d: `M ${SF_R} ${SF_PA_T} L ${SF_R - SF_PA_W} ${SF_PA_T} L ${SF_R - SF_PA_W} ${SF_PA_B} L ${SF_R} ${SF_PA_B} M ${SF_R} ${SF_GA_T} L ${SF_R - SF_GA_W} ${SF_GA_T} L ${SF_R - SF_GA_W} ${SF_GA_B} L ${SF_R} ${SF_GA_B}`,
      len: Math.round(SF_PA_W * 2 + SF_PA_H + SF_GA_W * 2 + SF_GA_H),
      delay: 140, dur: 1800, color: BLUE, coreW: 0.60,
    },
  ];

  // ── Basketball court paths (Gold, from right) ─────────────────────────────
  const G: StreamProps[] = [
    // BP1 — outer boundary: enter from right, trace full rectangle
    {
      d: `M ${W + 20} ${BC_CY} L ${BC_R} ${BC_CY} L ${BC_R} ${BC_T} L ${BC_L} ${BC_T} L ${BC_L} ${BC_B} L ${BC_R} ${BC_B} L ${BC_R} ${BC_CY}`,
      len: Math.round(BC_W * 2 + BC_H * 2 + (W - BC_R) + 20),
      delay: 20, dur: 2200, color: GOLD, coreW: 0.75,
    },
    // BP2 — half-court line + center circle
    {
      d: `M ${BC_CX} ${BC_T} L ${BC_CX} ${BC_B} M ${BC_CX} ${BC_CY - BC_CR} A ${BC_CR} ${BC_CR} 0 1 1 ${BC_CX} ${BC_CY + BC_CR} A ${BC_CR} ${BC_CR} 0 1 1 ${BC_CX} ${BC_CY - BC_CR} Z`,
      len: Math.round(BC_H + 2 * Math.PI * BC_CR),
      delay: 200, dur: 1700, color: GOLD, coreW: 0.65,
    },
    // BP3 — left key (paint) + free-throw arc
    {
      d: `M ${BC_L} ${BC_KEY_T} L ${BC_L + BC_KEY_W} ${BC_KEY_T} L ${BC_L + BC_KEY_W} ${BC_KEY_B} L ${BC_L} ${BC_KEY_B} M ${BC_L + BC_KEY_W} ${BC_CY - BC_FT_R} A ${BC_FT_R} ${BC_FT_R} 0 1 1 ${BC_L + BC_KEY_W} ${BC_CY + BC_FT_R}`,
      len: Math.round(BC_KEY_W * 2 + BC_KEY_H + Math.PI * BC_FT_R),
      delay: 80, dur: 1700, color: GOLD, coreW: 0.62,
    },
    // BP4 — right key (paint) + free-throw arc
    {
      d: `M ${BC_R} ${BC_KEY_T} L ${BC_R - BC_KEY_W} ${BC_KEY_T} L ${BC_R - BC_KEY_W} ${BC_KEY_B} L ${BC_R} ${BC_KEY_B} M ${BC_R - BC_KEY_W} ${BC_CY - BC_FT_R} A ${BC_FT_R} ${BC_FT_R} 0 1 0 ${BC_R - BC_KEY_W} ${BC_CY + BC_FT_R}`,
      len: Math.round(BC_KEY_W * 2 + BC_KEY_H + Math.PI * BC_FT_R),
      delay: 80, dur: 1700, color: GOLD, coreW: 0.62,
    },
    // BP5 — three-point arcs (large sweeping arcs from right)
    {
      d: `M ${BC_L + BC_KEY_W * 0.35} ${BC_CY - BC_3P_R * 0.74} A ${BC_3P_R} ${BC_3P_R} 0 0 1 ${BC_L + BC_KEY_W * 0.35} ${BC_CY + BC_3P_R * 0.74} M ${BC_R - BC_KEY_W * 0.35} ${BC_CY + BC_3P_R * 0.74} A ${BC_3P_R} ${BC_3P_R} 0 0 1 ${BC_R - BC_KEY_W * 0.35} ${BC_CY - BC_3P_R * 0.74}`,
      len: Math.round(Math.PI * BC_3P_R * 2),
      delay: 260, dur: 2000, color: GOLD, coreW: 0.68, opacity: 0.88,
    },
  ];

  // Burst ring (visual only, no sound)
  const burstSc = useSharedValue(0.3); const burstOp = useSharedValue(0);
  useEffect(() => {
    burstOp.value = withDelay(3140, withSequence(
      withTiming(1,   { duration: 180 }),
      withTiming(0.5, { duration: 320 }),
      withTiming(0,   { duration: 440 }),
    ));
    burstSc.value = withDelay(3140, withTiming(8, { duration: 940, easing: Easing.out(Easing.quad) }));
  }, []);
  const burstStyle = useAnimatedStyle(() => ({ opacity: burstOp.value, transform: [{ scale: burstSc.value }] }));

  return (
    <View style={styles.root}>

      {/* ── Galaxy background ── */}
      <GalaxyBG />

      {/* ── Sport field / court SVG layer ── */}
      <Animated.View style={[StyleSheet.absoluteFillObject, streamsStyle]} pointerEvents="none">
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
          <Defs>
            <RadialGradient id="fg1" cx="50%" cy="35%" r="60%">
              <Stop offset="0%"   stopColor={GOLD} stopOpacity="0.10" />
              <Stop offset="100%" stopColor={GOLD} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="fg2" cx="50%" cy="45%" r="55%">
              <Stop offset="0%"   stopColor={BLUE} stopOpacity="0.12" />
              <Stop offset="100%" stopColor={BLUE} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={W} height={H} fill="url(#fg1)" />
          <Rect x={0} y={0} width={W} height={H} fill="url(#fg2)" />
          {/* Soccer field (Blue) */}
          {B.map((s, i) => <Stream key={`b${i}`} {...s} />)}
          {/* Basketball court (Gold) */}
          {G.map((s, i) => <Stream key={`g${i}`} {...s} />)}
        </Svg>
      </Animated.View>

      {/* ── Burst ── */}
      <View style={[StyleSheet.absoluteFillObject, { alignItems: "center", justifyContent: "center" }]} pointerEvents="none">
        <Animated.View style={[styles.burst, burstStyle]} />
      </View>

      {/* ── Logo area ── */}
      <View style={styles.logoArea} pointerEvents="none">

        <Animated.View style={[styles.logoGlowHalo, logoGlowStyle]} />

        <GlowOrb delay={3400} color={GOLD}
          w={LOGO_SIZE * 0.68} h={LOGO_SIZE * 0.38}
          top={LOGO_SIZE * 0.01} />

        <GlowOrb delay={3460} color={BLUE}
          w={LOGO_SIZE * 0.58} h={LOGO_SIZE * 0.50}
          top={LOGO_SIZE * 0.36} />

        <View style={{ position: "absolute", alignItems: "center", justifyContent: "center",
          top: LOGO_SIZE * 0.18, left: 0, right: 0 }}>
          <Ring delay={3580} color={GOLD}           size={LOGO_SIZE * 0.78} />
          <Ring delay={3700} color={BLUE}           size={LOGO_SIZE * 0.78} border={1.2} />
          <Ring delay={3840} color={`${GOLD}66`}   size={LOGO_SIZE * 0.78} border={1.0} />
        </View>

        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={require("@/assets/images/playrank-logo-final.png")}
            style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View style={[styles.brandRow, brandStyle]}>
          <View>
            <Text style={[styles.brandWord, { color: "#BDD4F0" }]}>PLAY</Text>
            <LinearGradient
              colors={["transparent", "rgba(255,255,255,0.22)", "transparent"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.shimmer}
            />
          </View>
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

        {/* Google — light button */}
        <TouchableOpacity style={styles.btnGoogle} activeOpacity={0.82}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setConsentPlatform("google"); }}>
          <MaterialCommunityIcons name="google" size={20} color="#4285F4" />
          <Text style={styles.btnGoogleText}>Continue with Google</Text>
        </TouchableOpacity>

        {/* Apple */}
        <TouchableOpacity style={styles.btnDark} activeOpacity={0.82}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setConsentPlatform("apple"); }}>
          <MaterialCommunityIcons name="apple" size={21} color="#fff" />
          <Text style={styles.btnDarkText}>Continue with Apple</Text>
        </TouchableOpacity>

        {/* PlayStation */}
        <TouchableOpacity style={styles.btnDark} activeOpacity={0.82}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setConsentPlatform("playstation"); }}>
          <MaterialCommunityIcons name="sony-playstation" size={20} color="#fff" />
          <Text style={styles.btnDarkText}>Continue with PlayStation</Text>
        </TouchableOpacity>

        {/* Xbox */}
        <TouchableOpacity style={styles.btnDark} activeOpacity={0.82}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setConsentPlatform("xbox"); }}>
          <MaterialCommunityIcons name="microsoft-xbox" size={20} color="#fff" />
          <Text style={styles.btnDarkText}>Continue with Xbox</Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.orLine} />
        </View>

        {/* Sign up with Email */}
        <TouchableOpacity style={styles.btnEmail} activeOpacity={0.82}
          onPress={openEmailModal}>
          <Feather name="mail" size={18} color={BLUE} style={{ marginRight: 8 }} />
          <Text style={styles.btnEmailText}>Sign up with Email</Text>
        </TouchableOpacity>

        {/* Already have account */}
        <View style={styles.signinRow}>
          <Text style={styles.signinText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/login")} activeOpacity={0.7}>
            <Text style={styles.signinLink}>Log in</Text>
          </TouchableOpacity>
        </View>

      </Animated.View>

      <SocialConsentModal
        platform={consentPlatform}
        visible={consentPlatform !== null}
        onAllow={handleSocialAllow}
        onCancel={() => setConsentPlatform(null)}
      />

      {/* ── Email Sign-up Modal ── */}
      <Modal
        visible={emailModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEmailModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setEmailModalVisible(false)}>
          <View style={styles.emOverlay} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.emKAV}
          pointerEvents="box-none"
        >
          <View style={styles.emSheet}>
            <LinearGradient
              colors={["#111827", "#0D1117"]}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            />

            {/* Handle */}
            <View style={styles.emHandle} />

            {/* Header */}
            <View style={styles.emHeader}>
              <View style={styles.emIconWrap}>
                <Feather name="mail" size={20} color={BLUE} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.emTitle}>Create Account</Text>
                <Text style={styles.emSub}>Sign up to start ranking</Text>
              </View>
              <TouchableOpacity onPress={() => setEmailModalVisible(false)} style={styles.emClose}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Email */}
            <View style={styles.emField}>
              <Feather name="at-sign" size={16} color="#6B7280" style={styles.emFieldIcon} />
              <TextInput
                style={styles.emInput}
                placeholder="Email address"
                placeholderTextColor="#4B5563"
                value={emEmail}
                onChangeText={setEmEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => emUserRef.current?.focus()}
              />
            </View>

            {/* Username */}
            <View style={styles.emField}>
              <Feather name="user" size={16} color="#6B7280" style={styles.emFieldIcon} />
              <TextInput
                ref={emUserRef}
                style={styles.emInput}
                placeholder="Gamer tag / username"
                placeholderTextColor="#4B5563"
                value={emUsername}
                onChangeText={setEmUsername}
                autoCapitalize="none"
                returnKeyType="next"
                onSubmitEditing={() => emPwRef.current?.focus()}
              />
            </View>

            {/* Password */}
            <View style={styles.emField}>
              <Feather name="lock" size={16} color="#6B7280" style={styles.emFieldIcon} />
              <TextInput
                ref={emPwRef}
                style={[styles.emInput, { flex: 1 }]}
                placeholder="Password (min 6 chars)"
                placeholderTextColor="#4B5563"
                value={emPassword}
                onChangeText={setEmPassword}
                secureTextEntry={!emShowPw}
                autoCapitalize="none"
                returnKeyType="next"
                onSubmitEditing={() => emCfRef.current?.focus()}
              />
              <TouchableOpacity onPress={() => setEmShowPw(v => !v)} style={{ padding: 4 }}>
                <Feather name={emShowPw ? "eye-off" : "eye"} size={16} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View style={styles.emField}>
              <Feather name="lock" size={16} color="#6B7280" style={styles.emFieldIcon} />
              <TextInput
                ref={emCfRef}
                style={[styles.emInput, { flex: 1 }]}
                placeholder="Confirm password"
                placeholderTextColor="#4B5563"
                value={emConfirm}
                onChangeText={setEmConfirm}
                secureTextEntry={!emShowPw}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleEmailSignup}
              />
            </View>

            {/* Error */}
            {!!emError && (
              <View style={styles.emErrorRow}>
                <Feather name="alert-circle" size={13} color="#EF4444" />
                <Text style={styles.emErrorText}>{emError}</Text>
              </View>
            )}

            {/* Submit */}
            <TouchableOpacity
              style={[styles.emBtn, emLoading && { opacity: 0.7 }]}
              onPress={handleEmailSignup}
              activeOpacity={0.85}
              disabled={emLoading}
            >
              <LinearGradient
                colors={[BLUE, "#1D4ED8"]}
                style={StyleSheet.absoluteFillObject}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              />
              {emLoading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.emBtnText}>Create Account →</Text>
              }
            </TouchableOpacity>

            <Text style={styles.emLegal}>
              By signing up you agree to our Terms of Service and Privacy Policy.
            </Text>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  cta: {
    width: "100%",
    paddingHorizontal: 22,
    gap: 10,
    alignItems: "center",
    paddingBottom: 4,
  },

  // Google — white/light button
  btnGoogle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    height: 52,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  btnGoogleText: {
    fontFamily: "Exo2_600SemiBold",
    color: "#0F172A",
    fontSize: 15,
  },

  // Dark platform buttons (Apple, PlayStation, Xbox)
  btnDark: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    height: 52,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#161B22",
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  btnDarkText: {
    fontFamily: "Exo2_600SemiBold",
    color: "#F1F5F9",
    fontSize: 15,
  },

  // OR divider
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "100%",
    marginVertical: 2,
  },
  orLine: { flex: 1, height: 1, backgroundColor: "#1E293B" },
  orText: {
    fontFamily: "Exo2_400Regular",
    fontSize: 13,
    color: "#475569",
  },

  // Sign up with Email — outlined
  btnEmail: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "#1E3A5F",
  },
  btnEmailText: {
    fontFamily: "Exo2_600SemiBold",
    color: "#94A3B8",
    fontSize: 15,
  },

  // Already have account row
  signinRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  signinText: {
    fontFamily: "Exo2_400Regular",
    fontSize: 13,
    color: "#4B5563",
  },
  signinLink: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 13,
    color: BLUE,
  },

  // ── Email Signup Modal ────────────────────────────────────────────────────
  emOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.72)",
  },
  emKAV: {
    position: "absolute",
    left: 0, right: 0, bottom: 0,
  },
  emSheet: {
    backgroundColor: "#0D1117",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingBottom: 36,
    overflow: "hidden",
    borderTopWidth: 1,
    borderColor: "rgba(37,99,235,0.25)",
  },
  emHandle: {
    width: 38, height: 4, borderRadius: 2,
    backgroundColor: "#374151",
    alignSelf: "center",
    marginTop: 12, marginBottom: 20,
  },
  emHeader: {
    flexDirection: "row", alignItems: "center", gap: 12,
    marginBottom: 20,
  },
  emIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: "rgba(37,99,235,0.14)",
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "rgba(37,99,235,0.3)",
  },
  emTitle: {
    fontFamily: "Exo2_700Bold",
    fontSize: 18, color: "#F9FAFB", letterSpacing: 0.3,
  },
  emSub: {
    fontFamily: "Exo2_400Regular",
    fontSize: 12, color: "#6B7280", marginTop: 1,
  },
  emClose: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center", justifyContent: "center",
  },
  emField: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 12, borderWidth: 1,
    borderColor: "#1F2937",
    paddingHorizontal: 14, height: 50,
    marginBottom: 10,
  },
  emFieldIcon: { marginRight: 10 },
  emInput: {
    flex: 1,
    fontFamily: "Exo2_400Regular",
    fontSize: 15, color: "#E5E7EB",
  },
  emErrorRow: {
    flexDirection: "row", alignItems: "center", gap: 6,
    marginBottom: 10,
  },
  emErrorText: {
    fontFamily: "Exo2_400Regular",
    fontSize: 12, color: "#EF4444", flex: 1,
  },
  emBtn: {
    height: 52, borderRadius: 13,
    alignItems: "center", justifyContent: "center",
    marginTop: 4, overflow: "hidden",
  },
  emBtnText: {
    fontFamily: "Exo2_700Bold",
    fontSize: 16, color: "#fff", letterSpacing: 0.4,
  },
  emLegal: {
    fontFamily: "Exo2_400Regular",
    fontSize: 11, color: "#374151",
    textAlign: "center", marginTop: 14,
    paddingHorizontal: 10,
  },
});
