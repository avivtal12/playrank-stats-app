import { MatchCard } from "@/components/MatchCard";
import { LeagueCard } from "@/components/LeagueCard";
import { PSRCard } from "@/components/PSRCard";
import { useAuth } from "@/context/AuthContext";
import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PLATFORM_ICONS: Record<string, string> = {
  PS5: "●",
  "Xbox Series X": "■",
  PC: "▲",
  Switch: "◆",
  PS4: "●",
  "Xbox One": "■",
};

function getTier(psr: number): { label: string; color: string } {
  if (psr >= 2300) return { label: "CHAMPION", color: "#FFD166" };
  if (psr >= 2000) return { label: "DIAMOND", color: "#A78BFA" };
  if (psr >= 1700) return { label: "PLATINUM", color: "#67E8F9" };
  if (psr >= 1300) return { label: "GOLD", color: "#FCD34D" };
  if (psr >= 1000) return { label: "SILVER", color: "#D1D5DB" };
  return { label: "BRONZE", color: "#CD7F32" };
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { getMyMatches, leagues, joinLeague } = useGame();
  const [activeTab, setActiveTab] = useState<"matches" | "leagues">("matches");

  const webTop = Platform.OS === "web" ? 67 : 0;

  if (!user) return null;

  const myMatches = getMyMatches(user.id);
  const myLeagues = leagues.filter((l) => l.memberIds.includes(user.id));
  const otherLeagues = leagues.filter((l) => !l.memberIds.includes(user.id));
  const tier = getTier(user.psr);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const totalGames = user.wins + user.losses;
  const winRate = totalGames > 0 ? Math.round((user.wins / totalGames) * 100) : 0;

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
        <Text style={[styles.pageTitle, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>PROFILE</Text>
        <TouchableOpacity onPress={handleLogout} style={[styles.logoutBtn, { borderColor: colors.border }]}>
          <Feather name="log-out" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatarContainer, { borderColor: tier.color }]}>
          <Text style={[styles.avatarText, { color: tier.color, fontFamily: "Exo2_800ExtraBold" }]}>
            {user.username.slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileUsername, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>
            {user.username}
          </Text>
          <View style={styles.platformRow}>
            <Text style={{ color: "#0070D1", fontSize: 8 }}>{PLATFORM_ICONS[user.platform]}</Text>
            <Text style={[styles.platformText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
              {user.platform} · {user.favoriteGame}
            </Text>
          </View>
          <View style={[styles.tierBadge, { backgroundColor: `${tier.color}20` }]}>
            <Text style={[styles.tierText, { color: tier.color, fontFamily: "Exo2_700Bold" }]}>
              {tier.label}
            </Text>
          </View>
        </View>
      </View>

      <PSRCard psr={user.psr} wins={user.wins} losses={user.losses} username={user.username} />

      <View style={[styles.statsGrid, { borderColor: colors.border }]}>
        <StatBox label="GOALS" value={user.goals} color="#FFD166" colors={colors} />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <StatBox label="ASSISTS" value={user.assists} color="#60A5FA" colors={colors} />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <StatBox label="SAVES" value={user.saves} color="#34D399" colors={colors} />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <StatBox label="MATCHES" value={totalGames} color={colors.foreground} colors={colors} />
      </View>

      <View style={[styles.tabs, { borderColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => setActiveTab("matches")}
          style={[styles.tab, { borderBottomColor: activeTab === "matches" ? colors.primary : "transparent" }]}
        >
          <Text style={[styles.tabText, { color: activeTab === "matches" ? colors.primary : colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>
            MATCHES ({myMatches.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("leagues")}
          style={[styles.tab, { borderBottomColor: activeTab === "leagues" ? colors.primary : "transparent" }]}
        >
          <Text style={[styles.tabText, { color: activeTab === "leagues" ? colors.primary : colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>
            LEAGUES ({myLeagues.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === "matches" ? (
        <View style={{ gap: 8 }}>
          {myMatches.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="inbox" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
                No matches yet. Upload your first result!
              </Text>
            </View>
          ) : (
            myMatches.slice(0, 10).map((m) => <MatchCard key={m.id} match={m} />)
          )}
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          {myLeagues.map((l) => (
            <LeagueCard key={l.id} league={l} isMember />
          ))}
          {otherLeagues.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Exo2_600SemiBold" }]}>
                DISCOVER LEAGUES
              </Text>
              {otherLeagues.map((l) => (
                <LeagueCard
                  key={l.id}
                  league={l}
                  isMember={false}
                  onJoin={() => joinLeague(l.id, user)}
                />
              ))}
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function StatBox({ label, value, color, colors }: { label: string; value: number; color: string; colors: any }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, { color, fontFamily: "Exo2_700Bold" }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 16 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pageTitle: { fontSize: 24, letterSpacing: 2 },
  logoutBtn: { padding: 10, borderRadius: 10, borderWidth: 1 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFD16615",
  },
  avatarText: { fontSize: 22 },
  profileInfo: { flex: 1, gap: 6 },
  profileUsername: { fontSize: 18 },
  platformRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  platformText: { fontSize: 13 },
  tierBadge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  tierText: { fontSize: 11, letterSpacing: 1 },
  statsGrid: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  statBox: { flex: 1, alignItems: "center", paddingVertical: 14, gap: 3 },
  statDivider: { width: 1 },
  statValue: { fontSize: 18 },
  statLabel: { fontSize: 10, letterSpacing: 1 },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
  tabText: { fontSize: 12, letterSpacing: 1 },
  sectionLabel: { fontSize: 11, letterSpacing: 1.5, marginTop: 8 },
  empty: { alignItems: "center", gap: 10, paddingTop: 30 },
  emptyText: { fontSize: 14, textAlign: "center" },
});
