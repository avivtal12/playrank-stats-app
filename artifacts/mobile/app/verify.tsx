import { useAuth } from "@/context/AuthContext";
import { useGame, type UploadMatchData } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BLUE = "#2563EB";
const GOLD = "#FFD166";

const GAME_ICONS: Record<string, string> = {
  "Rocket League": "⚽",
  "FIFA 24": "⚽",
  "Call of Duty": "🎯",
  Valorant: "🎯",
  Fortnite: "🏹",
  "Street Fighter 6": "🥊",
};

export default function VerifyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ matchData: string }>();
  const { uploadMatch } = useGame();
  const { user } = useAuth();

  const rawMatch: UploadMatchData = params.matchData
    ? JSON.parse(params.matchData)
    : null;

  const [myScore, setMyScore] = useState(String(rawMatch?.myScore ?? 0));
  const [oppScore, setOppScore] = useState(String(rawMatch?.opponentScore ?? 0));
  const [goals, setGoals] = useState(String(rawMatch?.myGoals ?? 0));
  const [assists, setAssists] = useState(String(rawMatch?.myAssists ?? 0));
  const [saves, setSaves] = useState(String(rawMatch?.mySaves ?? 0));
  const [submitting, setSubmitting] = useState(false);

  const webTop = Platform.OS === "web" ? 67 : 0;

  const won = parseInt(myScore) > parseInt(oppScore);
  const goalDiff = parseInt(myScore) - parseInt(oppScore);

  // Simple PSR preview calculation
  const estimatedPSR = (() => {
    const base = won ? 30 : -15;
    const gd = Math.max(-8, Math.min(8, goalDiff * 2));
    const stats = parseInt(goals) * 1.5 + parseInt(assists) * 0.8 + parseInt(saves) * 0.5;
    return Math.round(base + gd + stats);
  })();

  const handleConfirm = async () => {
    if (!user || !rawMatch) return;
    setSubmitting(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const finalMatch: UploadMatchData = {
      ...rawMatch,
      myScore: parseInt(myScore) || 0,
      opponentScore: parseInt(oppScore) || 0,
      myGoals: parseInt(goals) || 0,
      myAssists: parseInt(assists) || 0,
      mySaves: parseInt(saves) || 0,
    };

    await uploadMatch(finalMatch, user);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitting(false);

    router.replace({
      pathname: "/result",
      params: {
        psrChange: String(estimatedPSR),
        won: String(won),
        game: rawMatch.game,
        opponent: rawMatch.opponentUsername,
        myScore,
        oppScore,
      },
    });
  };

  const handleCancel = () => {
    Alert.alert("Cancel Match", "Discard this match upload?", [
      { text: "Keep", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: () => router.replace("/(tabs)/") },
    ]);
  };

  useEffect(() => {
    if (!rawMatch) {
      router.replace("/(tabs)/upload");
    }
  }, []);

  if (!rawMatch) return null;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + webTop + 20, paddingBottom: insets.bottom + 30 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.aiTag, { backgroundColor: `${BLUE}20`, borderColor: `${BLUE}40` }]}>
          <Feather name="cpu" size={12} color={BLUE} />
          <Text style={[styles.aiTagText, { color: BLUE, fontFamily: "Exo2_600SemiBold" }]}>
            AI EXTRACTED
          </Text>
        </View>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
          REVIEW MATCH DATA
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          Confirm or edit the extracted data
        </Text>
      </View>

      {/* Game info */}
      <View style={[styles.gameCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.gameRow}>
          <Text style={styles.gameIcon}>{GAME_ICONS[rawMatch.game] ?? "🎮"}</Text>
          <View>
            <Text style={[styles.gameLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>GAME</Text>
            <Text style={[styles.gameName, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>
              {rawMatch.game}
            </Text>
          </View>
          {rawMatch.leagueName && (
            <View style={[styles.leagueTag, { backgroundColor: `${BLUE}18`, borderColor: `${BLUE}30` }]}>
              <Text style={[styles.leagueTagText, { color: BLUE, fontFamily: "Exo2_500Medium" }]}>
                {rawMatch.leagueName}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Winner */}
        <View style={styles.winnerRow}>
          <View style={styles.playerCol}>
            <Text style={[styles.playerLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>YOU</Text>
            {won && <Text style={[styles.winnerBadge, { color: GOLD, fontFamily: "Exo2_700Bold" }]}>WINNER ♛</Text>}
          </View>
          <View style={styles.playerCol}>
            <Text style={[styles.playerLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
              {rawMatch.opponentUsername.toUpperCase()}
            </Text>
            {!won && <Text style={[styles.winnerBadge, { color: GOLD, fontFamily: "Exo2_700Bold" }]}>WINNER ♛</Text>}
          </View>
        </View>

        {/* Score */}
        <View style={styles.scoreRow}>
          <TextInput
            style={[styles.scoreInput, { color: won ? "#4ADE80" : "#F87171", fontFamily: "Exo2_800ExtraBold", borderColor: won ? "#4ADE8060" : "#F8717160", backgroundColor: won ? "#4ADE8010" : "#F8717110" }]}
            value={myScore}
            onChangeText={setMyScore}
            keyboardType="numeric"
            maxLength={2}
            textAlign="center"
          />
          <Text style={[styles.scoreSep, { color: colors.mutedForeground, fontFamily: "Exo2_700Bold" }]}>—</Text>
          <TextInput
            style={[styles.scoreInput, { color: !won ? "#4ADE80" : "#F87171", fontFamily: "Exo2_800ExtraBold", borderColor: !won ? "#4ADE8060" : "#F8717160", backgroundColor: !won ? "#4ADE8010" : "#F8717110" }]}
            value={oppScore}
            onChangeText={setOppScore}
            keyboardType="numeric"
            maxLength={2}
            textAlign="center"
          />
        </View>
      </View>

      {/* Performance Stats */}
      <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.statsTitle, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>
          PERFORMANCE STATS
        </Text>
        <View style={styles.statsGrid}>
          <StatEdit label="GOALS" value={goals} onChange={setGoals} color={GOLD} colors={colors} />
          <StatEdit label="ASSISTS" value={assists} onChange={setAssists} color="#60A5FA" colors={colors} />
          <StatEdit label="SAVES" value={saves} onChange={setSaves} color="#34D399" colors={colors} />
        </View>
      </View>

      {/* PSR Preview */}
      <View
        style={[
          styles.psrPreview,
          {
            backgroundColor: estimatedPSR >= 0 ? "#4ADE8010" : "#F8717110",
            borderColor: estimatedPSR >= 0 ? "#4ADE8040" : "#F8717140",
          },
        ]}
      >
        <Text style={[styles.psrPreviewLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          Estimated PSR change
        </Text>
        <Text
          style={[
            styles.psrPreviewValue,
            { color: estimatedPSR >= 0 ? "#4ADE80" : "#F87171", fontFamily: "Exo2_800ExtraBold" },
          ]}
        >
          {estimatedPSR >= 0 ? "+" : ""}{estimatedPSR} PSR
        </Text>
      </View>

      {/* Actions */}
      <TouchableOpacity
        style={[styles.confirmBtn, { backgroundColor: BLUE }]}
        onPress={handleConfirm}
        disabled={submitting}
        activeOpacity={0.85}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <>
            <Feather name="check-circle" size={18} color="#fff" />
            <Text style={[styles.confirmBtnText, { fontFamily: "Exo2_700Bold" }]}>CONFIRM MATCH</Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={handleCancel} style={styles.cancelBtn}>
        <Text style={[styles.cancelText, { color: colors.destructive, fontFamily: "Exo2_400Regular" }]}>
          Cancel Match
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function StatEdit({
  label, value, onChange, color, colors,
}: {
  label: string; value: string; onChange: (v: string) => void; color: string; colors: any;
}) {
  return (
    <View style={styles.statEditWrap}>
      <Text style={[styles.statEditLabel, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>
        {label}
      </Text>
      <TextInput
        style={[
          styles.statEditInput,
          { color, fontFamily: "Exo2_800ExtraBold", borderColor: `${color}40`, backgroundColor: `${color}10` },
        ]}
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
  scroll: { paddingHorizontal: 20, gap: 16 },
  header: { alignItems: "center", gap: 8 },
  aiTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  aiTagText: { fontSize: 11, letterSpacing: 1 },
  title: { fontSize: 22, letterSpacing: 1, textAlign: "center" },
  subtitle: { fontSize: 13 },
  gameCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 14 },
  gameRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  gameIcon: { fontSize: 28 },
  gameLabel: { fontSize: 10, letterSpacing: 1 },
  gameName: { fontSize: 16 },
  leagueTag: {
    marginLeft: "auto",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  leagueTagText: { fontSize: 11 },
  divider: { height: 1 },
  winnerRow: { flexDirection: "row", justifyContent: "space-around" },
  playerCol: { alignItems: "center", gap: 4 },
  playerLabel: { fontSize: 12, letterSpacing: 1 },
  winnerBadge: { fontSize: 12 },
  scoreRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16 },
  scoreInput: {
    width: 72,
    height: 72,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 32,
  },
  scoreSep: { fontSize: 28 },
  statsCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 14 },
  statsTitle: { fontSize: 11, letterSpacing: 1.5 },
  statsGrid: { flexDirection: "row", gap: 12 },
  statEditWrap: { flex: 1, alignItems: "center", gap: 6 },
  statEditLabel: { fontSize: 10, letterSpacing: 1 },
  statEditInput: {
    width: "100%",
    height: 56,
    borderRadius: 10,
    borderWidth: 1.5,
    fontSize: 26,
  },
  psrPreview: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    gap: 4,
  },
  psrPreviewLabel: { fontSize: 12 },
  psrPreviewValue: { fontSize: 32 },
  confirmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 54,
    borderRadius: 14,
  },
  confirmBtnText: { color: "#fff", fontSize: 15, letterSpacing: 1 },
  cancelBtn: { alignItems: "center", paddingVertical: 8 },
  cancelText: { fontSize: 14 },
});
