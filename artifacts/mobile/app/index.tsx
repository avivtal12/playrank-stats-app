import { useAuth } from "@/context/AuthContext";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Dimensions, Image, Platform, StyleSheet, Text, View } from "react-native";
import Animated, {
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const { width: W, height: H } = Dimensions.get("window");

const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG = "#0D1117";

// ── Field coordinate system ──────────────────────────────────────────────────
const MARGIN = 18;
const FL = MARGIN;
const FR = W - MARGIN;
const FT = Platform.OS === "web" ? 100 : 70;
const FB = H * 0.71;
const FW = FR - FL;
const FH = FB - FT;
const FCX = W / 2;
const FCY = (FT + FB) / 2;

// Helper: arc length along a circle
const arcLen = (r: number, deg: number) => (deg / 360) * 2 * Math.PI * r;
const circLen = (r: number) => 2 * Math.PI * r;

// ── SOCCER FIELD paths (BLUE) ────────────────────────────────────────────────
const SOC_OUTER_PATH = `M${FL} ${FT} L${FR} ${FT} L${FR} ${FB} L${FL} ${FB} Z`;
const SOC_OUTER_LEN = 2 * (FW + FH);

const SOC_HALF_PATH = `M${FL} ${FCY} L${FR} ${FCY}`;
const SOC_HALF_LEN = FW;

const SOC_CC_R = FW * 0.125;

// Penalty areas (3 sides – 4th is field boundary)
const PA_W = FW * 0.56;
const PA_H = FH * 0.172;
const PA_L = FCX - PA_W / 2;
const PA_R = FCX + PA_W / 2;
const SOC_PEN_TOP = `M${PA_L} ${FT} L${PA_L} ${FT + PA_H} L${PA_R} ${FT + PA_H} L${PA_R} ${FT}`;
const SOC_PEN_TOP_LEN = 2 * PA_H + PA_W;
const SOC_PEN_BOT = `M${PA_L} ${FB} L${PA_L} ${FB - PA_H} L${PA_R} ${FB - PA_H} L${PA_R} ${FB}`;
const SOC_PEN_BOT_LEN = SOC_PEN_TOP_LEN;

// Goal areas
const GA_W = FW * 0.27;
const GA_H = FH * 0.068;
const GA_L = FCX - GA_W / 2;
const GA_R = FCX + GA_W / 2;
const SOC_GOAL_TOP = `M${GA_L} ${FT} L${GA_L} ${FT + GA_H} L${GA_R} ${FT + GA_H} L${GA_R} ${FT}`;
const SOC_GOAL_TOP_LEN = 2 * GA_H + GA_W;
const SOC_GOAL_BOT = `M${GA_L} ${FB} L${GA_L} ${FB - GA_H} L${GA_R} ${FB - GA_H} L${GA_R} ${FB}`;
const SOC_GOAL_BOT_LEN = SOC_GOAL_TOP_LEN;

// Penalty arc (D-shape protruding from penalty area)
const PEN_ARC_R = SOC_CC_R;
const SOC_D_TOP = `M${FCX - PEN_ARC_R * 0.84} ${FT + PA_H} A${PEN_ARC_R} ${PEN_ARC_R} 0 0 1 ${FCX + PEN_ARC_R * 0.84} ${FT + PA_H}`;
const SOC_D_TOP_LEN = arcLen(PEN_ARC_R, 125);
const SOC_D_BOT = `M${FCX - PEN_ARC_R * 0.84} ${FB - PA_H} A${PEN_ARC_R} ${PEN_ARC_R} 0 0 0 ${FCX + PEN_ARC_R * 0.84} ${FB - PA_H}`;
const SOC_D_BOT_LEN = SOC_D_TOP_LEN;

// Corner arcs
const CR = 9;
const SOC_CTL = `M${FL} ${FT + CR} A${CR} ${CR} 0 0 1 ${FL + CR} ${FT}`;
const SOC_CTR = `M${FR - CR} ${FT} A${CR} ${CR} 0 0 1 ${FR} ${FT + CR}`;
const SOC_CBL = `M${FL + CR} ${FB} A${CR} ${CR} 0 0 1 ${FL} ${FB - CR}`;
const SOC_CBR = `M${FR} ${FB - CR} A${CR} ${CR} 0 0 1 ${FR - CR} ${FB}`;
const SOC_CORNER_LEN = arcLen(CR, 90);

// ── BASKETBALL COURT paths (GOLD) ────────────────────────────────────────────
const BM = 16; // inset from soccer boundary
const BL2 = FL + BM;
const BR2 = FR - BM;
const BT2 = FT + BM;
const BB2 = FB - BM;
const BW = BR2 - BL2;
const BH = BB2 - BT2;

const BSK_OUTER = `M${BL2} ${BT2} L${BR2} ${BT2} L${BR2} ${BB2} L${BL2} ${BB2} Z`;
const BSK_OUTER_LEN = 2 * (BW + BH);

const BSK_HALF = `M${BL2} ${FCY} L${BR2} ${FCY}`;
const BSK_HALF_LEN = BW;

const BSK_CC_R = FW * 0.095;

// Key (paint) areas
const KEY_W = BW * 0.40;
const KEY_H = BH * 0.205;
const KEY_L = FCX - KEY_W / 2;
const KEY_R = FCX + KEY_W / 2;
const BSK_KEY_TOP = `M${KEY_L} ${BT2} L${KEY_L} ${BT2 + KEY_H} L${KEY_R} ${BT2 + KEY_H} L${KEY_R} ${BT2}`;
const BSK_KEY_TOP_LEN = 2 * KEY_H + KEY_W;
const BSK_KEY_BOT = `M${KEY_L} ${BB2} L${KEY_L} ${BB2 - KEY_H} L${KEY_R} ${BB2 - KEY_H} L${KEY_R} ${BB2}`;
const BSK_KEY_BOT_LEN = BSK_KEY_TOP_LEN;

// Free throw circles
const FT_R = KEY_W * 0.52;
const FT_TOP_Y = BT2 + KEY_H;
const FT_BOT_Y = BB2 - KEY_H;

// 3-point arcs
const TPD = BH * 0.285; // depth from endline
const TP_TOP = `M${BL2} ${BT2 + TPD * 0.55} A${BW * 0.52} ${TPD} 0 0 1 ${BR2} ${BT2 + TPD * 0.55}`;
const TP_TOP_LEN = arcLen(BW * 0.52, 160);
const TP_BOT = `M${BL2} ${BB2 - TPD * 0.55} A${BW * 0.52} ${TPD} 0 0 0 ${BR2} ${BB2 - TPD * 0.55}`;
const TP_BOT_LEN = TP_TOP_LEN;

// Restricted area (small arc near basket)
const RST_R = KEY_W * 0.27;
const RST_TOP_CY = BT2 + KEY_H * 0.24;
const RST_BOT_CY = BB2 - KEY_H * 0.24;
const BSK_RST_TOP = `M${FCX - RST_R * 0.93} ${RST_TOP_CY} A${RST_R} ${RST_R} 0 0 1 ${FCX + RST_R * 0.93} ${RST_TOP_CY}`;
const BSK_RST_TOP_LEN = arcLen(RST_R, 155);
const BSK_RST_BOT = `M${FCX - RST_R * 0.93} ${RST_BOT_CY} A${RST_R} ${RST_R} 0 0 0 ${FCX + RST_R * 0.93} ${RST_BOT_CY}`;
const BSK_RST_BOT_LEN = BSK_RST_TOP_LEN;

// ── Animated line components ─────────────────────────────────────────────────
type LineProps = {
  d: string;
  len: number;
  delay: number;
  dur: number;
  stroke: string;
  sw?: number;
};

function FieldLine({ d, len, delay, dur, stroke, sw = 1.3 }: LineProps) {
  const offset = useSharedValue(len + 2);
  useEffect(() => {
    offset.value = withDelay(delay, withTiming(0, { duration: dur }));
  }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <AnimatedPath
      d={d}
      stroke={stroke}
      strokeWidth={sw}
      strokeLinecap="round"
      fill="none"
      strokeDasharray={`${len} ${len}`}
      animatedProps={props}
    />
  );
}

type CProps = {
  cx: number;
  cy: number;
  r: number;
  delay: number;
  dur: number;
  stroke: string;
  sw?: number;
};

function FieldCircle({ cx, cy, r, delay, dur, stroke, sw = 1.3 }: CProps) {
  const len = circLen(r);
  const offset = useSharedValue(len + 2);
  useEffect(() => {
    offset.value = withDelay(delay, withTiming(0, { duration: dur }));
  }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <AnimatedCircle
      cx={cx}
      cy={cy}
      r={r}
      stroke={stroke}
      strokeWidth={sw}
      fill="none"
      strokeDasharray={`${len} ${len}`}
      animatedProps={props}
    />
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function SplashEntry() {
  const { user, isLoading } = useAuth();
  const userRef = useRef(user);
  const loadingRef = useRef(isLoading);
  useEffect(() => {
    userRef.current = user;
    loadingRef.current = isLoading;
  }, [user, isLoading]);

  const fieldsOpacity = useSharedValue(1);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.2);
  const glowOpacity = useSharedValue(0);
  const brandOpacity = useSharedValue(0);
  const brandY = useSharedValue(20);
  const taglineOpacity = useSharedValue(0);
  const screenOpacity = useSharedValue(1);

  const navigate = () => {
    if (loadingRef.current) { setTimeout(navigate, 150); return; }
    if (userRef.current) router.replace("/(tabs)/");
    else router.replace("/(auth)/welcome");
  };

  useEffect(() => {
    // Fields fade to ghost at t=2300ms (drawing completes by ~2100ms)
    fieldsOpacity.value = withDelay(2300, withTiming(0.1, { duration: 700 }));

    // Glow appears at t=2300ms
    glowOpacity.value = withDelay(2300, withTiming(0.65, { duration: 600 }));

    // Logo scales in at t=2400ms
    logoOpacity.value = withDelay(2400, withTiming(1, { duration: 600 }));
    logoScale.value = withDelay(2400, withSpring(1, { damping: 7, stiffness: 70 }));

    // PLAYRANK at t=3200ms
    brandOpacity.value = withDelay(3200, withTiming(1, { duration: 500 }));
    brandY.value = withDelay(3200, withTiming(0, { duration: 500 }));

    // Tagline at t=3800ms
    taglineOpacity.value = withDelay(3800, withTiming(1, { duration: 400 }));

    // Fade out + navigate at t=4800ms
    screenOpacity.value = withDelay(4800, withTiming(0, { duration: 600 }, (done) => {
      if (done) runOnJS(navigate)();
    }));
  }, []);

  const screenStyle = useAnimatedStyle(() => ({ opacity: screenOpacity.value }));
  const fieldsStyle = useAnimatedStyle(() => ({ opacity: fieldsOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOpacity.value }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const brandStyle = useAnimatedStyle(() => ({
    opacity: brandOpacity.value,
    transform: [{ translateY: brandY.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));

  const SVG_H = FB + 20;

  return (
    <Animated.View style={[styles.root, screenStyle]}>
      {/* ── Field lines ── */}
      <Animated.View style={[StyleSheet.absoluteFillObject, fieldsStyle]} pointerEvents="none">
        <Svg width={W} height={SVG_H} style={{ position: "absolute", top: 0, left: 0 }}>

          {/* ─── SOCCER FIELD — BLUE ─── */}

          {/* Outer boundary */}
          <FieldLine d={SOC_OUTER_PATH} len={SOC_OUTER_LEN} delay={0} dur={1300} stroke={`${BLUE}CC`} sw={1.6} />

          {/* Halfway line */}
          <FieldLine d={SOC_HALF_PATH} len={SOC_HALF_LEN} delay={180} dur={650} stroke={`${BLUE}B0`} />

          {/* Center circle */}
          <FieldCircle cx={FCX} cy={FCY} r={SOC_CC_R} delay={320} dur={750} stroke={`${BLUE}CC`} sw={1.5} />

          {/* Penalty areas */}
          <FieldLine d={SOC_PEN_TOP} len={SOC_PEN_TOP_LEN} delay={480} dur={580} stroke={`${BLUE}99`} />
          <FieldLine d={SOC_PEN_BOT} len={SOC_PEN_BOT_LEN} delay={520} dur={580} stroke={`${BLUE}99`} />

          {/* Goal areas */}
          <FieldLine d={SOC_GOAL_TOP} len={SOC_GOAL_TOP_LEN} delay={640} dur={380} stroke={`${BLUE}80`} />
          <FieldLine d={SOC_GOAL_BOT} len={SOC_GOAL_BOT_LEN} delay={680} dur={380} stroke={`${BLUE}80`} />

          {/* Penalty arcs (D-shape) */}
          <FieldLine d={SOC_D_TOP} len={SOC_D_TOP_LEN} delay={750} dur={480} stroke={`${BLUE}80`} />
          <FieldLine d={SOC_D_BOT} len={SOC_D_BOT_LEN} delay={790} dur={480} stroke={`${BLUE}80`} />

          {/* Corner arcs */}
          <FieldLine d={SOC_CTL} len={SOC_CORNER_LEN} delay={870} dur={250} stroke={`${BLUE}80`} />
          <FieldLine d={SOC_CTR} len={SOC_CORNER_LEN} delay={890} dur={250} stroke={`${BLUE}80`} />
          <FieldLine d={SOC_CBL} len={SOC_CORNER_LEN} delay={910} dur={250} stroke={`${BLUE}80`} />
          <FieldLine d={SOC_CBR} len={SOC_CORNER_LEN} delay={930} dur={250} stroke={`${BLUE}80`} />

          {/* Penalty spots */}
          <Circle cx={FCX} cy={FT + FH * 0.1} r={2.5} fill={`${BLUE}70`} />
          <Circle cx={FCX} cy={FB - FH * 0.1} r={2.5} fill={`${BLUE}70`} />
          <Circle cx={FCX} cy={FCY} r={2.5} fill={`${BLUE}90`} />

          {/* ─── BASKETBALL COURT — GOLD ─── */}

          {/* Outer boundary */}
          <FieldLine d={BSK_OUTER} len={BSK_OUTER_LEN} delay={680} dur={1100} stroke={`${GOLD}BB`} sw={1.5} />

          {/* Half-court line */}
          <FieldLine d={BSK_HALF} len={BSK_HALF_LEN} delay={860} dur={520} stroke={`${GOLD}99`} />

          {/* Center circle */}
          <FieldCircle cx={FCX} cy={FCY} r={BSK_CC_R} delay={1000} dur={680} stroke={`${GOLD}BB`} sw={1.4} />

          {/* Keys (paint areas) */}
          <FieldLine d={BSK_KEY_TOP} len={BSK_KEY_TOP_LEN} delay={1050} dur={560} stroke={`${GOLD}99`} />
          <FieldLine d={BSK_KEY_BOT} len={BSK_KEY_BOT_LEN} delay={1100} dur={560} stroke={`${GOLD}99`} />

          {/* Free throw circles */}
          <FieldCircle cx={FCX} cy={FT_TOP_Y} r={FT_R} delay={1180} dur={620} stroke={`${GOLD}88`} />
          <FieldCircle cx={FCX} cy={FT_BOT_Y} r={FT_R} delay={1230} dur={620} stroke={`${GOLD}88`} />

          {/* 3-point arcs */}
          <FieldLine d={TP_TOP} len={TP_TOP_LEN} delay={1280} dur={720} stroke={`${GOLD}BB`} sw={1.5} />
          <FieldLine d={TP_BOT} len={TP_BOT_LEN} delay={1330} dur={720} stroke={`${GOLD}BB`} sw={1.5} />

          {/* Restricted area arcs */}
          <FieldLine d={BSK_RST_TOP} len={BSK_RST_TOP_LEN} delay={1480} dur={380} stroke={`${GOLD}77`} />
          <FieldLine d={BSK_RST_BOT} len={BSK_RST_BOT_LEN} delay={1520} dur={380} stroke={`${GOLD}77`} />

          {/* Backboard lines */}
          <Path d={`M${FCX - 14} ${BT2} L${FCX + 14} ${BT2}`} stroke={`${GOLD}77`} strokeWidth={2} />
          <Path d={`M${FCX - 14} ${BB2} L${FCX + 14} ${BB2}`} stroke={`${GOLD}77`} strokeWidth={2} />
        </Svg>
      </Animated.View>

      {/* ── Glow behind logo ── */}
      <View style={styles.logoAnchor} pointerEvents="none">
        <Animated.View style={[styles.glow, glowStyle]} />

        {/* ── Logo ── */}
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
          <Text style={[styles.brandPlay, { color: "#F8FAFC" }]}>PLAY</Text>
          <Text style={[styles.brandRank, { color: GOLD }]}>RANK</Text>
        </Animated.View>

        <Animated.View style={[styles.sloganRow, taglineStyle]}>
          <View style={[styles.sloganLine, { backgroundColor: GOLD }]} />
          <Text style={styles.sloganText}>EVERY MATCH COUNTS</Text>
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
  logoAnchor: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: `${BLUE}20`,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 60,
    shadowOpacity: 1,
  },
  logoWrap: {
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 32,
    shadowOpacity: 0.7,
  },
  logo: {
    width: 230,
    height: 230,
  },
  textSection: {
    position: "absolute",
    bottom: Platform.OS === "web" ? 90 : 60,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  brandPlay: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 44,
    letterSpacing: 5,
  },
  brandRank: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 44,
    letterSpacing: 5,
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
    fontSize: 11,
    color: GOLD,
    letterSpacing: 3,
  },
});
