import { PlayerRow } from "@/components/PlayerRow";
import { useAuth } from "@/context/AuthContext";
import { useGame } from "@/context/GameContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const GAMES = ["All", "Rocket League", "FIFA 24", "Call of Duty", "Valorant", "Fortnite", "Street Fighter 6"];

export default function LeaderboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { leaderboard } = useGame();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [gameFilter, setGameFilter] = useState("All");

  const filtered = leaderboard.filter((e) => {
    const matchesSearch = e.username.toLowerCase().includes(search.toLowerCase());
    const matchesGame = gameFilter === "All" || e.favoriteGame === gameFilter;
    return matchesSearch && matchesGame;
  });

  const topThree = leaderboard.slice(0, 3);

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + webTop + 16, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
          LEADERBOARD
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          {leaderboard.length} ranked players
        </Text>
      </View>

      {topThree.length === 3 && !search && gameFilter === "All" && (
        <View style={styles.podium}>
          <PodiumCard entry={topThree[1]} place={2} colors={colors} />
          <PodiumCard entry={topThree[0]} place={1} colors={colors} />
          <PodiumCard entry={topThree[2]} place={3} colors={colors} />
        </View>
      )}

      <View style={[styles.searchRow, { paddingHorizontal: 16 }]}>
        <View style={[styles.searchInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            placeholder="Search players..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            style={[styles.searchText, { color: colors.foreground, fontFamily: "Exo2_400Regular" }]}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        horizontal
        data={GAMES}
        keyExtractor={(g) => g}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => setGameFilter(item)}
            style={[
              styles.filterChip,
              {
                backgroundColor: gameFilter === item ? colors.primary : colors.card,
                borderColor: gameFilter === item ? colors.primary : colors.border,
              },
            ]}
          >
            <Text style={[styles.filterText, { color: gameFilter === item ? "#fff" : colors.mutedForeground, fontFamily: "Exo2_500Medium" }]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(e) => e.userId}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 100 }]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <PlayerRow
            entry={item}
            isHighlighted={item.userId === user?.id}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="users" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
              No players found
            </Text>
          </View>
        }
      />
    </View>
  );
}

function PodiumCard({ entry, place, colors }: { entry: any; place: number; colors: any }) {
  const podiumColors = ["#FFD166", "#C0C0C0", "#CD7F32"];
  const color = podiumColors[place - 1];
  const heights = [90, 70, 60];
  const h = heights[place - 1];

  return (
    <View style={[styles.podiumCard, { height: h + 60 }]}>
      <Text style={[styles.podiumUsername, { color: colors.foreground, fontFamily: "Exo2_600SemiBold" }]} numberOfLines={1}>
        {entry.username}
      </Text>
      <Text style={[styles.podiumPsr, { color, fontFamily: "Exo2_700Bold" }]}>{entry.psr}</Text>
      <View style={[styles.podiumBase, { height: h, backgroundColor: `${color}20`, borderColor: `${color}40` }]}>
        <Text style={[styles.podiumPlace, { color, fontFamily: "Exo2_800ExtraBold" }]}>
          {["🥇", "🥈", "🥉"][place - 1]}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 24, letterSpacing: 2 },
  subtitle: { fontSize: 13, marginTop: 2 },
  podium: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 8,
  },
  podiumCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },
  podiumUsername: { fontSize: 12, textAlign: "center" },
  podiumPsr: { fontSize: 14 },
  podiumBase: {
    width: "100%",
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  podiumPlace: { fontSize: 24 },
  searchRow: { marginVertical: 8 },
  searchInput: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchText: { flex: 1, fontSize: 14 },
  filterRow: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 12 },
  list: { paddingHorizontal: 16 },
  empty: { alignItems: "center", gap: 12, paddingTop: 60 },
  emptyText: { fontSize: 15 },
});
