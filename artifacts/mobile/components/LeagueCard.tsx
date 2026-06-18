import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import type { League } from "@/context/GameContext";

const GAME_COLORS: Record<string, string> = {
  "Rocket League": "#2563EB",
  "FIFA 24": "#16A34A",
  "Call of Duty": "#DC2626",
  Valorant: "#FF4655",
  Fortnite: "#9333EA",
  "Street Fighter 6": "#EA580C",
};

interface LeagueCardProps {
  league: League;
  isMember?: boolean;
  onJoin?: () => void;
  onPress?: () => void;
}

export function LeagueCard({ league, isMember, onJoin, onPress }: LeagueCardProps) {
  const colors = useColors();
  const gameColor = GAME_COLORS[league.game] ?? colors.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      activeOpacity={0.75}
    >
      <View style={[styles.accent, { backgroundColor: gameColor }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleBlock}>
            <Text style={[styles.name, { color: colors.foreground, fontFamily: "Exo2_700Bold" }]}>
              {league.name}
            </Text>
            <View style={[styles.gameBadge, { backgroundColor: `${gameColor}20` }]}>
              <Text style={[styles.gameName, { color: gameColor, fontFamily: "Exo2_600SemiBold" }]}>
                {league.game}
              </Text>
            </View>
          </View>
          {isMember ? (
            <View style={[styles.memberBadge, { backgroundColor: "#4ADE8020" }]}>
              <Text style={[styles.memberText, { color: "#4ADE80", fontFamily: "Exo2_600SemiBold" }]}>MEMBER</Text>
            </View>
          ) : (
            <TouchableOpacity onPress={onJoin} style={[styles.joinBtn, { backgroundColor: colors.primary }]}>
              <Text style={[styles.joinText, { color: "#fff", fontFamily: "Exo2_600SemiBold" }]}>JOIN</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.desc, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]} numberOfLines={1}>
          {league.description}
        </Text>

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="users" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
              {league.memberIds.length} members
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="activity" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
              {league.matchCount} matches
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    overflow: "hidden",
  },
  accent: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: 14,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
  },
  gameBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  gameName: {
    fontSize: 11,
  },
  memberBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  memberText: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  joinBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  joinText: {
    fontSize: 12,
    letterSpacing: 0.5,
  },
  desc: {
    fontSize: 13,
  },
  meta: {
    flexDirection: "row",
    gap: 14,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
  },
});
