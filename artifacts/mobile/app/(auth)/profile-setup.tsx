import { useAuth, type Platform } from "@/context/AuthContext";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Image,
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
const GOLD    = "#FFD166";

// ─── Data lists ───────────────────────────────────────────────────────────────
const TEAMS = [
  { label: "Real Madrid",        icon: "⚽", color: "#FBBF24" },
  { label: "Barcelona",          icon: "⚽", color: "#1D4ED8" },
  { label: "Manchester City",    icon: "⚽", color: "#60A5FA" },
  { label: "Liverpool",          icon: "⚽", color: "#DC2626" },
  { label: "Bayern Munich",      icon: "⚽", color: "#EF4444" },
  { label: "PSG",                icon: "⚽", color: "#1E3A8A" },
  { label: "Arsenal",            icon: "⚽", color: "#B91C1C" },
  { label: "Juventus",           icon: "⚽", color: "#1F2937" },
  { label: "Inter Milan",        icon: "⚽", color: "#1D4ED8" },
  { label: "Chelsea",            icon: "⚽", color: "#1E40AF" },
  { label: "Atletico Madrid",    icon: "⚽", color: "#991B1B" },
  { label: "Tottenham",          icon: "⚽", color: "#F1F5F9" },
  { label: "Maccabi Tel Aviv",   icon: "⚽", color: "#FBBF24" },
  { label: "Hapoel Tel Aviv",    icon: "⚽", color: "#DC2626" },
  { label: "Beitar Jerusalem",   icon: "⚽", color: "#FBBF24" },
  { label: "Los Angeles Lakers", icon: "🏀", color: "#FBBF24" },
  { label: "Golden State Warriors", icon: "🏀", color: "#D97706" },
  { label: "Chicago Bulls",      icon: "🏀", color: "#DC2626" },
  { label: "Miami Heat",         icon: "🏀", color: "#B91C1C" },
  { label: "Boston Celtics",     icon: "🏀", color: "#15803D" },
];

const GAMES = [
  { label: "EA FC 25",            icon: "🎮", color: "#16A34A" },
  { label: "EA FC 24",            icon: "🎮", color: "#16A34A" },
  { label: "Rocket League",       icon: "🎮", color: "#2563EB" },
  { label: "Call of Duty",        icon: "🎮", color: "#374151" },
  { label: "Valorant",            icon: "🎮", color: "#DC2626" },
  { label: "Fortnite",            icon: "🎮", color: "#7C3AED" },
  { label: "Apex Legends",        icon: "🎮", color: "#EF4444" },
  { label: "NBA 2K25",            icon: "🎮", color: "#FBBF24" },
  { label: "Street Fighter 6",    icon: "🎮", color: "#DC2626" },
  { label: "Counter-Strike 2",    icon: "🎮", color: "#F59E0B" },
  { label: "League of Legends",   icon: "🎮", color: "#D97706" },
  { label: "Overwatch 2",         icon: "🎮", color: "#F97316" },
  { label: "Tekken 8",            icon: "🎮", color: "#7C3AED" },
];

const COUNTRIES = [
  { label: "Israel",        flag: "🇮🇱" },
  { label: "USA",           flag: "🇺🇸" },
  { label: "UK",            flag: "🇬🇧" },
  { label: "Spain",         flag: "🇪🇸" },
  { label: "Germany",       flag: "🇩🇪" },
  { label: "France",        flag: "🇫🇷" },
  { label: "Brazil",        flag: "🇧🇷" },
  { label: "Argentina",     flag: "🇦🇷" },
  { label: "Italy",         flag: "🇮🇹" },
  { label: "Portugal",      flag: "🇵🇹" },
  { label: "Netherlands",   flag: "🇳🇱" },
  { label: "Mexico",        flag: "🇲🇽" },
  { label: "Japan",         flag: "🇯🇵" },
  { label: "South Korea",   flag: "🇰🇷" },
  { label: "Australia",     flag: "🇦🇺" },
  { label: "Canada",        flag: "🇨🇦" },
  { label: "Turkey",        flag: "🇹🇷" },
  { label: "Saudi Arabia",  flag: "🇸🇦" },
  { label: "UAE",           flag: "🇦🇪" },
  { label: "Egypt",         flag: "🇪🇬" },
];

const PLATFORMS = [
  { label: "PlayStation 5",    icon: "🎮", color: "#2563EB" },
  { label: "Xbox Series X/S",  icon: "🎮", color: "#16A34A" },
  { label: "PC (Steam)",       icon: "💻", color: "#60A5FA" },
  { label: "Nintendo Switch",  icon: "🎮", color: "#DC2626" },
  { label: "PlayStation 4",    icon: "🎮", color: "#3B82F6" },
  { label: "Xbox One",         icon: "🎮", color: "#15803D" },
  { label: "Mobile",           icon: "📱", color: "#9333EA" },
];

