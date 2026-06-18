import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: W, height: H } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG   = "#0D1117";

// ─── Field geometry (same as splash, rendered statically at low opacity) ────
const FL = 18, FR = W - 18;
const FT = 60, FB = H * 0.73;
const FW = FR - FL, FH = FB - FT;
const FCX = W / 2, FCY = (FT + FB) / 2;

// Soccer paths
const SOC_OUTER = `M${FL} ${FT} L${FR} ${FT} L${FR} ${FB} L${FL} ${FB} Z`;
const SOC_HALF  = `M${FL} ${FCY} L${FR} ${FCY}`;
const SOC_CC_R  = FW * 0.13;
const PA_W = FW * 0.56, PA_H = FH * 0.175;
const PA_L = FCX - PA_W/2, PA_R = FCX + PA_W/2;
const SOC_PEN_T = `M${PA_L} ${FT} L${PA_L} ${FT+PA_H} L${PA_R} ${FT+PA_H} L${PA_R} ${FT}`;
const SOC_PEN_B = `M${PA_L} ${FB} L${PA_L} ${FB-PA_H} L${PA_R} ${FB-PA_H} L${PA_R} ${FB}`;
const GA_W = FW * 0.27, GA_H = FH * 0.068;
const GA_L = FCX - GA_W/2, GA_R = FCX + GA_W/2;
const SOC_GOAL_T = `M${GA_L} ${FT} L${GA_L} ${FT+GA_H} L${GA_R} ${FT+GA_H} L${GA_R} ${FT}`;
const SOC_GOAL_B = `M${GA_L} ${FB} L${GA_L} ${FB-GA_H} L${GA_R} ${FB-GA_H} L${GA_R} ${FB}`;
const ARC_R = SOC_CC_R;
const SOC_D_T = `M${FCX-ARC_R*.85} ${FT+PA_H} A${ARC_R} ${ARC_R} 0 0 1 ${FCX+ARC_R*.85} ${FT+PA_H}`;
const SOC_D_B = `M${FCX-ARC_R*.85} ${FB-PA_H} A${ARC_R} ${ARC_R} 0 0 0 ${FCX+ARC_R*.85} ${FB-PA_H}`;
const CR = 9;
const SOC_CTL = `M${FL} ${FT+CR} A${CR} ${CR} 0 0 1 ${FL+CR} ${FT}`;
const SOC_CTR = `M${FR-CR} ${FT} A${CR} ${CR} 0 0 1 ${FR} ${FT+CR}`;
const SOC_CBL = `M${FL+CR} ${FB} A${CR} ${CR} 0 0 1 ${FL} ${FB-CR}`;
const SOC_CBR = `M${FR} ${FB-CR} A${CR} ${CR} 0 0 1 ${FR-CR} ${FB}`;

