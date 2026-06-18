import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { LeaderboardEntry } from "@/context/GameContext";

const PLATFORM_ICONS: Record<string, string> = {
  PS5: "●",
  "Xbox Series X": "■",
  PC: "▲",
  Switch: "◆",
  PS4: "●",
  "Xbox One": "■",
};

const PLATFORM_COLORS: Record<string, string> = {
  PS5: "#0070D1",
  "Xbox Series X": "#107C10",
  PC: "#E8D44D",
  Switch: "#E4000F",
  PS4: "#0070D1",
  "Xbox One": "#107C10",
};

function getTierColor(psr: number): string {
  if (psr >= 2300) return "#FFD166";
  if (psr >= 2000) return "#A78BFA";
  if (psr >= 1700) return "#67E8F9";
  if (psr >= 1300) return "#FCD34D";
  if (psr >= 1000) return "#D1D5DB";
  return "#CD7F32";
}

interface PlayerRowProps {
  entry: LeaderboardEntry;
  isHighlighted?: boolean;
  onPress?: () => void;
}

export function PlayerRow({ entry, isHighlighted, onPress }: PlayerRowProps) {
  const colors = useColors();
  const tierColor = getTierColor(entry.psr);

  const rankColor =
    entry.rank === 1
      ? "#FFD166"
      : entry.rank === 2
      ? "#C0C0C0"
      : entry.rank === 3
      ? "#CD7F32"
      : colors.mutedForeground;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.row,
        {
          backgroundColor: isHighlighted ? `${colors.primary}18` : colors.card,
          borderColor: isHighlighted ? colors.primary : colors.border,
        },
      ]}
      activeOpacity={0.7}
    >
      <Text style={[styles.rank, { color: rankColor, fontFamily: "Exo2_700Bold" }]}>
        {entry.rank <= 3 ? ["🥇", "🥈", "🥉"][entry.rank - 1] : `#${entry.rank}`}
      </Text>

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.username, { color: colors.foreground, fontFamily: "Exo2_600SemiBold" }]}>
            {entry.username}
          </Text>
          <Text style={[styles.platformDot, { color: PLATFORM_COLORS[entry.platform] ?? colors.mutedForeground }]}>
            {PLATFORM_ICONS[entry.platform] ?? "●"}
          </Text>
        </View>
        <Text style={[styles.game, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          {entry.favoriteGame}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.psr, { color: tierColor, fontFamily: "Exo2_700Bold" }]}>{entry.psr}</Text>
        <Text style={[styles.record, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
          {entry.wins}W {entry.losses}L
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  rank: {
    fontSize: 15,
    width: 36,
    textAlign: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  username: {
    fontSize: 15,
  },
  platformDot: {
    fontSize: 8,
  },
  game: {
    fontSize: 12,
  },
  right: {
    alignItems: "flex-end",
    gap: 2,
  },
  psr: {
    fontSize: 18,
  },
  record: {
    fontSize: 11,
  },
});
