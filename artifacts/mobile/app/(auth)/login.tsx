import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Login failed.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      router.replace("/(tabs)/");
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandBlock}>
          <View style={[styles.crownIcon, { borderColor: colors.accent }]}>
            <Text style={[styles.crownText, { color: colors.accent }]}>♛</Text>
          </View>
          <Text style={[styles.brandName, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
            PLAY<Text style={{ color: colors.accent }}>RANK</Text>
          </Text>
          <Text style={[styles.slogan, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
            EVERY MATCH COUNTS
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={[styles.formTitle, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>
            Sign In
          </Text>

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: `${colors.destructive}20`, borderColor: `${colors.destructive}40` }]}>
              <Text style={[styles.errorText, { color: colors.destructive, fontFamily: "Exo2_400Regular" }]}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>EMAIL</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontFamily: "Exo2_400Regular" }]}
              placeholder="gamer@email.com"
              placeholderTextColor={colors.mutedForeground}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>PASSWORD</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontFamily: "Exo2_400Regular" }]}
              placeholder="••••••••"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            style={[styles.loginBtn, { backgroundColor: colors.primary }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={[styles.loginBtnText, { fontFamily: "Exo2_700Bold" }]}>SIGN IN</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/(auth)/register")}
            style={styles.registerLink}
          >
            <Text style={[styles.registerText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
              New player?{" "}
              <Text style={{ color: colors.primary, fontFamily: "Exo2_600SemiBold" }}>
                Create account
              </Text>
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
            ALL PLATFORMS. ONE RANK.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  brandBlock: {
    alignItems: "center",
    gap: 10,
    marginBottom: 40,
  },
  crownIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFD16610",
  },
  crownText: {
    fontSize: 36,
  },
  brandName: {
    fontSize: 32,
    letterSpacing: 4,
  },
  slogan: {
    fontSize: 12,
    letterSpacing: 3,
  },
  form: {
    gap: 16,
    flex: 1,
  },
  formTitle: {
    fontSize: 22,
    marginBottom: 4,
  },
  errorBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1.5,
  },
  input: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  loginBtn: {
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  loginBtnText: {
    fontSize: 15,
    color: "#fff",
    letterSpacing: 2,
  },
  registerLink: {
    alignItems: "center",
    paddingVertical: 8,
  },
  registerText: {
    fontSize: 14,
  },
  footer: {
    alignItems: "center",
    paddingTop: 24,
  },
  footerText: {
    fontSize: 11,
    letterSpacing: 2,
  },
});
