import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface PSRCardProps {
  psr: number;
  wins: number;
  losses: number;
  username: string;
}

function getTier(psr: number): { label: string; color: string; min: number; max: number } {
  if (psr >= 2300) return { label: "CHAMPION", color: "#FFD166", min: 2300, max: 2800 };
  if (psr >= 2000) return { label: "DIAMOND", color: "#A78BFA", min: 2000, max: 2300 };
  if (psr >= 1700) return { label: "PLATINUM", color: "#67E8F9", min: 1700, max: 2000 };
  if (psr >= 1300) return { label: "GOLD", color: "#FCD34D", min: 1300, max: 1700 };
  if (psr >= 1000) return { label: "SILVER", color: "#D1D5DB", min: 1000, max: 1300 };
  return { label: "BRONZE", color: "#CD7F32", min: 0, max: 1000 };
}

export function PSRCard({ psr, wins, losses, username }: PSRCardProps) {
  const colors = useColors();
  const tier = getTier(psr);
  const totalGames = wins + losses;
  const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
  const progress = Math.min(1, (psr - tier.min) / (tier.max - tier.min));

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.tierLabel, { color: tier.color }]}>{tier.label}</Text>
          <Text style={[styles.username, { color: colors.mutedForeground }]}>{username}</Text>
        </View>
        <View style={styles.psrBlock}>
          <Text style={[styles.psrValue, { color: colors.accent }]}>{psr}</Text>
          <Text style={[styles.psrLabel, { color: colors.mutedForeground }]}>PSR</Text>
        </View>
      </View>

      <View style={[styles.progressBg, { backgroundColor: colors.secondary }]}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.round(progress * 100)}%` as any, backgroundColor: tier.color },
          ]}
        />
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: "#4ADE80" }]}>{wins}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>WINS</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: "#F87171" }]}>{losses}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>LOSSES</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.foreground }]}>{winRate}%</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>WIN RATE</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  tierLabel: {
    fontSize: 13,
    fontFamily: "Exo2_700Bold",
    letterSpacing: 2,
  },
  username: {
    fontSize: 13,
    fontFamily: "Exo2_400Regular",
    marginTop: 2,
  },
  psrBlock: {
    alignItems: "flex-end",
  },
  psrValue: {
    fontSize: 36,
    fontFamily: "Exo2_800ExtraBold",
    lineHeight: 40,
  },
  psrLabel: {
    fontSize: 11,
    fontFamily: "Exo2_600SemiBold",
    letterSpacing: 2,
    marginTop: 2,
  },
  progressBg: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
    gap: 2,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Exo2_700Bold",
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Exo2_600SemiBold",
    letterSpacing: 1.5,
  },
  divider: {
    width: 1,
    height: 28,
  },
});
