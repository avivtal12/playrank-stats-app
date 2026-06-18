import { useAuth } from "@/context/AuthContext";
import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const GAMES = ["Rocket League", "FIFA 24", "Call of Duty", "Valorant", "Fortnite", "Street Fighter 6"];

export default function UploadScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { uploadMatch, leagues } = useGame();
  const { user } = useAuth();

  const [game, setGame] = useState("Rocket League");
  const [leagueId, setLeagueId] = useState<string | null>(null);
  const [opponent, setOpponent] = useState("");
  const [myScore, setMyScore] = useState("");
  const [oppScore, setOppScore] = useState("");
  const [goals, setGoals] = useState("");
  const [assists, setAssists] = useState("");
  const [saves, setSaves] = useState("");
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const webTop = Platform.OS === "web" ? 67 : 0;

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setScreenshot(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    setError("");
    if (!opponent.trim()) { setError("Enter opponent gamertag."); return; }
    const ms = parseInt(myScore);
    const os = parseInt(oppScore);
    if (isNaN(ms) || isNaN(os) || ms < 0 || os < 0) { setError("Enter valid scores."); return; }

    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    await uploadMatch(
      {
        game,
        leagueId,
        opponentUsername: opponent.trim(),
        myScore: ms,
        opponentScore: os,
        myGoals: parseInt(goals) || 0,
        myAssists: parseInt(assists) || 0,
        mySaves: parseInt(saves) || 0,
        screenshotUri: screenshot,
      },
      user!
    );

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(false);
    setSuccess(true);

    setTimeout(() => {
      setSuccess(false);
      setOpponent("");
      setMyScore("");
      setOppScore("");
      setGoals("");
      setAssists("");
      setSaves("");
      setScreenshot(null);
      setLeagueId(null);
    }, 2500);
  };

  if (success) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, justifyContent: "center", alignItems: "center", gap: 16 }]}>
        <View style={[styles.successIcon, { borderColor: "#4ADE80" }]}>
          <Feather name="check" size={40} color="#4ADE80" />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>Match Submitted!</Text>
        <Text style={[styles.successSub, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>Awaiting approval from your league</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + webTop + 16, paddingBottom: insets.bottom + 100 + (Platform.OS === "web" ? 34 : 0) }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
        UPLOAD MATCH
      </Text>
      <Text style={[styles.pageSubtitle, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
        Submit your result for ranking
      </Text>

      {error ? (
        <View style={[styles.errorBox, { backgroundColor: `${colors.destructive}20`, borderColor: `${colors.destructive}40` }]}>
          <Text style={[styles.errorText, { color: colors.destructive, fontFamily: "Exo2_400Regular" }]}>{error}</Text>
        </View>
      ) : null}

      <Section title="GAME" colors={colors}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {GAMES.map((g) => (
              <TouchableOpacity
                key={g}
                onPress={() => setGame(g)}
                style={[styles.chip, { backgroundColor: game === g ? colors.primary : colors.card, borderColor: game === g ? colors.primary : colors.border }]}
              >
                <Text style={[styles.chipText, { color: game === g ? "#fff" : colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </Section>

      <Section title="LEAGUE (OPTIONAL)" colors={colors}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => setLeagueId(null)}
              style={[styles.chip, { backgroundColor: leagueId === null ? colors.primary : colors.card, borderColor: leagueId === null ? colors.primary : colors.border }]}
            >
              <Text style={[styles.chipText, { color: leagueId === null ? "#fff" : colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>None</Text>
            </TouchableOpacity>
            {leagues.map((l) => (
              <TouchableOpacity
                key={l.id}
                onPress={() => setLeagueId(l.id)}
                style={[styles.chip, { backgroundColor: leagueId === l.id ? colors.primary : colors.card, borderColor: leagueId === l.id ? colors.primary : colors.border }]}
              >
                <Text style={[styles.chipText, { color: leagueId === l.id ? "#fff" : colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>{l.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </Section>

      <Section title="OPPONENT" colors={colors}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontFamily: "Exo2_400Regular" }]}
          placeholder="Opponent gamertag"
          placeholderTextColor={colors.mutedForeground}
          value={opponent}
          onChangeText={setOpponent}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </Section>

      <Section title="SCORE" colors={colors}>
        <View style={styles.scoreRow}>
          <View style={styles.scoreBlock}>
            <Text style={[styles.scoreLabel, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>YOU</Text>
            <TextInput
              style={[styles.scoreInput, { backgroundColor: colors.card, borderColor: colors.primary, color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}
              placeholder="0"
              placeholderTextColor={colors.mutedForeground}
              value={myScore}
              onChangeText={setMyScore}
              keyboardType="numeric"
              maxLength={2}
              textAlign="center"
            />
          </View>
          <Text style={[styles.vs, { color: colors.mutedForeground, fontFamily: "Exo2_700Bold" }]}>—</Text>
          <View style={styles.scoreBlock}>
            <Text style={[styles.scoreLabel, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>THEM</Text>
            <TextInput
              style={[styles.scoreInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}
              placeholder="0"
              placeholderTextColor={colors.mutedForeground}
              value={oppScore}
              onChangeText={setOppScore}
              keyboardType="numeric"
              maxLength={2}
              textAlign="center"
            />
          </View>
        </View>
      </Section>

      <Section title="PERFORMANCE STATS" colors={colors}>
        <View style={styles.statsRow}>
          <StatInput label="GOALS" value={goals} onChange={setGoals} colors={colors} />
          <StatInput label="ASSISTS" value={assists} onChange={setAssists} colors={colors} />
          <StatInput label="SAVES" value={saves} onChange={setSaves} colors={colors} />
        </View>
      </Section>

      <Section title="SCREENSHOT (AI OCR)" colors={colors}>
        <TouchableOpacity
          onPress={pickImage}
          style={[styles.screenshotBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          {screenshot ? (
            <Image source={{ uri: screenshot }} style={styles.screenshotPreview} resizeMode="cover" />
          ) : (
            <View style={styles.screenshotPlaceholder}>
              <Feather name="camera" size={24} color={colors.mutedForeground} />
              <Text style={[styles.screenshotText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
                Tap to upload screenshot
              </Text>
              <Text style={[styles.screenshotSub, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
                AI will auto-extract your stats
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </Section>

      <TouchableOpacity
        style={[styles.submitBtn, { backgroundColor: colors.primary }]}
        onPress={handleSubmit}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={[styles.submitBtnText, { fontFamily: "Exo2_700Bold" }]}>PROCESSING...</Text>
          </View>
        ) : (
          <Text style={[styles.submitBtnText, { fontFamily: "Exo2_700Bold" }]}>SUBMIT MATCH</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

function Section({ title, children, colors }: { title: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>{title}</Text>
      {children}
    </View>
  );
}

function StatInput({ label, value, onChange, colors }: { label: string; value: string; onChange: (v: string) => void; colors: any }) {
  return (
    <View style={[styles.statInputWrap, { flex: 1 }]}>
      <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>{label}</Text>
      <TextInput
        style={[styles.statInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontFamily: "Exo2_700Bold" }]}
        placeholder="0"
        placeholderTextColor={colors.mutedForeground}
        value={value}
        onChangeText={onChange}
        keyboardType="numeric"
        maxLength={2}
        textAlign="center"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 20 },
  pageTitle: { fontSize: 24, letterSpacing: 2 },
  pageSubtitle: { fontSize: 13, marginTop: -12 },
  errorBox: { padding: 12, borderRadius: 10, borderWidth: 1 },
  errorText: { fontSize: 13 },
  sectionTitle: { fontSize: 11, letterSpacing: 1.5 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  chipText: { fontSize: 13 },
  input: { height: 50, borderRadius: 10, borderWidth: 1, paddingHorizontal: 16, fontSize: 15 },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  scoreBlock: { flex: 1, alignItems: "center", gap: 6 },
  scoreLabel: { fontSize: 11, letterSpacing: 1.5 },
  scoreInput: { width: "100%", height: 64, borderRadius: 12, borderWidth: 1.5, fontSize: 28 },
  vs: { fontSize: 22 },
  statsRow: { flexDirection: "row", gap: 10 },
  statInputWrap: { gap: 6, alignItems: "center" },
  statLabel: { fontSize: 11, letterSpacing: 1 },
  statInput: { width: "100%", height: 52, borderRadius: 10, borderWidth: 1, fontSize: 22 },
  screenshotBtn: { height: 140, borderRadius: 12, borderWidth: 1.5, borderStyle: "dashed", overflow: "hidden" },
  screenshotPlaceholder: { flex: 1, justifyContent: "center", alignItems: "center", gap: 6 },
  screenshotText: { fontSize: 14 },
  screenshotSub: { fontSize: 12 },
  screenshotPreview: { width: "100%", height: "100%" },
  submitBtn: { height: 54, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  submitBtnText: { color: "#fff", fontSize: 15, letterSpacing: 2 },
  loadingRow: { flexDirection: "row", gap: 10, alignItems: "center" },
});
