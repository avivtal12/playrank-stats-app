import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

const PLATFORMS = [
  { label: "PS", color: "#0070D1" },
  { label: "XBOX", color: "#107C10" },
  { label: "⊕", color: "#E4000F" },
  { label: "PC", color: "#AAAAAA" },
  { label: "✦", color: "#1B2838" },
];

export default function WelcomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
        },
      ]}
    >
      <View style={styles.logoSection}>
        <Image
          source={require("@/assets/images/playrank-logo-gen-transparent.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={[styles.brandName, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
          PLAY<Text style={{ color: colors.accent }}>RANK</Text>
        </Text>
        <View style={styles.sloganRow}>
          <View style={[styles.sloganLine, { backgroundColor: colors.accent }]} />
          <Text style={[styles.slogan, { color: colors.accent, fontFamily: "Exo2_600SemiBold" }]}>
            EVERY MATCH COUNTS
          </Text>
          <View style={[styles.sloganLine, { backgroundColor: colors.accent }]} />
        </View>
      </View>

      <View style={styles.buttonsSection}>
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/(auth)/login");
          }}
          activeOpacity={0.85}
        >
          <Feather name="user" size={18} color="#fff" />
          <Text style={[styles.primaryBtnText, { fontFamily: "Exo2_700Bold" }]}>SIGN IN</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryBtn, { borderColor: colors.primary }]}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/(auth)/register");
          }}
          activeOpacity={0.85}
        >
          <Feather name="user-plus" size={18} color={colors.primary} />
          <Text style={[styles.secondaryBtnText, { color: colors.primary, fontFamily: "Exo2_700Bold" }]}>
            REGISTER
          </Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={[styles.orLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.orText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>or</Text>
          <View style={[styles.orLine, { backgroundColor: colors.border }]} />
        </View>

        <TouchableOpacity
          style={[styles.emailBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(auth)/login");
          }}
          activeOpacity={0.85}
        >
          <Feather name="mail" size={18} color={colors.mutedForeground} />
          <Text style={[styles.emailBtnText, { color: colors.foreground, fontFamily: "Exo2_500Medium" }]}>
            Continue with Email
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerTagline, { color: colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>
          ALL PLATFORMS. ONE RANK.
        </Text>
        <View style={styles.platformRow}>
          <PlatformIcon label="PS" color="#0070D1" />
          <PlatformIcon label="XBOX" color="#107C10" />
          <PlatformIcon label="NSW" color="#E4000F" />
          <PlatformIcon label="STEAM" color="#66C0F4" />
          <PlatformIcon label="PC" color="#94A3B8" />
        </View>
      </View>
    </View>
  );
}

function PlatformIcon({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.platformBadge, { borderColor: `${color}50` }]}>
      <Text style={[styles.platformLabel, { color, fontFamily: "Exo2_700Bold" }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 28,
    paddingVertical: 20,
  },
  logoSection: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    gap: 8,
  },
  logo: {
    width: 220,
    height: 220,
  },
  brandName: {
    fontSize: 38,
    letterSpacing: 5,
    marginTop: -8,
  },
  sloganRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  sloganLine: {
    height: 1,
    width: 20,
  },
  slogan: {
    fontSize: 12,
    letterSpacing: 2.5,
  },
  buttonsSection: {
    gap: 12,
    paddingBottom: 16,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 14,
  },
  primaryBtnText: {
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
    backgroundColor: "transparent",
  },
  secondaryBtnText: {
    fontSize: 16,
    letterSpacing: 2,
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 4,
  },
  orLine: {
    flex: 1,
    height: 1,
  },
  orText: {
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
  },
  emailBtnText: {
    fontSize: 15,
  },
  footer: {
    alignItems: "center",
    gap: 12,
    paddingBottom: 8,
  },
  footerTagline: {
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
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
