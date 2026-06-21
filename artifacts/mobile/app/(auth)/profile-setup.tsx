import { useAuth, type Platform } from "@/context/AuthContext";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  type ImageSourcePropType,
  Modal,
  Platform as RNPlatform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BG      = "#0D1117";
const CARD    = "#161B22";
const BORDER  = "#1E293B";
const MUTED   = "#4B5563";
const FG      = "#E2E8F0";
const BLUE    = "#2563EB";

// ─── Data ─────────────────────────────────────────────────────────────────────
type TeamEntry = { label: string; colors: [string,string]; icon: string; logo?: ImageSourcePropType };
type League = { label: string; badge: string; color: string; teams: TeamEntry[] };

const LEAGUE_LOGOS: Record<string, ImageSourcePropType> = {
  "Premier League": require("../../assets/images/league_premier.png"),
  "LaLiga":         require("../../assets/images/league_laliga.png"),
  "Bundesliga":     require("../../assets/images/league_bundesliga.png"),
  "Serie A":        require("../../assets/images/league_serie_a.png"),
  "Ligat Ha'al":    require("../../assets/images/league_ligat.png"),
};

const LEAGUES: League[] = [
  {
    label: "Premier League", badge: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", color: "#3D0072",
    teams: [
      { label: "Arsenal",               colors: ["#EF4444", "#F1F5F9"], icon: "⚽", logo: require("../../assets/images/teams/arsenal.png") },
      { label: "Aston Villa",           colors: ["#7C1E3F", "#2563EB"], icon: "⚽", logo: require("../../assets/images/teams/aston_villa.png") },
      { label: "Bournemouth",           colors: ["#DC2626", "#1F2937"], icon: "⚽", logo: require("../../assets/images/teams/bournemouth.png") },
      { label: "Brentford",             colors: ["#DC2626", "#F1F5F9"], icon: "⚽", logo: require("../../assets/images/teams/brentford.png") },
      { label: "Brighton & Hove Albion",colors: ["#2563EB", "#F1F5F9"], icon: "⚽", logo: require("../../assets/images/teams/brighton.png") },
      { label: "Burnley",               colors: ["#7C1E3F", "#60A5FA"], icon: "⚽", logo: require("../../assets/images/teams/burnley.png") },
      { label: "Chelsea",               colors: ["#1E40AF", "#60A5FA"], icon: "⚽", logo: require("../../assets/images/teams/chelsea.png") },
      { label: "Crystal Palace",        colors: ["#DC2626", "#1D4ED8"], icon: "⚽", logo: require("../../assets/images/teams/crystal_palace.png") },
      { label: "Everton",               colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽", logo: require("../../assets/images/teams/everton.png") },
      { label: "Fulham",                colors: ["#F1F5F9", "#1F2937"], icon: "⚽", logo: require("../../assets/images/teams/fulham.png") },
      { label: "Liverpool",             colors: ["#DC2626", "#B91C1C"], icon: "⚽", logo: require("../../assets/images/teams/liverpool.png") },
      { label: "Manchester City",       colors: ["#60A5FA", "#1D4ED8"], icon: "⚽", logo: require("../../assets/images/teams/man_city.png") },
      { label: "Manchester United",     colors: ["#DC2626", "#FBBF24"], icon: "⚽", logo: require("../../assets/images/teams/man_united.png") },
      { label: "Newcastle United",      colors: ["#1F2937", "#F1F5F9"], icon: "⚽", logo: require("../../assets/images/teams/newcastle.png") },
      { label: "Nottingham Forest",     colors: ["#DC2626", "#F1F5F9"], icon: "⚽", logo: require("../../assets/images/teams/nottingham_forest.png") },
      { label: "Sunderland",            colors: ["#DC2626", "#F1F5F9"], icon: "⚽", logo: require("../../assets/images/teams/sunderland.png") },
      { label: "Tottenham Hotspur",     colors: ["#F1F5F9", "#1E3A8A"], icon: "⚽", logo: require("../../assets/images/teams/tottenham.png") },
      { label: "West Ham United",       colors: ["#7C1E3F", "#60A5FA"], icon: "⚽", logo: require("../../assets/images/teams/west_ham.png") },
      { label: "Wolverhampton",         colors: ["#FBBF24", "#1F2937"], icon: "⚽", logo: require("../../assets/images/teams/wolves.png") },
      { label: "Leeds United",          colors: ["#F1F5F9", "#1D4ED8"], icon: "⚽", logo: require("../../assets/images/teams/leeds.png") },
    ],
  },
  {
    label: "LaLiga", badge: "🇪🇸", color: "#EF4444",
    teams: [
      { label: "Real Madrid",    colors: ["#F1F5F9", "#FBBF24"], icon: "⚽" },
      { label: "Barcelona",      colors: ["#1D4ED8", "#DC2626"], icon: "⚽" },
      { label: "Atlético Madrid",colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Sevilla",        colors: ["#F1F5F9", "#DC2626"], icon: "⚽" },
      { label: "Valencia",       colors: ["#F1F5F9", "#1F2937"], icon: "⚽" },
      { label: "Villarreal",     colors: ["#FBBF24", "#1F2937"], icon: "⚽" },
      { label: "Real Sociedad",  colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽" },
      { label: "Athletic Bilbao",colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Real Betis",     colors: ["#15803D", "#F1F5F9"], icon: "⚽" },
      { label: "Girona",         colors: ["#DC2626", "#15803D"], icon: "⚽" },
      { label: "Osasuna",        colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "Getafe",         colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽" },
      { label: "Mallorca",       colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "Celta Vigo",     colors: ["#60A5FA", "#F1F5F9"], icon: "⚽" },
      { label: "Alavés",         colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽" },
      { label: "Rayo Vallecano", colors: ["#F1F5F9", "#DC2626"], icon: "⚽" },
      { label: "Espanyol",       colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽" },
      { label: "Levante",        colors: ["#1D4ED8", "#DC2626"], icon: "⚽" },
      { label: "Elche",          colors: ["#15803D", "#F1F5F9"], icon: "⚽" },
      { label: "Real Oviedo",    colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽" },
    ],
  },
  {
    label: "Bundesliga", badge: "🇩🇪", color: "#D40000",
    teams: [
      { label: "Bayern München",      colors: ["#EF4444", "#F1F5F9"], icon: "⚽" },
      { label: "Borussia Dortmund",   colors: ["#FBBF24", "#1F2937"], icon: "⚽" },
      { label: "Bayer Leverkusen",    colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "RB Leipzig",          colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "VfB Stuttgart",       colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Eintracht Frankfurt", colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "SC Freiburg",         colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "VfL Wolfsburg",       colors: ["#15803D", "#F1F5F9"], icon: "⚽" },
      { label: "1. FSV Mainz 05",     colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Borussia M'gladbach", colors: ["#F1F5F9", "#15803D"], icon: "⚽" },
      { label: "1. FC Union Berlin",  colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "FC Augsburg",         colors: ["#DC2626", "#15803D"], icon: "⚽" },
      { label: "TSG Hoffenheim",      colors: ["#1D4ED8", "#60A5FA"], icon: "⚽" },
      { label: "Werder Bremen",       colors: ["#15803D", "#F1F5F9"], icon: "⚽" },
      { label: "FC St. Pauli",        colors: ["#92400E", "#F1F5F9"], icon: "⚽" },
      { label: "1. FC Köln",          colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Hamburger SV",        colors: ["#1D4ED8", "#DC2626"], icon: "⚽" },
      { label: "1. FC Heidenheim",    colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "SV Darmstadt 98",     colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽" },
      { label: "Holstein Kiel",       colors: ["#1D4ED8", "#DC2626"], icon: "⚽" },
    ],
  },
  {
    label: "Serie A", badge: "🇮🇹", color: "#1D4ED8",
    teams: [
      { label: "Juventus",    colors: ["#1F2937", "#F1F5F9"], icon: "⚽" },
      { label: "Inter",       colors: ["#1D4ED8", "#1F2937"], icon: "⚽" },
      { label: "AC Milan",    colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "Napoli",      colors: ["#60A5FA", "#F1F5F9"], icon: "⚽" },
      { label: "AS Roma",     colors: ["#DC2626", "#FBBF24"], icon: "⚽" },
      { label: "Lazio",       colors: ["#60A5FA", "#F1F5F9"], icon: "⚽" },
      { label: "Atalanta",    colors: ["#1D4ED8", "#1F2937"], icon: "⚽" },
      { label: "Fiorentina",  colors: ["#7C3AED", "#F1F5F9"], icon: "⚽" },
      { label: "Bologna",     colors: ["#DC2626", "#1D4ED8"], icon: "⚽" },
      { label: "Torino",      colors: ["#7C1E3F", "#F1F5F9"], icon: "⚽" },
      { label: "Genoa",       colors: ["#DC2626", "#1D4ED8"], icon: "⚽" },
      { label: "Udinese",     colors: ["#1F2937", "#F1F5F9"], icon: "⚽" },
      { label: "Cagliari",    colors: ["#DC2626", "#1D4ED8"], icon: "⚽" },
      { label: "Parma",       colors: ["#FBBF24", "#1D4ED8"], icon: "⚽" },
      { label: "Como",        colors: ["#1D4ED8", "#F1F5F9"], icon: "⚽" },
      { label: "Lecce",       colors: ["#DC2626", "#FBBF24"], icon: "⚽" },
      { label: "Verona",      colors: ["#1D4ED8", "#FBBF24"], icon: "⚽" },
      { label: "Sassuolo",    colors: ["#15803D", "#1F2937"], icon: "⚽" },
      { label: "Pisa",        colors: ["#1F2937", "#DC2626"], icon: "⚽" },
      { label: "Cremonese",   colors: ["#DC2626", "#9CA3AF"], icon: "⚽" },
    ],
  },
  {
    label: "Ligat Ha'al", badge: "🇮🇱", color: "#2563EB",
    teams: [
      { label: "Maccabi Tel Aviv",    colors: ["#FBBF24", "#1D4ED8"], icon: "⚽" },
      { label: "Maccabi Haifa",       colors: ["#15803D", "#F1F5F9"], icon: "⚽" },
      { label: "Hapoel Beer Sheva",   colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Beitar Jerusalem",    colors: ["#FBBF24", "#1F2937"], icon: "⚽" },
      { label: "Hapoel Haifa",        colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Maccabi Netanya",     colors: ["#FBBF24", "#1D4ED8"], icon: "⚽" },
      { label: "Bnei Sakhnin",        colors: ["#15803D", "#1F2937"], icon: "⚽" },
      { label: "Hapoel Jerusalem",    colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "Ironi Kiryat Shmona", colors: ["#15803D", "#1F2937"], icon: "⚽" },
      { label: "Ashdod",              colors: ["#DC2626", "#FBBF24"], icon: "⚽" },
      { label: "Hapoel Petah Tikva",  colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Hapoel Tel Aviv",     colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
      { label: "Bnei Reineh",         colors: ["#DC2626", "#1F2937"], icon: "⚽" },
      { label: "Hapoel Hadera",       colors: ["#DC2626", "#F1F5F9"], icon: "⚽" },
    ],
  },
];

const ALL_TEAMS = LEAGUES.flatMap((l) => l.teams);

const GAMES = [
  { label: "FC25",      icon: "⚽", color: "#16A34A", logo: require("../../assets/images/games/fc25.png") },
  { label: "FC26",      icon: "⚽", color: "#15803D", logo: require("../../assets/images/games/fc26.png") },
  { label: "FC27",      icon: "⚽", color: "#166534", logo: require("../../assets/images/games/fc27.png") },
  { label: "PES2021",   icon: "⚽", color: "#2563EB", logo: require("../../assets/images/games/pes2021.png") },
  { label: "EFOOTBALL", icon: "⚽", color: "#1D4ED8", logo: require("../../assets/images/games/efootball.png") },
  { label: "NBA 2K24",  icon: "🏀", color: "#C2410C", logo: require("../../assets/images/games/nba_2k25.png") },
  { label: "NBA 2K25",  icon: "🏀", color: "#EA580C", logo: require("../../assets/images/games/nba_2k25.png") },
  { label: "NBA 2K26",  icon: "🏀", color: "#F97316", logo: require("../../assets/images/games/nba_2k26.png") },
  { label: "NBA 2K27",  icon: "🏀", color: "#FB923C", logo: require("../../assets/images/games/nba_2k27.png") },
  { label: "NFL 25",    icon: "🏈", color: "#15803D", logo: require("../../assets/images/games/nfl.png") },
  { label: "NFL 26",    icon: "🏈", color: "#166534", logo: require("../../assets/images/games/nfl.png") },
  { label: "NFL 27",    icon: "🏈", color: "#14532D", logo: require("../../assets/images/games/nfl.png") },
];

const COUNTRIES = [
  { label: "Israel",       flag: "🇮🇱" },
  { label: "USA",          flag: "🇺🇸" },
  { label: "UK",           flag: "🇬🇧" },
  { label: "Spain",        flag: "🇪🇸" },
  { label: "Germany",      flag: "🇩🇪" },
  { label: "France",       flag: "🇫🇷" },
  { label: "Brazil",       flag: "🇧🇷" },
  { label: "Argentina",    flag: "🇦🇷" },
  { label: "Italy",        flag: "🇮🇹" },
  { label: "Portugal",     flag: "🇵🇹" },
  { label: "Netherlands",  flag: "🇳🇱" },
  { label: "Mexico",       flag: "🇲🇽" },
  { label: "Japan",        flag: "🇯🇵" },
  { label: "South Korea",  flag: "🇰🇷" },
  { label: "Australia",    flag: "🇦🇺" },
  { label: "Canada",       flag: "🇨🇦" },
  { label: "Turkey",       flag: "🇹🇷" },
  { label: "Saudi Arabia", flag: "🇸🇦" },
  { label: "UAE",          flag: "🇦🇪" },
  { label: "Egypt",        flag: "🇪🇬" },
];

const PLATFORMS = [
  { label: "PlayStation 5",   icon: "sony-playstation",  color: "#2563EB" },
  { label: "Xbox Series X/S", icon: "microsoft-xbox",    color: "#16A34A" },
  { label: "PC (Steam)",      icon: "steam",             color: "#60A5FA" },
  { label: "Nintendo Switch", icon: "nintendo-switch",   color: "#DC2626" },
  { label: "PlayStation 4",   icon: "sony-playstation",  color: "#3B82F6" },
  { label: "Xbox One",        icon: "microsoft-xbox",    color: "#15803D" },
  { label: "Mobile",          icon: "cellphone",         color: "#9333EA" },
];

// ─── Team picker modal (two-step: league → teams) ─────────────────────────────
function TeamPickerModal({
  visible, selected, onSelect, onClose,
}: {
  visible: boolean;
  selected: string;
  onSelect: (label: string) => void;
  onClose: () => void;
}) {
  const [leagueIdx, setLeagueIdx] = useState<number | null>(null);

  const league = leagueIdx !== null ? LEAGUES[leagueIdx] : null;

  const handleClose = () => { setLeagueIdx(null); onClose(); };
  const handleBack  = () => setLeagueIdx(null);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={leagueIdx !== null ? handleBack : handleClose}>
      <TouchableOpacity style={pStyles.overlay} activeOpacity={1} onPress={leagueIdx !== null ? handleBack : handleClose} />
      <View style={pStyles.sheet}>
        <View style={pStyles.sheetHandle} />

        {/* Header */}
        <View style={pStyles.sheetHeader}>
          {leagueIdx !== null ? (
            <TouchableOpacity onPress={handleBack} style={{ marginRight: 8 }}>
              <Feather name="arrow-left" size={20} color={MUTED} />
            </TouchableOpacity>
          ) : null}
          <Text style={[pStyles.sheetTitle, { flex: 1 }]}>
            {league ? league.label : "Select League"}
          </Text>
          <TouchableOpacity onPress={handleClose}>
            <Feather name="x" size={20} color={MUTED} />
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {league === null ? (
            /* ── Step 1: league list ── */
            LEAGUES.map((lg, i) => (
              <TouchableOpacity
                key={lg.label}
                style={pStyles.sheetItem}
                onPress={() => { Haptics.selectionAsync(); setLeagueIdx(i); }}
              >
                <View style={pStyles.sheetItemLeft}>
                  <View style={{
                    width: 56, height: 56,
                    borderRadius: 12,
                    backgroundColor: "#FFFFFF",
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.10,
                    shadowRadius: 3,
                    elevation: 2,
                    flexShrink: 0,
                  }}>
                    <Image
                      source={LEAGUE_LOGOS[lg.label]}
                      style={{ width: 44, height: 44 }}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={pStyles.sheetItemLabel}>{lg.label}</Text>
                </View>
                <Feather name="chevron-right" size={16} color={MUTED} />
              </TouchableOpacity>
            ))
          ) : (
            /* ── Step 2: teams in league ── */
            league.teams.map((team) => {
              const isSelected = team.label === selected;
              return (
                <TouchableOpacity
                  key={team.label}
                  style={[pStyles.sheetItem, isSelected && pStyles.sheetItemActive]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    onSelect(team.label);
                    handleClose();
                  }}
                >
                  <View style={pStyles.sheetItemLeft}>
                    {team.logo ? (
                      <View style={{
                        width: 44, height: 44,
                        borderRadius: 10,
                        backgroundColor: "#FFFFFF",
                        alignItems: "center",
                        justifyContent: "center",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.10,
                        shadowRadius: 3,
                        elevation: 2,
                        flexShrink: 0,
                      }}>
                        <Image
                          source={team.logo}
                          style={{ width: 34, height: 34 }}
                          resizeMode="contain"
                        />
                      </View>
                    ) : (
                      <View style={[pStyles.itemDot, { backgroundColor: team.colors[0] + "33" }]}>
                        <View style={{
                          width: 18, height: 18, borderRadius: 9,
                          backgroundColor: team.colors[0],
                          borderWidth: 2, borderColor: team.colors[1],
                        }} />
                      </View>
                    )}
                    <Text style={[pStyles.sheetItemLabel, isSelected && { color: BLUE }]}>
                      {team.label}
                    </Text>
                  </View>
                  {isSelected && <Feather name="check" size={16} color={BLUE} />}
                </TouchableOpacity>
              );
            })
          )}
          <View style={{ height: 32 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Picker modal ─────────────────────────────────────────────────────────────
type PickerItem = { label: string; icon?: string; flag?: string; color?: string; colors?: [string,string]; logo?: ReturnType<typeof require> };
type PickerType = "team" | "game" | "country" | "platform" | null;

function PickerModal({
  visible, title, items, selected, onSelect, onClose,
}: {
  visible: boolean;
  title: string;
  items: PickerItem[];
  selected: string;
  onSelect: (label: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={pStyles.overlay} activeOpacity={1} onPress={onClose} />
      <View style={pStyles.sheet}>
        <View style={pStyles.sheetHandle} />
        <View style={pStyles.sheetHeader}>
          <Text style={pStyles.sheetTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <Feather name="x" size={20} color={MUTED} />
          </TouchableOpacity>
        </View>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {items.map((item) => {
            const isSelected = item.label === selected;
            const dotColor = item.colors ? item.colors[0] : item.color ?? MUTED;
            return (
              <TouchableOpacity
                key={item.label}
                style={[pStyles.sheetItem, isSelected && pStyles.sheetItemActive]}
                onPress={() => { Haptics.selectionAsync(); onSelect(item.label); onClose(); }}
              >
                <View style={pStyles.sheetItemLeft}>
                  {item.flag ? (
                    <Text style={pStyles.flagEmoji}>{item.flag}</Text>
                  ) : item.logo ? (
                    <View style={[pStyles.iconBadge, { backgroundColor: "#FFFFFF" }]}>
                      <Image source={item.logo} style={{ width: 36, height: 20 }} resizeMode="contain" />
                    </View>
                  ) : item.icon && PLATFORMS.find(p => p.label === item.label) ? (
                    <View style={[pStyles.iconBadge, { backgroundColor: dotColor + "22" }]}>
                      <MaterialCommunityIcons
                        name={PLATFORMS.find(p => p.label === item.label)!.icon as any}
                        size={18}
                        color={dotColor}
                      />
                    </View>
                  ) : (
                    <View style={[pStyles.itemDot, { backgroundColor: dotColor + "33" }]}>
                      <Text style={pStyles.itemDotText}>{item.icon ?? "●"}</Text>
                    </View>
                  )}
                  <Text style={[pStyles.sheetItemLabel, isSelected && { color: BLUE }]}>
                    {item.label}
                  </Text>
                </View>
                {isSelected && <Feather name="check" size={16} color={BLUE} />}
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 32 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Profile row ──────────────────────────────────────────────────────────────
function ProfileRow({
  label, value, prefix, onPress,
}: {
  label: string;
  value: string;
  prefix?: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.75}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        {prefix}
        <Text style={[styles.rowValue, !value && styles.rowPlaceholder]} numberOfLines={1}>
          {value || "Select..."}
        </Text>
        <Feather name="chevron-right" size={16} color={MUTED} />
      </View>
    </TouchableOpacity>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
const API_BASE = process.env.EXPO_PUBLIC_API_BASE_URL ?? "";

export default function ProfileSetupScreen() {
  const { user, updateUser, register } = useAuth();
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEmailMode = params.mode === "email";
  const insets = useSafeAreaInsets();

  const [avatar, setAvatar]               = useState<string | null>(user?.avatar ?? null);
  const [nickname, setNickname]           = useState(user?.username ?? "");
  const [nicknameModal, setNicknameModal] = useState(false);
  const [tempNickname, setTempNickname]   = useState("");
  const [favoriteTeam, setFavoriteTeam]   = useState(user?.favoriteTeam ?? "");
  const [favoriteGame, setFavoriteGame]   = useState(user?.favoriteGame ?? "");
  const [country, setCountry]             = useState(user?.country ?? "");
  const [platform, setPlatform]           = useState<string>(user?.platform ?? "PlayStation 5");
  const [picker, setPicker]               = useState<PickerType>(null);
  const [saving, setSaving]               = useState(false);
  const [photoSourceModal, setPhotoSourceModal] = useState(false);
  const [loadingPhoto, setLoadingPhoto]   = useState(false);
  const [removingBg, setRemovingBg]       = useState(false);
  const [applyingJersey, setApplyingJersey] = useState(false);
  const [rawBase64, setRawBase64]           = useState<string>("");

  // Email-mode-only fields
  const [emailField, setEmailField]     = useState("");
  const [passwordField, setPasswordField] = useState("");
  const [confirmField, setConfirmField] = useState("");
  const [showPw, setShowPw]             = useState(false);
  const [emailError, setEmailError]     = useState("");
  const pwRef = useRef<TextInput>(null);
  const cfRef = useRef<TextInput>(null);

  const ringAnim = useRef(new Animated.Value(0)).current;
  const teamChangeRef = useRef(false);

  // ── First-time-only guard ─────────────────────────────────────────────────
  useEffect(() => {
    if (user?.profileComplete) {
      const t = setTimeout(() => router.replace("/(tabs)/"), 50);
      return () => clearTimeout(t);
    }
  }, []);

  // ── Re-apply jersey when team changes (if photo already picked) ───────────
  useEffect(() => {
    if (!teamChangeRef.current) { teamChangeRef.current = true; return; }
    if (rawBase64) {
      processPhoto(rawBase64, favoriteTeam, true);
    }
  }, [favoriteTeam]);

  const teamObj     = ALL_TEAMS.find((t) => t.label === favoriteTeam);
  const gameObj     = GAMES.find((g) => g.label === favoriteGame);
  const countryObj  = COUNTRIES.find((c) => c.label === country);
  const platformObj = PLATFORMS.find((p) => p.label === platform);

  const ringColors: [string, string] = teamObj
    ? teamObj.colors
    : [BLUE, "#7C3AED"];

  // ── Unified photo processor ───────────────────────────────────────────────
  const processPhoto = async (base64Data: string, team: string, keepPreview = false) => {
    if (!base64Data) return;

    if (team) {
      // Apply jersey + remove background in one server call
      if (!keepPreview) setAvatar(null);
      setApplyingJersey(true);
      try {
        const res = await fetch(`${API_BASE}/api/jersey-apply`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64Data, teamName: team }),
        });
        const data = await res.json() as { imageUrl?: string; error?: string; warning?: string };
        if (data.imageUrl) {
          setAvatar(data.imageUrl);
          if (data.warning === "background_removal_unavailable") {
            Alert.alert("Photo saved", "Background removal is temporarily unavailable — your original photo was saved.");
          } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        } else {
          Alert.alert("Upload failed", "Could not process photo. Please try again.");
        }
      } catch {
        Alert.alert("Upload failed", "Could not reach the server. Check your connection.");
      } finally {
        setApplyingJersey(false);
      }
    } else {
      // Just remove background
      setRemovingBg(true);
      try {
        const res = await fetch(`${API_BASE}/api/bg-remove`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64Data }),
        });
        const data = await res.json() as { imageUrl?: string; error?: string; warning?: string };
        if (data.imageUrl) {
          setAvatar(data.imageUrl);
          if (data.warning === "background_removal_unavailable") {
            Alert.alert("Photo saved", "Background removal is temporarily unavailable — your original photo was saved.");
          } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        } else {
          Alert.alert("Upload failed", "Could not process photo. Please try again.");
        }
      } catch {
        Alert.alert("Upload failed", "Could not reach the server. Check your connection.");
      } finally {
        setRemovingBg(false);
      }
    }
  };

  // ── Photo pickers ────────────────────────────────────────────────────────────
  const handleAvatarTap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPhotoSourceModal(true);
  };

  const pickFromLibrary = async () => {
    setPhotoSourceModal(false);
    // Wait for the slide-out animation to fully finish before opening native picker
    await new Promise<void>((r) => setTimeout(r, 400));
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    setLoadingPhoto(true);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
      base64: true,
    });
    setLoadingPhoto(false);
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setAvatar(asset.uri);
      const b64 = asset.base64 ?? "";
      setRawBase64(b64);
      await processPhoto(b64, favoriteTeam);
    }
  };

  const pickFromCamera = async () => {
    setPhotoSourceModal(false);
    // Wait for the slide-out animation to fully finish before opening native picker
    await new Promise<void>((r) => setTimeout(r, 400));
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return;
    setLoadingPhoto(true);
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
      base64: true,
    });
    setLoadingPhoto(false);
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setAvatar(asset.uri);
      const b64 = asset.base64 ?? "";
      setRawBase64(b64);
      await processPhoto(b64, favoriteTeam);
    }
  };

  // ── Save ─────────────────────────────────────────────────────────────────────
  const handleContinue = async () => {
    if (!nickname.trim()) return;
    setEmailError("");

    // Email sign-up: validate & create account first
    if (isEmailMode) {
      const e = emailField.trim();
      const p = passwordField;
      const c = confirmField;
      if (!e || !p) { setEmailError("Email and password are required."); return; }
      if (!/\S+@\S+\.\S+/.test(e)) { setEmailError("Enter a valid email address."); return; }
      if (p.length < 6) { setEmailError("Password must be at least 6 characters."); return; }
      if (p !== c) { setEmailError("Passwords don't match."); return; }

      setSaving(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const result = await register({
        username: nickname.trim(),
        email: e,
        password: p,
        platform: (platform || "PC") as Platform,
        favoriteGame: favoriteGame || "FC25",
      });
      if (!result.success) {
        setSaving(false);
        setEmailError(result.error ?? "Registration failed. Please try again.");
        return;
      }
    } else {
      setSaving(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    await updateUser({
      nickname: nickname.trim(),
      favoriteTeam,
      favoriteGame,
      country,
      platform: platform as Platform,
      avatar: avatar ?? undefined,
      profileComplete: true,
    });
    setSaving(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)/");
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.canGoBack() ? router.back() : router.replace("/")}
            style={styles.backBtn}
          >
            <Feather name="arrow-left" size={22} color={FG} />
          </TouchableOpacity>
          <Text style={styles.title}>Create Your Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* ── Hero portrait ───────────────────────────────────────────────────── */}
        <TouchableOpacity onPress={handleAvatarTap} activeOpacity={0.9} style={styles.heroWrap}>
          {loadingPhoto ? (
            <View style={styles.heroPlaceholder}>
              <ActivityIndicator color={ringColors[0]} size="large" />
              <Text style={[styles.heroStatusText, { color: MUTED }]}>Loading…</Text>
            </View>
          ) : (removingBg || applyingJersey) ? (
            <>
              {avatar && (
                <Image source={{ uri: avatar }} style={[styles.heroImage, { opacity: 0.35 }]} resizeMode="cover" />
              )}
              <View style={styles.heroOverlayCenter}>
                <ActivityIndicator color={ringColors[0]} size="large" />
                <Text style={[styles.heroStatusText, { color: ringColors[0] }]}>
                  {applyingJersey
                    ? `Dressing you in ${favoriteTeam || "team"} jersey…`
                    : "Removing background…"}
                </Text>
                {applyingJersey && (
                  <Text style={[styles.heroStatusText, { color: MUTED, fontSize: 11, marginTop: 2 }]}>
                    This takes ~20 seconds
                  </Text>
                )}
              </View>
            </>
          ) : avatar ? (
            <>
              <Image source={{ uri: avatar }} style={styles.heroImage} resizeMode="contain" />
              {/* Bottom gradient fade to app background */}
              <LinearGradient
                colors={["transparent", BG]}
                style={styles.heroFade}
                start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
              />
              {/* Team-colored glow at bottom */}
              {teamObj && (
                <LinearGradient
                  colors={[ringColors[0] + "00", ringColors[0] + "33"]}
                  style={styles.heroTeamGlow}
                  start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
                />
              )}
            </>
          ) : (
            <View style={styles.heroPlaceholder}>
              <LinearGradient
                colors={[ringColors[0] + "22", ringColors[1] + "11"]}
                style={StyleSheet.absoluteFill}
              />
              <View style={[styles.heroCameraCircle, { borderColor: ringColors[0] + "66" }]}>
                <Feather name="camera" size={32} color={ringColors[0]} />
              </View>
              <Text style={[styles.heroPlaceholderText, { color: ringColors[0] }]}>
                Tap to add your photo
              </Text>
              <Text style={styles.heroPlaceholderSub}>
                {favoriteTeam
                  ? `Background removed · ${favoriteTeam} jersey applied`
                  : "Background removed automatically"}
              </Text>
            </View>
          )}

          {/* Camera badge (always visible when photo is set and not processing) */}
          {avatar && !removingBg && !applyingJersey && !loadingPhoto && (
            <LinearGradient
              colors={ringColors}
              style={styles.heroCameraBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Feather name="camera" size={15} color="#fff" />
            </LinearGradient>
          )}

          {/* Team badge overlay (bottom-left when photo is set) */}
          {teamObj && avatar && !removingBg && (
            <View style={[styles.heroTeamBadge, { backgroundColor: ringColors[0] + "EE" }]}>
              {teamObj.logo ? (
                <Image source={teamObj.logo} style={styles.heroTeamBadgeLogo} resizeMode="contain" />
              ) : (
                <Text style={styles.heroTeamBadgeIcon}>{teamObj.icon}</Text>
              )}
              <Text style={styles.heroTeamBadgeText}>{teamObj.label}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* ── Form rows ──────────────────────────────────────────────────────── */}
        <View style={styles.form}>
          {/* Email + Password — only shown for email sign-up flow */}
          {isEmailMode && (
            <>
              <View style={styles.emailField}>
                <Feather name="at-sign" size={15} color={MUTED} style={{ marginRight: 10 }} />
                <TextInput
                  style={styles.emailInput}
                  placeholder="Email address"
                  placeholderTextColor={MUTED}
                  value={emailField}
                  onChangeText={setEmailField}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  onSubmitEditing={() => pwRef.current?.focus()}
                />
              </View>
              <View style={styles.emailField}>
                <Feather name="lock" size={15} color={MUTED} style={{ marginRight: 10 }} />
                <TextInput
                  ref={pwRef}
                  style={[styles.emailInput, { flex: 1 }]}
                  placeholder="Password (min 6 chars)"
                  placeholderTextColor={MUTED}
                  value={passwordField}
                  onChangeText={setPasswordField}
                  secureTextEntry={!showPw}
                  autoCapitalize="none"
                  returnKeyType="next"
                  onSubmitEditing={() => cfRef.current?.focus()}
                />
                <TouchableOpacity onPress={() => setShowPw(v => !v)} style={{ padding: 4 }}>
                  <Feather name={showPw ? "eye-off" : "eye"} size={15} color={MUTED} />
                </TouchableOpacity>
              </View>
              <View style={styles.emailField}>
                <Feather name="lock" size={15} color={MUTED} style={{ marginRight: 10 }} />
                <TextInput
                  ref={cfRef}
                  style={[styles.emailInput, { flex: 1 }]}
                  placeholder="Confirm password"
                  placeholderTextColor={MUTED}
                  value={confirmField}
                  onChangeText={setConfirmField}
                  secureTextEntry={!showPw}
                  autoCapitalize="none"
                  returnKeyType="done"
                />
              </View>
              {!!emailError && (
                <View style={styles.emailErrorRow}>
                  <Feather name="alert-circle" size={13} color="#EF4444" />
                  <Text style={styles.emailErrorText}>{emailError}</Text>
                </View>
              )}
              <View style={styles.emailDivider} />
            </>
          )}

          <ProfileRow
            label="Nickname"
            value={nickname}
            onPress={() => { setTempNickname(nickname); setNicknameModal(true); }}
          />
          <ProfileRow
            label="Favorite Team"
            value={favoriteTeam}
            onPress={() => setPicker("team")}
            prefix={teamObj ? (
              <View style={[styles.rowIcon, { backgroundColor: teamObj.colors[0] + "33" }]}>
                {teamObj.logo ? (
                  <Image source={teamObj.logo} style={{ width: 22, height: 22 }} resizeMode="contain" />
                ) : (
                  <Text style={{ fontSize: 14 }}>{teamObj.icon}</Text>
                )}
              </View>
            ) : undefined}
          />
          <ProfileRow
            label="Favorite Game"
            value={favoriteGame}
            onPress={() => setPicker("game")}
            prefix={gameObj ? (
              <View style={[styles.rowIcon, { backgroundColor: gameObj.logo ? "#FFFFFF" : gameObj.color + "22" }]}>
                {gameObj.logo ? (
                  <Image source={gameObj.logo} style={{ width: 28, height: 16 }} resizeMode="contain" />
                ) : (
                  <Text style={{ fontSize: 14 }}>{gameObj.icon}</Text>
                )}
              </View>
            ) : undefined}
          />
          <ProfileRow
            label="Country"
            value={country}
            onPress={() => setPicker("country")}
            prefix={countryObj ? (
              <Text style={styles.flagInRow}>{countryObj.flag}</Text>
            ) : undefined}
          />
          <ProfileRow
            label="Platform"
            value={platform || ""}
            onPress={() => setPicker("platform")}
            prefix={platformObj ? (
              <View style={[styles.rowIcon, { backgroundColor: platformObj.color + "22" }]}>
                <MaterialCommunityIcons name={platformObj.icon as any} size={16} color={platformObj.color} />
              </View>
            ) : undefined}
          />
        </View>
      </ScrollView>

      {/* ── Continue button ─────────────────────────────────────────────────── */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.continueBtn, !nickname.trim() && styles.continueBtnDisabled]}
          onPress={handleContinue}
          disabled={saving || !nickname.trim()}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueBtnText}>Continue</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Team picker (two-step: league → teams) ──────────────────────────── */}
      <TeamPickerModal
        visible={picker === "team"}
        selected={favoriteTeam}
        onSelect={setFavoriteTeam}
        onClose={() => setPicker(null)}
      />

      {/* ── Other pickers ───────────────────────────────────────────────────── */}
      {(["game", "country", "platform"] as ("game" | "country" | "platform")[]).map((type) => {
        const cfgMap = {
          game:     { title: "Favorite Game",  items: GAMES     as PickerItem[], value: favoriteGame, set: setFavoriteGame },
          country:  { title: "Country",        items: COUNTRIES as PickerItem[], value: country,      set: setCountry },
          platform: { title: "Platform",       items: PLATFORMS as PickerItem[], value: platform,     set: (v: string) => setPlatform(v) },
        };
        const cfg = cfgMap[type]!;
        return (
          <PickerModal
            key={type}
            visible={picker === type}
            title={cfg.title}
            items={cfg.items}
            selected={cfg.value}
            onSelect={cfg.set}
            onClose={() => setPicker(null)}
          />
        );
      })}

      {/* ── Nickname modal ───────────────────────────────────────────────────── */}
      <Modal visible={nicknameModal} transparent animationType="fade" onRequestClose={() => setNicknameModal(false)}>
        <View style={styles.nicknameOverlay}>
          <View style={styles.nicknameCard}>
            <Text style={styles.nicknameCardTitle}>Nickname</Text>
            <TextInput
              style={styles.nicknameInput}
              value={tempNickname}
              onChangeText={setTempNickname}
              placeholder="Your display name"
              placeholderTextColor={MUTED}
              autoFocus
              autoCapitalize="words"
              maxLength={24}
              selectionColor={BLUE}
            />
            <View style={styles.nicknameActions}>
              <TouchableOpacity style={styles.nicknameCancelBtn} onPress={() => setNicknameModal(false)}>
                <Text style={styles.nicknameCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.nicknameSaveBtn}
                onPress={() => { if (tempNickname.trim()) setNickname(tempNickname.trim()); setNicknameModal(false); }}
              >
                <Text style={styles.nicknameSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Photo source modal ──────────────────────────────────────────────── */}
      <Modal visible={photoSourceModal} transparent animationType="slide" onRequestClose={() => setPhotoSourceModal(false)}>
        <TouchableOpacity style={pStyles.overlay} activeOpacity={1} onPress={() => setPhotoSourceModal(false)} />
        <View style={styles.sourceSheet}>
          <View style={pStyles.sheetHandle} />
          <Text style={styles.sourceTitle}>Add Profile Photo</Text>
          {teamObj && (
            <View style={[styles.sourceTeamNote, { backgroundColor: ringColors[0] + "18", borderColor: ringColors[0] + "44" }]}>
              <Text style={styles.sourceTeamNoteText}>{teamObj.icon}</Text>
              <Text style={[styles.sourceTeamNoteLabel, { color: ringColors[0] }]}>
                Background will be removed automatically
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.sourceOption} onPress={pickFromCamera} activeOpacity={0.75}>
            <View style={[styles.sourceOptionIcon, { backgroundColor: BLUE + "22" }]}>
              <Feather name="camera" size={22} color={BLUE} />
            </View>
            <View style={styles.sourceOptionText}>
              <Text style={styles.sourceOptionTitle}>Take Photo</Text>
              <Text style={styles.sourceOptionSub}>Use your camera to take a new photo</Text>
            </View>
            <Feather name="chevron-right" size={18} color={MUTED} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.sourceOption} onPress={pickFromLibrary} activeOpacity={0.75}>
            <View style={[styles.sourceOptionIcon, { backgroundColor: "#7C3AED22" }]}>
              <Feather name="image" size={22} color="#7C3AED" />
            </View>
            <View style={styles.sourceOptionText}>
              <Text style={styles.sourceOptionTitle}>Choose from Library</Text>
              <Text style={styles.sourceOptionSub}>Select a photo from your gallery</Text>
            </View>
            <Feather name="chevron-right" size={18} color={MUTED} />
          </TouchableOpacity>

          {avatar && (
            <TouchableOpacity
              style={[styles.sourceOption, { borderBottomWidth: 0 }]}
              onPress={() => { setAvatar(null); setPhotoSourceModal(false); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
              activeOpacity={0.75}
            >
              <View style={[styles.sourceOptionIcon, { backgroundColor: "#DC262622" }]}>
                <Feather name="trash-2" size={22} color="#DC2626" />
              </View>
              <View style={styles.sourceOptionText}>
                <Text style={[styles.sourceOptionTitle, { color: "#DC2626" }]}>Remove Photo</Text>
              </View>
            </TouchableOpacity>
          )}
          <View style={{ height: RNPlatform.OS === "ios" ? 28 : 16 }} />
        </View>
      </Modal>
    </View>
  );
}

// ─── Picker sub-styles ────────────────────────────────────────────────────────
const pStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  sheet: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    backgroundColor: "#111827",
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    maxHeight: "72%",
    paddingTop: 10,
    borderTopWidth: 1, borderColor: BORDER,
  },
  sheetHandle: {
    width: 38, height: 4, borderRadius: 2,
    backgroundColor: BORDER, alignSelf: "center", marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: BORDER,
  },
  sheetTitle: { fontFamily: "Exo2_700Bold", fontSize: 16, color: FG },
  sheetItem: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: `${BORDER}60`,
  },
  sheetItemActive: { backgroundColor: `${BLUE}14` },
  sheetItemLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  sheetItemLabel: { fontFamily: "Exo2_500Medium", fontSize: 15, color: FG },
  flagEmoji: { fontSize: 22 },
  iconBadge: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  itemDot: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  itemDotText: { fontSize: 16 },
});

// ─── Main styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  scroll: { flexGrow: 1 },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: "Exo2_700Bold", fontSize: 18, color: FG, letterSpacing: 0.5 },

  // Hero portrait
  heroWrap: {
    width: "100%", height: 280,
    backgroundColor: "#0A0F16",
    overflow: "hidden",
    marginBottom: 20,
  },
  heroImage: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    width: "100%", height: "100%",
  },
  heroFade: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: 100,
  },
  heroTeamGlow: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: 140,
  },
  heroPlaceholder: {
    flex: 1, alignItems: "center", justifyContent: "center",
    gap: 12, overflow: "hidden",
  },
  heroCameraCircle: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 1.5,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  heroPlaceholderText: {
    fontFamily: "Exo2_600SemiBold", fontSize: 15,
  },
  heroPlaceholderSub: {
    fontFamily: "Exo2_400Regular", fontSize: 12, color: MUTED,
  },
  heroOverlayCenter: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(13,17,23,0.6)", gap: 10,
  },
  heroStatusText: {
    fontFamily: "Exo2_500Medium", fontSize: 12, textAlign: "center",
  },
  heroCameraBtn: {
    position: "absolute", bottom: 14, right: 14,
    width: 38, height: 38, borderRadius: 19,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: BG,
  },
  heroTeamBadge: {
    position: "absolute", bottom: 14, left: 14,
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 14,
  },
  heroTeamBadgeIcon: { fontSize: 13 },
  heroTeamBadgeLogo: { width: 20, height: 20 },
  heroTeamBadgeText: {
    fontFamily: "Exo2_700Bold", fontSize: 12, color: "#fff",
  },

  // Form
  form: {
    marginHorizontal: 20, borderRadius: 14, overflow: "hidden",
    borderWidth: 1, borderColor: BORDER,
  },
  row: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: CARD, paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: BORDER, minHeight: 54, gap: 12,
  },
  rowLabel: { fontFamily: "Exo2_500Medium", fontSize: 14, color: FG, minWidth: 110 },
  rowRight: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8 },
  rowValue: { fontFamily: "Exo2_500Medium", fontSize: 14, color: FG, flexShrink: 1 },
  rowPlaceholder: { color: MUTED },
  rowIcon: { width: 28, height: 28, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  flagInRow: { fontSize: 20 },

  // Footer
  footer: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingTop: 12,
    backgroundColor: BG, borderTopWidth: 1, borderTopColor: BORDER,
  },
  continueBtn: {
    height: 54, borderRadius: 14, backgroundColor: BLUE,
    alignItems: "center", justifyContent: "center",
    shadowColor: BLUE, shadowOffset: { width: 0, height: 6 },
    shadowRadius: 18, shadowOpacity: 0.45,
  },
  continueBtnDisabled: { backgroundColor: "#1E3A8A", shadowOpacity: 0 },
  continueBtnText: { fontFamily: "Exo2_700Bold", fontSize: 16, color: "#fff", letterSpacing: 0.5 },

  // Photo source sheet
  sourceSheet: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#111827",
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    paddingTop: 10, borderTopWidth: 1, borderColor: BORDER,
  },
  sourceTitle: {
    fontFamily: "Exo2_700Bold", fontSize: 17, color: FG,
    textAlign: "center", paddingVertical: 12,
  },
  sourceTeamNote: {
    flexDirection: "row", alignItems: "center", gap: 8,
    marginHorizontal: 20, marginBottom: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1,
  },
  sourceTeamNoteText: { fontSize: 18 },
  sourceTeamNoteLabel: { fontFamily: "Exo2_500Medium", fontSize: 13, flex: 1 },
  sourceOption: {
    flexDirection: "row", alignItems: "center", gap: 14,
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: BORDER,
  },
  sourceOptionIcon: { width: 46, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  sourceOptionText: { flex: 1, gap: 2 },
  sourceOptionTitle: { fontFamily: "Exo2_600SemiBold", fontSize: 15, color: FG },
  sourceOptionSub: { fontFamily: "Exo2_400Regular", fontSize: 12, color: MUTED },

  // Nickname modal
  nicknameOverlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center", alignItems: "center", paddingHorizontal: 24,
  },
  nicknameCard: {
    width: "100%", backgroundColor: "#111827",
    borderRadius: 18, padding: 24, borderWidth: 1, borderColor: BORDER, gap: 16,
  },
  nicknameCardTitle: { fontFamily: "Exo2_700Bold", fontSize: 18, color: FG, textAlign: "center" },
  nicknameInput: {
    height: 50, borderRadius: 10, backgroundColor: CARD,
    borderWidth: 1, borderColor: BLUE, paddingHorizontal: 16,
    fontFamily: "Exo2_400Regular", fontSize: 16, color: FG,
  },
  nicknameActions: { flexDirection: "row", gap: 12 },
  nicknameCancelBtn: {
    flex: 1, height: 46, borderRadius: 10,
    borderWidth: 1, borderColor: BORDER, alignItems: "center", justifyContent: "center",
  },
  nicknameCancelText: { fontFamily: "Exo2_600SemiBold", fontSize: 15, color: MUTED },
  nicknameSaveBtn: { flex: 1, height: 46, borderRadius: 10, backgroundColor: BLUE, alignItems: "center", justifyContent: "center" },
  nicknameSaveText: { fontFamily: "Exo2_700Bold", fontSize: 15, color: "#fff" },

  // Email-mode inline fields
  emailField: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#0A0F16",
    borderBottomWidth: 1, borderBottomColor: BORDER,
    paddingHorizontal: 16, height: 52,
  },
  emailInput: {
    flex: 1,
    fontFamily: "Exo2_400Regular",
    fontSize: 15, color: FG,
  },
  emailErrorRow: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: "rgba(239,68,68,0.08)",
  },
  emailErrorText: {
    fontFamily: "Exo2_400Regular",
    fontSize: 12, color: "#EF4444", flex: 1,
  },
  emailDivider: {
    height: 1, backgroundColor: BLUE + "30", marginHorizontal: 16, marginVertical: 4,
  },
});