// ─── Picker modal ─────────────────────────────────────────────────────────────
type PickerItem = { label: string; icon?: string; flag?: string; color?: string };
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
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <Feather name="x" size={20} color={MUTED} />
          </TouchableOpacity>
        </View>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {items.map((item) => {
            const isSelected = item.label === selected;
            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.sheetItem, isSelected && styles.sheetItemActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  onSelect(item.label);
                  onClose();
                }}
              >
                <View style={styles.sheetItemLeft}>
                  {item.flag ? (
                    <Text style={styles.flagEmoji}>{item.flag}</Text>
                  ) : item.color ? (
                    <View style={[styles.itemDot, { backgroundColor: item.color }]}>
                      <Text style={styles.itemDotText}>{item.icon ?? "●"}</Text>
                    </View>
                  ) : null}
                  <Text style={[styles.sheetItemLabel, isSelected && { color: BLUE }]}>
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
export default function ProfileSetupScreen() {
  const { user, updateUser } = useAuth();
  const insets = useSafeAreaInsets();

  const [avatar, setAvatar]               = useState<string | null>(user?.avatar ?? null);
  const [nickname, setNickname]           = useState(user?.username ?? "");
  const [nicknameModal, setNicknameModal] = useState(false);
  const [tempNickname, setTempNickname]   = useState("");
  const [favoriteTeam, setFavoriteTeam]   = useState(user?.favoriteTeam ?? "");
  const [favoriteGame, setFavoriteGame]   = useState(user?.favoriteGame ?? "");
  const [country, setCountry]             = useState(user?.country ?? "");
  const [platform, setPlatform]           = useState(user?.platform ?? "PS5");
  const [picker, setPicker]               = useState<PickerType>(null);
  const [saving, setSaving]               = useState(false);

  const pickerConfig: Record<NonNullable<PickerType>, { title: string; items: PickerItem[]; value: string; set: (v: string) => void }> = {
    team:     { title: "Favorite Team",     items: TEAMS,      value: favoriteTeam, set: setFavoriteTeam },
    game:     { title: "Favorite Game",     items: GAMES,      value: favoriteGame, set: setFavoriteGame },
    country:  { title: "Country",           items: COUNTRIES,  value: country,      set: setCountry },
    platform: { title: "Platform",          items: PLATFORMS,  value: platform,     set: (v) => setPlatform(v as Platform) },
  };

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setAvatar(result.assets[0].uri);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleContinue = async () => {
    if (!nickname.trim()) return;
    setSaving(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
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

  const teamObj    = TEAMS.find((t) => t.label === favoriteTeam);
  const gameObj    = GAMES.find((g) => g.label === favoriteGame);
  const countryObj = COUNTRIES.find((c) => c.label === country);
  const platformObj = PLATFORMS.find((p) => p.label === platform);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={FG} />
          </TouchableOpacity>
          <Text style={styles.title}>Create Your Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={pickAvatar} style={styles.avatarWrap} activeOpacity={0.8}>
            <LinearGradient
              colors={[BLUE, "#7C3AED"]}
              style={styles.avatarRing}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <View style={styles.avatarInner}>
                {avatar ? (
                  <Image source={{ uri: avatar }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Feather name="user" size={38} color={MUTED} />
                  </View>
                )}
              </View>
            </LinearGradient>
            <View style={styles.cameraBtn}>
              <Feather name="camera" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Form rows */}
        <View style={styles.form}>

          {/* Nickname */}
          <ProfileRow
            label="Nickname"
            value={nickname}
            onPress={() => { setTempNickname(nickname); setNicknameModal(true); }}
          />

          {/* Favorite Team */}
          <ProfileRow
            label="Favorite Team"
            value={favoriteTeam}
            onPress={() => setPicker("team")}
            prefix={teamObj ? (
              <View style={[styles.rowIcon, { backgroundColor: teamObj.color + "22" }]}>
                <Text style={{ fontSize: 13 }}>{teamObj.icon}</Text>
              </View>
            ) : undefined}
          />

          {/* Favorite Game */}
          <ProfileRow
            label="Favorite Game"
            value={favoriteGame}
            onPress={() => setPicker("game")}
            prefix={gameObj ? (
              <View style={[styles.rowIcon, { backgroundColor: gameObj.color + "22" }]}>
                <Text style={{ fontSize: 13 }}>{gameObj.icon}</Text>
              </View>
            ) : undefined}
          />

          {/* Country */}
          <ProfileRow
            label="Country"
            value={country}
            onPress={() => setPicker("country")}
            prefix={countryObj ? (
              <Text style={styles.flagInRow}>{countryObj.flag}</Text>
            ) : undefined}
          />

          {/* Platform */}
          <ProfileRow
            label="Platform"
            value={platform || ""}
            onPress={() => setPicker("platform")}
            prefix={platformObj ? (
              <View style={[styles.rowIcon, { backgroundColor: platformObj.color + "22" }]}>
                <Text style={{ fontSize: 13 }}>{platformObj.icon}</Text>
              </View>
            ) : undefined}
          />
        </View>
      </ScrollView>

      {/* Continue button — fixed at bottom */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.continueBtn, (!nickname.trim()) && styles.continueBtnDisabled]}
          onPress={handleContinue}
          disabled={saving || !nickname.trim()}
          activeOpacity={0.85}
        >
          <Text style={styles.continueBtnText}>{saving ? "Saving…" : "Continue"}</Text>
        </TouchableOpacity>
      </View>

      {/* Picker modals */}
      {(["team", "game", "country", "platform"] as PickerType[]).map((type) => {
        if (!type) return null;
        const cfg = pickerConfig[type];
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

      {/* Nickname edit modal */}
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
              <TouchableOpacity
                style={styles.nicknameCancelBtn}
                onPress={() => setNicknameModal(false)}
              >
                <Text style={styles.nicknameCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.nicknameSaveBtn}
                onPress={() => {
                  if (tempNickname.trim()) setNickname(tempNickname.trim());
                  setNicknameModal(false);
                }}
              >
                <Text style={styles.nicknameSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  scroll: { flexGrow: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    width: 40, height: 40,
    alignItems: "center", justifyContent: "center",
  },
  title: {
    fontFamily: "Exo2_700Bold",
    fontSize: 18,
    color: FG,
    letterSpacing: 0.5,
  },

  // Avatar
  avatarSection: { alignItems: "center", paddingVertical: 28 },
  avatarWrap: { position: "relative" },
  avatarRing: {
    width: 100, height: 100,
    borderRadius: 50,
    padding: 3,
  },
  avatarInner: {
    flex: 1,
    borderRadius: 50,
    overflow: "hidden",
    backgroundColor: CARD,
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarPlaceholder: {
    flex: 1,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "#1C2433",
  },
  cameraBtn: {
    position: "absolute", bottom: 2, right: 2,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: BLUE,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: BG,
  },

  // Form
  form: {
    marginHorizontal: 20,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: BORDER,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: CARD,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    minHeight: 52,
    gap: 12,
  },
  rowLabel: {
    fontFamily: "Exo2_500Medium",
    fontSize: 14,
    color: FG,
    minWidth: 110,
  },
  rowRight: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
  },
  rowValue: {
    fontFamily: "Exo2_500Medium",
    fontSize: 14,
    color: FG,
    flexShrink: 1,
  },
  rowPlaceholder: { color: MUTED },
  rowIcon: {
    width: 26, height: 26, borderRadius: 6,
    alignItems: "center", justifyContent: "center",
  },
  flagInRow: { fontSize: 20 },

  // Continue button
  footer: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: BG,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  continueBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: BLUE,
    alignItems: "center", justifyContent: "center",
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 18,
    shadowOpacity: 0.45,
  },
  continueBtnDisabled: { backgroundColor: "#1E3A8A", shadowOpacity: 0 },
  continueBtnText: {
    fontFamily: "Exo2_700Bold",
    fontSize: 16,
    color: "#fff",
    letterSpacing: 0.5,
  },

  // Sheet picker
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  sheet: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    backgroundColor: "#111827",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: "72%",
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: BORDER,
  },
  sheetHandle: {
    width: 38, height: 4, borderRadius: 2,
    backgroundColor: BORDER,
    alignSelf: "center",
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  sheetTitle: {
    fontFamily: "Exo2_700Bold",
    fontSize: 16,
    color: FG,
  },
  sheetItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: `${BORDER}60`,
  },
  sheetItemActive: { backgroundColor: `${BLUE}14` },
  sheetItemLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  sheetItemLabel: {
    fontFamily: "Exo2_500Medium",
    fontSize: 15,
    color: FG,
  },
  flagEmoji: { fontSize: 22 },
  itemDot: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: "center", justifyContent: "center",
  },
  itemDotText: { fontSize: 15 },

  // Nickname modal
  nicknameOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  nicknameCard: {
    width: "100%",
    backgroundColor: "#111827",
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: BORDER,
    gap: 16,
  },
  nicknameCardTitle: {
    fontFamily: "Exo2_700Bold",
    fontSize: 18,
    color: FG,
    textAlign: "center",
  },
  nicknameInput: {
    height: 50,
    borderRadius: 10,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BLUE,
    paddingHorizontal: 16,
    fontFamily: "Exo2_400Regular",
    fontSize: 16,
    color: FG,
  },
  nicknameActions: {
    flexDirection: "row",
    gap: 12,
  },
  nicknameCancelBtn: {
    flex: 1, height: 46, borderRadius: 10,
    borderWidth: 1, borderColor: BORDER,
    alignItems: "center", justifyContent: "center",
  },
  nicknameCancelText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 15, color: MUTED,
  },
  nicknameSaveBtn: {
    flex: 1, height: 46, borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: "center", justifyContent: "center",
  },
  nicknameSaveText: {
    fontFamily: "Exo2_700Bold",
    fontSize: 15, color: "#fff",
  },
});
