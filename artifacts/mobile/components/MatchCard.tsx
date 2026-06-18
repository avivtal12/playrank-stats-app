import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import type { Match } from "@/context/GameContext";

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffH = Math.floor(diffMs / 3600000);
  if (diffH < 1) return "Just now";
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "Yesterday";
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface MatchCardProps {
  match: Match;
}

export function MatchCard({ match }: MatchCardProps) {
  const colors = useColors();
  const won = match.myScore > match.opponentScore;
  const resultColor = won ? "#4ADE80" : "#F87171";
  const resultLabel = won ? "WIN" : "LOSS";
  const psrSign = match.psrChange >= 0 ? "+" : "";
  const psrColor = match.psrChange >= 0 ? "#4ADE80" : "#F87171";

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: won ? `${resultColor}30` : `${resultColor}20`, borderLeftColor: resultColor }]}>
      <View style={styles.top}>
        <View style={styles.leftCol}>
          <Text style={[styles.resultLabel, { color: resultColor, fontFamily: "Exo2_700Bold" }]}>
            {resultLabel}
          </Text>
          <Text style={[styles.game, { color: colors.foreground, fontFamily: "Exo2_600SemiBold" }]}>
            {match.game}
          </Text>
          {match.leagueName && (
            <Text style={[styles.league, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
              {match.leagueName}
            </Text>
          )}
        </View>

        <View style={styles.scoreBlock}>
          <Text style={[styles.score, { color: colors.foreground, fontFamily: "Exo2_800ExtraBold" }]}>
            <Text style={{ color: resultColor }}>{match.myScore}</Text>
            {" — "}
            <Text>{match.opponentScore}</Text>
          </Text>
          <Text style={[styles.opponent, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
            vs {match.opponentUsername}
          </Text>
        </View>

        <View style={styles.rightCol}>
          <Text style={[styles.psrChange, { color: psrColor, fontFamily: "Exo2_700Bold" }]}>
            {psrSign}{match.psrChange}
          </Text>
          <Text style={[styles.psrLabel, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>PSR</Text>
          <Text style={[styles.time, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>
            {formatDate(match.date)}
          </Text>
        </View>
      </View>

      <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
        <StatChip label="G" value={match.myGoals} color="#FFD166" colors={colors} />
        <StatChip label="A" value={match.myAssists} color="#60A5FA" colors={colors} />
        <StatChip label="S" value={match.mySaves} color="#34D399" colors={colors} />
        <View style={[styles.statusBadge, { backgroundColor: match.status === "approved" ? "#4ADE8020" : match.status === "rejected" ? "#F8717120" : "#94A3B820" }]}>
          <Text style={[styles.statusText, { color: match.status === "approved" ? "#4ADE80" : match.status === "rejected" ? "#F87171" : "#94A3B8", fontFamily: "Exo2_600SemiBold" }]}>
            {match.status.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
}

function StatChip({ label, value, color, colors }: { label: string; value: number; color: string; colors: any }) {
  return (
    <View style={styles.statChip}>
      <Text style={[styles.statLabel, { color: color, fontFamily: "Exo2_700Bold" }]}>{value}</Text>
      <Text style={[styles.statKey, { color: colors.mutedForeground, fontFamily: "Exo2_400Regular" }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
    overflow: "hidden",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 8,
  },
  leftCol: {
    flex: 1,
    gap: 2,
  },
  resultLabel: {
    fontSize: 11,
    letterSpacing: 1.5,
  },
  game: {
    fontSize: 14,
  },
  league: {
    fontSize: 11,
  },
  scoreBlock: {
    alignItems: "center",
    flex: 1,
    gap: 2,
  },
  score: {
    fontSize: 20,
  },
  opponent: {
    fontSize: 11,
  },
  rightCol: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  psrChange: {
    fontSize: 18,
  },
  psrLabel: {
    fontSize: 10,
    letterSpacing: 1,
  },
  time: {
    fontSize: 11,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  statChip: {
    flexDirection: "row",
    gap: 3,
    alignItems: "baseline",
  },
  statLabel: {
    fontSize: 14,
  },
  statKey: {
    fontSize: 11,
  },
  statusBadge: {
    marginLeft: "auto",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
});