// Basketball paths
const BM = 16;
const BL = FL+BM, BR = FR-BM, BT = FT+BM, BB = FB-BM;
const BW = BR-BL, BH = BB-BT;
const BSK_OUTER = `M${BL} ${BT} L${BR} ${BT} L${BR} ${BB} L${BL} ${BB} Z`;
const BSK_HALF  = `M${BL} ${FCY} L${BR} ${FCY}`;
const BSK_CC_R  = FW * 0.098;
const KEY_W = BW * 0.40, KEY_H = BH * 0.205;
const KEY_L = FCX-KEY_W/2, KEY_R = FCX+KEY_W/2;
const BSK_KEY_T = `M${KEY_L} ${BT} L${KEY_L} ${BT+KEY_H} L${KEY_R} ${BT+KEY_H} L${KEY_R} ${BT}`;
const BSK_KEY_B = `M${KEY_L} ${BB} L${KEY_L} ${BB-KEY_H} L${KEY_R} ${BB-KEY_H} L${KEY_R} ${BB}`;
const FT_R = KEY_W * 0.52;
const FT_TOP_Y = BT + KEY_H, FT_BOT_Y = BB - KEY_H;
const TPD = BH * 0.29;
const TP_T = `M${BL} ${BT+TPD*.52} A${BW*.52} ${TPD} 0 0 1 ${BR} ${BT+TPD*.52}`;
const TP_B = `M${BL} ${BB-TPD*.52} A${BW*.52} ${TPD} 0 0 0 ${BR} ${BB-TPD*.52}`;

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>

      {/* ── BACKGROUND LAYER ── */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject}>
          <Defs>
            {/* Gold glow behind crown – radial gradient centered at logo top */}
            <RadialGradient id="crownGlow" cx="50%" cy="28%" r="32%">
              <Stop offset="0%"   stopColor={GOLD}  stopOpacity="0.55" />
              <Stop offset="40%"  stopColor={GOLD}  stopOpacity="0.18" />
              <Stop offset="100%" stopColor={GOLD}  stopOpacity="0" />
            </RadialGradient>
            {/* Blue ambient glow under logo */}
            <RadialGradient id="logoBlue" cx="50%" cy="40%" r="38%">
              <Stop offset="0%"   stopColor={BLUE}  stopOpacity="0.30" />
              <Stop offset="100%" stopColor={BLUE}  stopOpacity="0" />
            </RadialGradient>
          </Defs>

          {/* Gold crown glow */}
          <Ellipse cx={FCX} cy={H * 0.27} rx={W * 0.55} ry={H * 0.18}
            fill="url(#crownGlow)" />

          {/* Blue body glow */}
          <Ellipse cx={FCX} cy={H * 0.40} rx={W * 0.62} ry={H * 0.22}
            fill="url(#logoBlue)" />

          {/* ── Ghosted soccer field lines – BLUE ── */}
          <Path d={SOC_OUTER}  stroke={BLUE} strokeWidth={1.2} fill="none" opacity={0.22} />
          <Path d={SOC_HALF}   stroke={BLUE} strokeWidth={1}   fill="none" opacity={0.18} />
          <Circle cx={FCX} cy={FCY} r={SOC_CC_R} stroke={BLUE} strokeWidth={1.2} fill="none" opacity={0.22} />
          <Path d={SOC_PEN_T}  stroke={BLUE} strokeWidth={1}   fill="none" opacity={0.16} />
          <Path d={SOC_PEN_B}  stroke={BLUE} strokeWidth={1}   fill="none" opacity={0.16} />
          <Path d={SOC_GOAL_T} stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Path d={SOC_GOAL_B} stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Path d={SOC_D_T}    stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Path d={SOC_D_B}    stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Path d={SOC_CTL}    stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Path d={SOC_CTR}    stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Path d={SOC_CBL}    stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Path d={SOC_CBR}    stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.14} />
          <Circle cx={FCX} cy={FT + FH*0.1} r={2.5} fill={`${BLUE}44`} />
          <Circle cx={FCX} cy={FB - FH*0.1} r={2.5} fill={`${BLUE}44`} />
          <Circle cx={FCX} cy={FCY} r={3} fill={`${BLUE}55`} />

          {/* ── Ghosted basketball court – GOLD ── */}
          <Path d={BSK_OUTER}  stroke={GOLD} strokeWidth={1.2} fill="none" opacity={0.20} />
          <Path d={BSK_HALF}   stroke={GOLD} strokeWidth={1}   fill="none" opacity={0.16} />
          <Circle cx={FCX} cy={FCY} r={BSK_CC_R} stroke={GOLD} strokeWidth={1.2} fill="none" opacity={0.20} />
          <Path d={BSK_KEY_T}  stroke={GOLD} strokeWidth={1}   fill="none" opacity={0.16} />
          <Path d={BSK_KEY_B}  stroke={GOLD} strokeWidth={1}   fill="none" opacity={0.16} />
          <Circle cx={FCX} cy={FT_TOP_Y} r={FT_R} stroke={GOLD} strokeWidth={1} fill="none" opacity={0.14} />
          <Circle cx={FCX} cy={FT_BOT_Y} r={FT_R} stroke={GOLD} strokeWidth={1} fill="none" opacity={0.14} />
          <Path d={TP_T}       stroke={GOLD} strokeWidth={1.2} fill="none" opacity={0.20} />
          <Path d={TP_B}       stroke={GOLD} strokeWidth={1.2} fill="none" opacity={0.20} />
          <Path d={`M${FCX-14} ${BT} L${FCX+14} ${BT}`} stroke={GOLD} strokeWidth={2} opacity={0.18} />
          <Path d={`M${FCX-14} ${BB} L${FCX+14} ${BB}`} stroke={GOLD} strokeWidth={2} opacity={0.18} />

          {/* ── Light streaks (diagonal glows) ── */}
          <Path d={`M${W*0.05} ${H*0.08} Q${W*0.35} ${H*0.22} ${FCX} ${H*0.34}`}
            stroke={GOLD} strokeWidth={1.5} fill="none" opacity={0.22} strokeLinecap="round" />
          <Path d={`M${W*0.95} ${H*0.12} Q${W*0.65} ${H*0.26} ${FCX} ${H*0.38}`}
            stroke={BLUE} strokeWidth={1.5} fill="none" opacity={0.22} strokeLinecap="round" />
          <Path d={`M${W*0.08} ${H*0.55} Q${W*0.28} ${H*0.65} ${W*0.15} ${H*0.82}`}
            stroke={BLUE} strokeWidth={1} fill="none" opacity={0.15} strokeLinecap="round" />
          <Path d={`M${W*0.92} ${H*0.60} Q${W*0.72} ${H*0.70} ${W*0.85} ${H*0.88}`}
            stroke={GOLD} strokeWidth={1} fill="none" opacity={0.15} strokeLinecap="round" />

          {/* ── Soccer ball – top left ── */}
          <SoccerBall cx={W * 0.11} cy={H * 0.115} r={22} />

          {/* ── Basketball – bottom right ── */}
          <Basketball cx={W * 0.88} cy={H * 0.72} r={26} />

          {/* ── Extra: small basketball top-right ── */}
          <Basketball cx={W * 0.87} cy={H * 0.18} r={14} opacity={0.4} />
          {/* ── Extra: small soccer ball bottom-left ── */}
          <SoccerBall cx={W * 0.12} cy={H * 0.68} r={14} opacity={0.4} />
        </Svg>
      </View>

      {/* ── LOGO SECTION ── */}
      <View style={styles.logoSection}>
        {/* Crown glow ring (native shadow, visible on device) */}
        <View style={styles.crownGlowNative} />

        <Image
          source={require("@/assets/images/playrank-logo-final.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.brandName}>
          <Text style={{ color: "#F8FAFC" }}>PLAY</Text>
          <Text style={{ color: GOLD }}>RANK</Text>
        </Text>
        <View style={styles.sloganRow}>
          <View style={[styles.sloganLine, { backgroundColor: GOLD }]} />
          <Text style={styles.slogan}>EVERY MATCH COUNTS</Text>
          <View style={[styles.sloganLine, { backgroundColor: GOLD }]} />
        </View>
      </View>

      {/* ── BUTTONS ── */}
      <View style={styles.buttonsSection}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/(auth)/login");
          }}
          activeOpacity={0.85}
        >
          <Feather name="user" size={18} color="#fff" />
          <Text style={styles.primaryBtnText}>SIGN IN</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/(auth)/register");
          }}
          activeOpacity={0.85}
        >
          <Feather name="user-plus" size={18} color={BLUE} />
          <Text style={styles.secondaryBtnText}>REGISTER</Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.orLine} />
        </View>

        <TouchableOpacity
          style={styles.emailBtn}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(auth)/login");
          }}
          activeOpacity={0.85}
        >
          <Feather name="mail" size={18} color="#64748B" />
          <Text style={styles.emailBtnText}>Continue with Email</Text>
        </TouchableOpacity>
      </View>

      {/* ── FOOTER ── */}
      <View style={styles.footer}>
        <Text style={styles.footerTagline}>ALL PLATFORMS. ONE RANK.</Text>
        <View style={styles.platformRow}>
          <PlatformIcon label="PS"    color="#0070D1" />
          <PlatformIcon label="XBOX"  color="#107C10" />
          <PlatformIcon label="NSW"   color="#E4000F" />
          <PlatformIcon label="STEAM" color="#66C0F4" />
          <PlatformIcon label="PC"    color="#94A3B8" />
        </View>
      </View>
    </View>
  );
}

