import { useAuth, type Platform, type RegisterData } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform as RNPlatform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PLATFORMS: Platform[] = ["PS5", "Xbox Series X", "PC", "Switch", "PS4", "Xbox One"];
const GAMES = ["Rocket League", "FIFA 24", "Call of Duty", "Valorant", "Fortnite", "Street Fighter 6"];

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [platform, setPlatform] = useState<Platform>("PS5");
  const [favoriteGame, setFavoriteGame] = useState("Rocket League");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    setError("");
    if (!username.trim() || !email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const data: RegisterData = { username: username.trim(), email: email.trim(), password, platform, favoriteGame };
    const result = await register(data);
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Registration failed.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(auth)/profile-setup");
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={RNPlatform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>← Back</Text>
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
          CREATE ACCOUNT
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          Join the competitive ranking platform
        </Text>

        <View style={styles.form}>
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: `${colors.destructive}20`, borderColor: `${colors.destructive}40` }]}>
              <Text style={[styles.errorText, { color: colors.destructive, fontFamily: "Exo2_400Regular" }]}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>GAMERTAG</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontFamily: "Exo2_400Regular" }]}
              placeholder="YourGamertag"
              placeholderTextColor={colors.mutedForeground}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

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
              placeholder="Min 6 characters"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>PRIMARY PLATFORM</Text>
            <View style={styles.chipGrid}>
              {PLATFORMS.map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPlatform(p)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: platform === p ? colors.primary : colors.card,
                      borderColor: platform === p ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: platform === p ? "#fff" : colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>MAIN GAME</Text>
            <View style={styles.chipGrid}>
              {GAMES.map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setFavoriteGame(g)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: favoriteGame === g ? colors.primary : colors.card,
                      borderColor: favoriteGame === g ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: favoriteGame === g ? "#fff" : colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.createBtn, { backgroundColor: colors.primary }]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={[styles.createBtnText, { fontFamily: "Exo2_700Bold" }]}>CREATE ACCOUNT</Text>
            )}
          </TouchableOpacity>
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
    gap: 16,
  },
  backBtn: { paddingVertical: 4 },
  backText: { fontSize: 15 },
  title: { fontSize: 26, letterSpacing: 2, marginTop: 8 },
  subtitle: { fontSize: 14, marginTop: -8 },
  form: { gap: 18 },
  errorBox: { padding: 12, borderRadius: 10, borderWidth: 1 },
  errorText: { fontSize: 13 },
  inputGroup: { gap: 8 },
  label: { fontSize: 11, letterSpacing: 1.5 },
  input: { height: 50, borderRadius: 10, borderWidth: 1, paddingHorizontal: 16, fontSize: 15 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  chipText: { fontSize: 13 },
  createBtn: { height: 52, borderRadius: 12, justifyContent: "center", alignItems: "center", marginTop: 4 },
  createBtnText: { fontSize: 15, color: "#fff", letterSpacing: 2 },
});
