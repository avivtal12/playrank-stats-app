import { Feather } from "@expo/vector-icons";
import * as AuthSession from "expo-auth-session";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";

WebBrowser.maybeCompleteAuthSession();

const { width: W, height: H } = Dimensions.get("window");
const BLUE = "#2563EB";
const GOLD = "#FFD166";
const BG   = "#0D1117";
const FB   = "#1877F2";

const FB_APP_ID  = process.env.EXPO_PUBLIC_FACEBOOK_APP_ID  ?? "";
const API_BASE   = process.env.EXPO_PUBLIC_API_BASE_URL     ?? "";

const FB_DISCOVERY: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: "https://www.facebook.com/v20.0/dialog/oauth",
};

function FacebookIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="white">
      <Path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.885v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </Svg>
  );
}

// Hard boundary — nothing crosses this into the center
const LEFT_MAX  = W * 0.26;
const RIGHT_MIN = W * 0.74;

export default function WelcomeScreen() {
  const insets        = useSafeAreaInsets();
  const { socialLogin } = useAuth();
  const [fbLoading, setFbLoading] = useState(false);

  // ── Build redirect URI (scheme-based for native, localhost for web) ────────
  const redirectUri = AuthSession.makeRedirectUri({ scheme: "mobile" });

  // ── Facebook OAuth request ─────────────────────────────────────────────────
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: FB_APP_ID,
      scopes: ["public_profile", "email"],
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      usePKCE: false,
    },
    FB_DISCOVERY
  );

  // ── Handle OAuth response ─────────────────────────────────────────────────
  useEffect(() => {
    if (response?.type === "success" && response.params.code) {
      handleFacebookCode(response.params.code);
    } else if (response?.type === "error") {
      setFbLoading(false);
      Alert.alert("Facebook login failed", response.error?.message ?? "Unknown error");
    } else if (response?.type === "dismiss" || response?.type === "cancel") {
      setFbLoading(false);
    }
  }, [response]);

  // ── Exchange code → token → profile via our API server ────────────────────
  const handleFacebookCode = async (code: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/facebook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, redirectUri }),
      });
      const data = await res.json() as {
        name?: string; email?: string; avatar?: string; error?: string;
      };
      if (!res.ok || data.error) {
        throw new Error(data.error ?? "Server error");
      }
      await socialLogin({
        platform: "facebook",
        name: data.name ?? "Facebook User",
        email: data.email ?? `fb_unknown@playrank.app`,
        nickname: (data.name ?? "Player").split(" ")[0],
        avatar: data.avatar,
      });
      router.replace("/(auth)/profile-setup");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed";
      Alert.alert("Facebook login failed", msg);
    } finally {
      setFbLoading(false);
    }
  };

  const handleFacebookPress = async () => {
    if (!FB_APP_ID) {
      Alert.alert(
        "Not configured",
        "Facebook App ID is not set. Add EXPO_PUBLIC_FACEBOOK_APP_ID to your environment variables."
      );
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setFbLoading(true);
    promptAsync();
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>

      {/* ══ BACKGROUND ══ */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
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
          <Ellipse cx={W/2} cy={H*0.23} rx={W*0.80} ry={H*0.28} fill="url(#gGold)" />
          <Ellipse cx={W/2} cy={H*0.43} rx={W*0.75} ry={H*0.26} fill="url(#gBlue)" />
          <Path d={`M10 ${H*0.04} L10 ${H*0.80}`}                     stroke={BLUE} strokeWidth={1.3} fill="none" opacity={0.38} />
          <Path d={`M10 ${H*0.04} L${LEFT_MAX} ${H*0.04}`}            stroke={BLUE} strokeWidth={1.3} fill="none" opacity={0.32} />
          <Path d={`M10 ${H*0.80} L${LEFT_MAX} ${H*0.80}`}            stroke={BLUE} strokeWidth={1.3} fill="none" opacity={0.30} />
          <Path d={`M10 ${H*0.47} L${LEFT_MAX*0.88} ${H*0.47}`}       stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.24} />
          <Path d={`M10 ${H*0.14} L${LEFT_MAX*0.82} ${H*0.14}`}       stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.22} />
          <Path d={`M${LEFT_MAX*0.82} ${H*0.04} L${LEFT_MAX*0.82} ${H*0.22}`} stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.20} />
          <Path d={`M10 ${H*0.22} L${LEFT_MAX*0.82} ${H*0.22}`}       stroke={BLUE} strokeWidth={0.8} fill="none" opacity={0.18} />
          <Path d={`M10 ${H*0.18} L${LEFT_MAX*0.35} ${H*0.18}`}       stroke={BLUE} strokeWidth={0.8} fill="none" opacity={0.18} />
          <Path d={`M${LEFT_MAX*0.35} ${H*0.04} L${LEFT_MAX*0.35} ${H*0.29}`} stroke={BLUE} strokeWidth={0.8} fill="none" opacity={0.16} />
          <Path d={`M10 ${H*0.29} L${LEFT_MAX*0.35} ${H*0.29}`}       stroke={BLUE} strokeWidth={0.8} fill="none" opacity={0.16} />
          <Path d={`M${LEFT_MAX*0.55} ${H*0.41} A${LEFT_MAX*0.40} ${LEFT_MAX*0.40} 0 0 1 ${LEFT_MAX*0.55} ${H*0.54}`} stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.20} />
          <Path d={`M10 ${H*0.59} L${LEFT_MAX*0.82} ${H*0.59}`}       stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.20} />
          <Path d={`M${LEFT_MAX*0.82} ${H*0.59} L${LEFT_MAX*0.82} ${H*0.73}`} stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.18} />
          <Path d={`M10 ${H*0.73} L${LEFT_MAX*0.82} ${H*0.73}`}       stroke={BLUE} strokeWidth={0.9} fill="none" opacity={0.18} />
          <Path d={`M${W-10} ${H*0.04} L${W-10} ${H*0.80}`}           stroke={GOLD} strokeWidth={1.3} fill="none" opacity={0.35} />
          <Path d={`M${RIGHT_MIN} ${H*0.04} L${W-10} ${H*0.04}`}      stroke={GOLD} strokeWidth={1.3} fill="none" opacity={0.30} />
          <Path d={`M${RIGHT_MIN} ${H*0.80} L${W-10} ${H*0.80}`}      stroke={GOLD} strokeWidth={1.3} fill="none" opacity={0.28} />
          <Path d={`M${RIGHT_MIN + (W-10-RIGHT_MIN)*0.12} ${H*0.47} L${W-10} ${H*0.47}`} stroke={GOLD} strokeWidth={0.9} fill="none" opacity={0.24} />
          <Path d={`M${RIGHT_MIN} ${H*0.16} A${(W-10-RIGHT_MIN)*0.85} ${H*0.15} 0 0 1 ${RIGHT_MIN} ${H*0.42}`} stroke={GOLD} strokeWidth={1.0} fill="none" opacity={0.24} />
          <Path d={`M${RIGHT_MIN + (W-10-RIGHT_MIN)*0.22} ${H*0.04} L${RIGHT_MIN + (W-10-RIGHT_MIN)*0.22} ${H*0.23}`} stroke={GOLD} strokeWidth={0.9} fill="none" opacity={0.18} />
          <Path d={`M${RIGHT_MIN + (W-10-RIGHT_MIN)*0.22} ${H*0.23} L${W-10} ${H*0.23}`} stroke={GOLD} strokeWidth={0.9} fill="none" opacity={0.18} />
          <Path d={`M${RIGHT_MIN + (W-10-RIGHT_MIN)*0.22} ${H*0.19} A${(W-10-RIGHT_MIN)*0.38} ${(W-10-RIGHT_MIN)*0.38} 0 0 1 ${W-10} ${H*0.19}`} stroke={GOLD} strokeWidth={0.8} fill="none" opacity={0.16} />
          <Path d={`M${RIGHT_MIN + (W-10-RIGHT_MIN)*0.45} ${H*0.41} A${(W-10-RIGHT_MIN)*0.40} ${(W-10-RIGHT_MIN)*0.40} 0 0 0 ${RIGHT_MIN + (W-10-RIGHT_MIN)*0.45} ${H*0.54}`} stroke={GOLD} strokeWidth={0.9} fill="none" opacity={0.20} />
          <Path d={`M${RIGHT_MIN} ${H*0.54} A${(W-10-RIGHT_MIN)*0.85} ${H*0.15} 0 0 0 ${RIGHT_MIN} ${H*0.76}`} stroke={GOLD} strokeWidth={1.0} fill="none" opacity={0.22} />
          <Path d={`M${RIGHT_MIN + (W-10-RIGHT_MIN)*0.22} ${H*0.60} L${W-10} ${H*0.60}`} stroke={GOLD} strokeWidth={0.9} fill="none" opacity={0.18} />
          <Path d={`M${RIGHT_MIN + (W-10-RIGHT_MIN)*0.22} ${H*0.60} L${RIGHT_MIN + (W-10-RIGHT_MIN)*0.22} ${H*0.80}`} stroke={GOLD} strokeWidth={0.9} fill="none" opacity={0.18} />
          <Path d={`M${W*0.40} ${H*0.17} Q${W*0.22} ${H*0.24} ${W*0.05} ${H*0.09}`} stroke="#FFDD44" strokeWidth={1.6} fill="none" opacity={0.28} strokeLinecap="round" />
          <Path d={`M${W*0.38} ${H*0.19} Q${W*0.15} ${H*0.34} ${W*0.04} ${H*0.44}`} stroke={GOLD} strokeWidth={1.0} fill="none" opacity={0.18} strokeLinecap="round" />
          <Path d={`M${W*0.60} ${H*0.17} Q${W*0.78} ${H*0.24} ${W*0.95} ${H*0.09}`} stroke="#FFDD44" strokeWidth={1.6} fill="none" opacity={0.28} strokeLinecap="round" />
          <Path d={`M${W*0.62} ${H*0.19} Q${W*0.85} ${H*0.34} ${W*0.96} ${H*0.44}`} stroke={GOLD} strokeWidth={1.0} fill="none" opacity={0.18} strokeLinecap="round" />
          <Circle cx={W*0.09} cy={H*0.083} r={22} fill="#182840" opacity={0.92} />
          <Circle cx={W*0.09} cy={H*0.083} r={22} stroke="#4B90F8" strokeWidth={1.2} fill="none" opacity={0.60} />
          <Circle cx={W*0.09} cy={H*0.083} r={7}  fill="#234285" opacity={0.80} />
          <Path d={`M${W*0.09} ${H*0.083-7} L${W*0.09-6} ${H*0.083+3.5} L${W*0.09+6} ${H*0.083+3.5} Z`} fill="#3B82F6" opacity={0.65} />
          <Circle cx={W*0.90} cy={H*0.755} r={27} fill="#7C2D12" opacity={0.85} />
          <Circle cx={W*0.90} cy={H*0.755} r={27} stroke="#F97316" strokeWidth={1.3} fill="none" opacity={0.55} />
          <Path d={`M${W*0.90-27} ${H*0.755} A27 27 0 0 1 ${W*0.90+27} ${H*0.755}`} stroke="#92400E" strokeWidth={1.2} fill="none" opacity={0.65} />
          <Path d={`M${W*0.90-27} ${H*0.755} A27 27 0 0 0 ${W*0.90+27} ${H*0.755}`} stroke="#92400E" strokeWidth={1.2} fill="none" opacity={0.65} />
          <Path d={`M${W*0.90} ${H*0.755-27} L${W*0.90} ${H*0.755+27}`} stroke="#92400E" strokeWidth={1.2} opacity={0.65} />
          <Circle cx={W*0.88} cy={H*0.165} r={13} fill="#7C2D12" opacity={0.50} />
          <Circle cx={W*0.88} cy={H*0.165} r={13} stroke="#F97316" strokeWidth={1} fill="none" opacity={0.38} />
          <Path d={`M${W*0.88-13} ${H*0.165} A13 13 0 0 1 ${W*0.88+13} ${H*0.165}`} stroke="#92400E" strokeWidth={1} fill="none" opacity={0.42} />
          <Path d={`M${W*0.88} ${H*0.165-13} L${W*0.88} ${H*0.165+13}`} stroke="#92400E" strokeWidth={1} opacity={0.42} />
          <Circle cx={W*0.09} cy={H*0.685} r={13} fill="#182840" opacity={0.50} />
          <Circle cx={W*0.09} cy={H*0.685} r={13} stroke="#4B90F8" strokeWidth={1} fill="none" opacity={0.38} />
          <Circle cx={W*0.09} cy={H*0.685} r={4}  fill="#234285" opacity={0.45} />
        </Svg>
      </View>

      {/* ══ LOGO SECTION ══ */}
      <View style={styles.logoSection}>
        <View style={styles.crownGlow} />
        <Image
          source={require("@/assets/images/playrank-logo-final.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.brand}>
          <Text style={{ color: "#EEF2FF" }}>PLAY</Text>
          <Text style={{ color: GOLD }}>RANK</Text>
        </Text>
        <View style={styles.tagRow}>
          <View style={styles.tagDash} />
          <Text style={styles.tagText}>EVERY MATCH COUNTS</Text>
          <View style={styles.tagDash} />
        </View>
      </View>

      {/* ══ BUTTONS ══ */}
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/(auth)/login");
          }}
          activeOpacity={0.85}
        >
          <Feather name="user" size={19} color="#fff" />
          <Text style={styles.btnPrimaryText}>SIGN IN</Text>
        </TouchableOpacity>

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

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.orLine} />
        </View>

        <TouchableOpacity
          style={[styles.btnFacebook, fbLoading && { opacity: 0.75 }]}
          onPress={handleFacebookPress}
          disabled={fbLoading || !request}
          activeOpacity={0.85}
        >
          {fbLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <FacebookIcon />
          )}
          <Text style={styles.btnFacebookText}>
            {fbLoading ? "Connecting…" : "Continue with Facebook"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ══ FOOTER ══ */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>ALL PLATFORMS. ONE RANK.</Text>
        <View style={styles.platforms}>
          {[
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  logoSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingTop: Platform.OS === "web" ? 50 : 8,
    zIndex: 1,
  },
  crownGlow: {
    position: "absolute",
    top: Platform.OS === "web" ? 30 : -5,
    width: 160,
    height: 80,
    borderRadius: 80,
    backgroundColor: "transparent",
    shadowColor: "#FFCC00",
    shadowOffset: { width: 0, height: -10 },
    shadowRadius: 55,
    shadowOpacity: 1,
  },
  logo: {
    width:  W * 0.84,
    height: W * 0.84,
    maxWidth:  375,
    maxHeight: 375,
  },
  brand: {
    fontFamily: "Exo2_800ExtraBold",
    fontSize: 44,
    letterSpacing: 5,
    marginTop: -18,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 5,
  },
  tagDash: { height: 1.5, width: 22, backgroundColor: GOLD },
  tagText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 11,
    color: GOLD,
    letterSpacing: 3,
  },
  buttons: { gap: 12, paddingBottom: 14, zIndex: 1 },
  btnPrimary: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, height: 56, borderRadius: 14, backgroundColor: BLUE,
    shadowColor: BLUE, shadowOffset: { width: 0, height: 6 },
    shadowRadius: 20, shadowOpacity: 0.55,
  },
  btnPrimaryText: {
    fontFamily: "Exo2_700Bold", color: "#fff", fontSize: 16, letterSpacing: 2,
  },
  btnSecondary: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, height: 56, borderRadius: 14,
    borderWidth: 1.5, borderColor: BLUE, backgroundColor: "transparent",
  },
  btnSecondaryText: {
    fontFamily: "Exo2_700Bold", color: BLUE, fontSize: 16, letterSpacing: 2,
  },
  orRow: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 2 },
  orLine: { flex: 1, height: 1, backgroundColor: "#1E293B" },
  orText: { fontFamily: "Exo2_400Regular", color: "#475569", fontSize: 13 },
  btnFacebook: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, height: 56, borderRadius: 14, backgroundColor: FB,
    shadowColor: FB, shadowOffset: { width: 0, height: 6 },
    shadowRadius: 18, shadowOpacity: 0.45,
  },
  btnFacebookText: {
    fontFamily: "Exo2_700Bold", color: "#fff", fontSize: 16, letterSpacing: 0.5,
  },
  footer: { alignItems: "center", gap: 10, paddingBottom: 10, zIndex: 1 },
  footerText: {
    fontFamily: "Exo2_600SemiBold", color: GOLD, fontSize: 11, letterSpacing: 2.5,
  },
  platforms: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
  },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  badgeText: { fontFamily: "Exo2_700Bold", fontSize: 10, letterSpacing: 0.5 },
});