// ─── SVG decorative balls ────────────────────────────────────────────────────
function SoccerBall({ cx, cy, r, opacity = 0.65 }: { cx: number; cy: number; r: number; opacity?: number }) {
  return (
    <>
      <Circle cx={cx} cy={cy} r={r} fill="#1E293B" opacity={opacity} />
      <Circle cx={cx} cy={cy} r={r} stroke="#94A3B8" strokeWidth={1} fill="none" opacity={opacity * 0.7} />
      {/* Pentagon patches approximated with lines */}
      <Circle cx={cx} cy={cy} r={r * 0.32} fill="#475569" opacity={opacity * 0.8} />
      <Line x1={cx} y1={cy - r*0.32} x2={cx - r*0.28} y2={cy + r*0.16} stroke="#475569" strokeWidth={1} opacity={opacity * 0.6} />
      <Line x1={cx} y1={cy - r*0.32} x2={cx + r*0.28} y2={cy + r*0.16} stroke="#475569" strokeWidth={1} opacity={opacity * 0.6} />
      <Line x1={cx - r*0.28} y1={cy + r*0.16} x2={cx + r*0.28} y2={cy + r*0.16} stroke="#475569" strokeWidth={1} opacity={opacity * 0.6} />
    </>
  );
}

function Basketball({ cx, cy, r, opacity = 0.65 }: { cx: number; cy: number; r: number; opacity?: number }) {
  return (
    <>
      <Circle cx={cx} cy={cy} r={r} fill="#C2440C" opacity={opacity} />
      <Circle cx={cx} cy={cy} r={r} stroke="#7C2D12" strokeWidth={1} fill="none" opacity={opacity * 0.8} />
      {/* Court lines on ball */}
      <Path d={`M${cx-r} ${cy} A${r} ${r} 0 0 1 ${cx+r} ${cy}`} stroke="#7C2D12" strokeWidth={1} fill="none" opacity={opacity * 0.7} />
      <Path d={`M${cx-r} ${cy} A${r} ${r} 0 0 0 ${cx+r} ${cy}`} stroke="#7C2D12" strokeWidth={1} fill="none" opacity={opacity * 0.7} />
      <Line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="#7C2D12" strokeWidth={1} opacity={opacity * 0.7} />
      <Path d={`M${cx-r*0.5} ${cy-r} Q${cx-r*0.9} ${cy} ${cx-r*0.5} ${cy+r}`} stroke="#7C2D12" strokeWidth={1} fill="none" opacity={opacity * 0.6} />
      <Path d={`M${cx+r*0.5} ${cy-r} Q${cx+r*0.9} ${cy} ${cx+r*0.5} ${cy+r}`} stroke="#7C2D12" strokeWidth={1} fill="none" opacity={opacity * 0.6} />
    </>
  );
}

