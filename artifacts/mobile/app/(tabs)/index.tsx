import { MatchCard } from "@/components/MatchCard";
import { PSRCard } from "@/components/PSRCard";
import { useAuth } from "@/context/AuthContext";
import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function getTier(psr: number): { label: string; color: string } {
  if (psr >= 2300) return { label: "CHAMPION", color: "#FFD166" };
  if (psr >= 2000) return { label: "DIAMOND", color: "#A78BFA" };
  if (psr >= 1700) return { label: "PLATINUM", color: "#67E8F9" };
  if (psr >= 1300) return { label: "GOLD", color: "#FCD34D" };
  if (psr >= 1000) return { label: "SILVER", color: "#D1D5DB" };
  return { label: "BRONZE", color: "#CD7F32" };
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getMyMatches, leaderboard, leagues } = useGame();

  const webTop = Platform.OS === "web" ? 67 : 0;

  useEffect(() => {
    if (!user) router.replace("/(auth)/welcome");
  }, [user]);

  if (!user) return null;

  const myMatches = getMyMatches(user.id);
  const myRank = leaderboard.findIndex((e) => e.userId === user.id) + 1;
  const myLeagues = leagues.filter((l) => l.memberIds.includes(user.id));
  const tier = getTier(user.psr);

  const recentMatches = myMatches.slice(0, 5);
  const streak = (() => {
    let s = 0;
    for (const m of myMatches) {
      if (m.myScore > m.opponentScore) s++;
      else break;
    }
    return s;
  })();

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + webTop + 16, paddingBottom: insets.bottom + 100 + (Platform.OS === "web" ? 34 : 0) },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
            Welcome back,
          </Text>
          <Text style={[styles.username, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
            {user.username}
          </Text>
        </View>
        <View style={[styles.rankBadge, { backgroundColor: `${tier.color}18`, borderColor: `${tier.color}40` }]}>
          <Text style={[styles.rankText, { color: tier.color, fontFamily: "Exo2_700Bold" }]}>
            {myRank > 0 ? `#${myRank}` : "UNRANKED"}
          </Text>
        </View>
      </View>

      <PSRCard psr={user.psr} wins={user.wins} losses={user.losses} username={user.username} />

      <View style={styles.quickStats}>
        <QuickStat
          label="STREAK"
          value={streak > 0 ? `${streak}W` : "—"}
          color={streak >= 3 ? "#FFD166" : streak > 0 ? "#4ADE80" : colors.mutedForeground}
          icon="zap"
          colors={colors}
        />
        <QuickStat
          label="LEAGUES"
          value={myLeagues.length.toString()}
          color={colors.primary}
          icon="shield"
          colors={colors}
        />
        <QuickStat
          label="MATCHES"
          value={(user.wins + user.losses).toString()}
          color={colors.foreground}
          icon="activity"
          colors={colors}
        />
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(tabs)/upload");
          }}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={[styles.actionBtnText, { fontFamily: "Exo2_700Bold" }]}>Upload Match</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/(tabs)/leaderboard");
          }}
          activeOpacity={0.85}
        >
          <Feather name="award" size={18} color={colors.accent} />
          <Text style={[styles.actionBtnText, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>Rankings</Text>
        </TouchableOpacity>
      </View>

      {leaderboard.length > 0 && (
        <View style={{ gap: 10 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>
              TOP PLAYERS
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/leaderboard")}>
              <Text style={[styles.seeAll, { color: colors.primary, fontFamily: "Exo2_500Medium" }]}>See all</Text>
            </TouchableOpacity>
          </View>
          {leaderboard.slice(0, 3).map((entry) => (
            <View
              key={entry.userId}
              style={[
                styles.miniPlayerRow,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.miniRank, { color: entry.rank === 1 ? "#FFD166" : entry.rank === 2 ? "#C0C0C0" : "#CD7F32", fontFamily: "Exo2_700Bold" }]}>
                {["🥇", "🥈", "🥉"][entry.rank - 1]}
              </Text>
              <Text style={[styles.miniName, { color: colors.foreground, fontFamily: "Exo2_600SemiBold" }]}>
                {entry.username}
              </Text>
              <Text style={[styles.miniPsr, { color: "#FFD166", fontFamily: "Exo2_700Bold" }]}>
                {entry.psr} PSR
              </Text>
            </View>
          ))}
        </View>
      )}

      {recentMatches.length > 0 && (
        <View style={{ gap: 10 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>
              RECENT MATCHES
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/profile")}>
              <Text style={[styles.seeAll, { color: colors.primary, fontFamily: "Exo2_500Medium" }]}>See all</Text>
            </TouchableOpacity>
          </View>
          {recentMatches.map((m) => <MatchCard key={m.id} match={m} />)}
        </View>
      )}

      {recentMatches.length === 0 && (
        <View style={[styles.emptyMatchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="upload" size={28} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "Exo2_600SemiBold" }]}>
            No matches yet
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
            Upload your first match result to start earning PSR
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/upload")}
          >
            <Text style={[styles.emptyBtnText, { fontFamily: "Exo2_700Bold" }]}>Upload Now</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

function QuickStat({ label, value, color, icon, colors }: { label: string; value: string; color: string; icon: any; colors: any }) {
  return (
    <View style={[styles.quickStatCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Feather name={icon} size={16} color={color} />
      <Text style={[styles.quickStatValue, { color, fontFamily: "Exo2_700Bold" }]}>{value}</Text>
      <Text style={[styles.quickStatLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 16 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  greeting: { fontSize: 13 },
  username: { fontSize: 22, letterSpacing: 0.5 },
  rankBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  rankText: { fontSize: 15 },
  quickStats: { flexDirection: "row", gap: 10 },
  quickStatCard: { flex: 1, alignItems: "center", padding: 14, borderRadius: 12, borderWidth: 1, gap: 4 },
  quickStatValue: { fontSize: 18 },
  quickStatLabel: { fontSize: 10, letterSpacing: 1 },
  actionsRow: { flexDirection: "row", gap: 10 },
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 48, borderRadius: 12 },
  actionBtnText: { fontSize: 14, color: "#fff" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 13, letterSpacing: 1.5 },
  seeAll: { fontSize: 13 },
  miniPlayerRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 10, borderWidth: 1 },
  miniRank: { fontSize: 18, width: 30, textAlign: "center" },
  miniName: { flex: 1, fontSize: 14 },
  miniPsr: { fontSize: 14 },
  emptyMatchBox: { borderRadius: 16, borderWidth: 1, padding: 28, alignItems: "center", gap: 10 },
  emptyTitle: { fontSize: 17 },
  emptyText: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  emptyBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, marginTop: 6 },
  emptyBtnText: { color: "#fff", fontSize: 14 },
});