// ─── Platform badge ──────────────────────────────────────────────────────────
function PlatformIcon({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.platformBadge, { borderColor: `${color}55` }]}>
      <Text style={[styles.platformLabel, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: "space-between",
    paddingHorizontal: 26,
    paddingBottom: 12,
  },

  // Logo
  logoSection: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    gap: 6,
    paddingTop: Platform.OS === "web" ? 50 : 10,
  },
  crownGlowNative: {
    position: "absolute",
    top: Platform.OS === "web" ? 40 : 0,
    width: 200,
    height: 120,
    borderRadius: 100,
    backgroundColor: "transparent",
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: -10 },
    shadowRadius: 60,
    shadowOpacity: 0.9,
  },
  logo: {
    width: W * 0.90,
    height: W * 0.90,
    maxWidth: 400,
    maxHeight: 400,
  },
  brandName: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 44,
    letterSpacing: 5,
    marginTop: -18,
  },
  sloganRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
  },
  sloganLine: {
    height: 1,
    width: 22,
  },
  slogan: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 11,
    color: GOLD,
    letterSpacing: 3,
  },

  // Buttons
  buttonsSection: {
    gap: 12,
    paddingBottom: 14,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 14,
    backgroundColor: BLUE,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    shadowOpacity: 0.5,
  },
  primaryBtnText: {
    fontFamily: "Exo2_700Bold",
    color: "#fff",
    fontSize: 16,
    letterSpacing: 2,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BLUE,
    backgroundColor: "transparent",
  },
  secondaryBtnText: {
    fontFamily: "Exo2_700Bold",
    color: BLUE,
    fontSize: 16,
    letterSpacing: 2,
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 2,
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
  emailBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E293B",
    backgroundColor: "#0F172A",
  },
  emailBtnText: {
    fontFamily: "Exo2_500Medium",
    color: "#CBD5E1",
    fontSize: 15,
  },

  // Footer
  footer: {
    alignItems: "center",
    gap: 10,
    paddingBottom: 6,
  },
  footerTagline: {
    fontFamily: "Exo2_500Medium",
    color: GOLD,
    fontSize: 11,
    letterSpacing: 2.5,
  },
  platformRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  platformBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  platformLabel: {
    fontFamily: "Exo2_700Bold",
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
