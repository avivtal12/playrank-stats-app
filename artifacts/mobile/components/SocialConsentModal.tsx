import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect } from "react";
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { SocialData, SocialPlatform } from "@/context/AuthContext";

const BLUE = "#2563EB";

interface PlatformConfig {
  icon: string;
  color: string;
  label: string;
  bgColor: string;
  mockData: Omit<SocialData, "platform">;
}

const PLATFORM_CONFIG: Record<SocialPlatform, PlatformConfig> = {
  google: {
    icon: "google",
    color: "#4285F4",
    label: "Google",
    bgColor: "#F1F5F9",
    mockData: {
      name: "Alex Johnson",
      email: "alex.johnson@gmail.com",
      nickname: "AlexJ",
    },
  },
  apple: {
    icon: "apple",
    color: "#1C1C1E",
    label: "Apple",
    bgColor: "#1C1C1E",
    mockData: {
      name: "Jamie S.",
      email: "j_smith_relay@privaterelay.appleid.com",
      nickname: "JamieS",
    },
  },
  playstation: {
    icon: "sony-playstation",
    color: "#0070D1",
    label: "PlayStation",
    bgColor: "#003791",
    mockData: {
      name: "BladeRunner",
      email: "bladerunner@psn.com",
      nickname: "BladeRunner_PS",
    },
  },
  xbox: {
    icon: "microsoft-xbox",
    color: "#107C10",
    label: "Xbox",
    bgColor: "#107C10",
    mockData: {
      name: "SteelHawk",
      email: "steelhawk@xbox.com",
      nickname: "SteelHawk_X",
    },
  },
  facebook: {
    icon: "facebook",
    color: "#1877F2",
    label: "Facebook",
    bgColor: "#1877F2",
    mockData: {
      name: "Jordan Rivera",
      email: "jordan.rivera@facebook.com",
      nickname: "JordanR",
    },
  },
};

const PERMISSIONS = [
  "View your name and profile photo",
  "View your email address",
  "Create your PlayRank profile",
];

interface Props {
  platform: SocialPlatform | null;
  visible: boolean;
  onAllow: (data: SocialData) => void;
  onCancel: () => void;
}

export default function SocialConsentModal({ platform, visible, onAllow, onCancel }: Props) {
  const opacity = useSharedValue(0);
  const cardY = useSharedValue(60);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 220 });
      cardY.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) });
    } else {
      opacity.value = withTiming(0, { duration: 160 });
      cardY.value = withTiming(60, { duration: 200 });
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cardY.value }],
  }));

  if (!platform) return null;

  const cfg = PLATFORM_CONFIG[platform];
  const initials = cfg.mockData.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleAllow = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAllow({ platform, ...cfg.mockData });
  };

  const handleCancel = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCancel();
  };

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={handleCancel} activeOpacity={1} />
        <Animated.View style={[styles.card, cardStyle]}>

          {/* Platform logo badge */}
          <View style={[styles.platformBadge, { backgroundColor: cfg.bgColor + "22", borderColor: cfg.color + "44" }]}>
            <MaterialCommunityIcons name={cfg.icon as any} size={28} color={cfg.color} />
          </View>

          <Text style={styles.title}>Sign in with {cfg.label}</Text>
          <Text style={styles.subtitle}>PlayRank would like to access your {cfg.label} account</Text>

          {/* Mock user card */}
          <View style={styles.userCard}>
            <View style={[styles.avatar, { backgroundColor: cfg.color + "22", borderColor: cfg.color + "55" }]}>
              <Text style={[styles.avatarText, { color: cfg.color }]}>{initials}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{cfg.mockData.name}</Text>
              <Text style={styles.userEmail}>{cfg.mockData.email}</Text>
            </View>
            <MaterialCommunityIcons name="check-circle" size={20} color={cfg.color} />
          </View>

          {/* Permissions */}
          <View style={styles.permsBlock}>
            <Text style={styles.permsTitle}>PlayRank will be able to:</Text>
            {PERMISSIONS.map((p) => (
              <View key={p} style={styles.permRow}>
                <MaterialCommunityIcons name="check" size={15} color="#22C55E" />
                <Text style={styles.permText}>{p}</Text>
              </View>
            ))}
          </View>

          {/* Buttons */}
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.btnCancel} onPress={handleCancel} activeOpacity={0.75}>
              <Text style={styles.btnCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnAllow, { backgroundColor: cfg.color }]}
              onPress={handleAllow}
              activeOpacity={0.82}
            >
              <Text style={styles.btnAllowText}>Allow</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.disclaimer}>
            This is a simulated sign-in for demo purposes.{"\n"}No real account data is accessed.
          </Text>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: Platform.OS === "ios" ? 34 : 24,
  },
  card: {
    width: "100%",
    backgroundColor: "#0D1117",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: "#1E293B",
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 20,
    alignItems: "center",
    gap: 16,
  },
  platformBadge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Exo2_700Bold",
    fontSize: 20,
    color: "#F1F5F9",
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Exo2_400Regular",
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: -8,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    width: "100%",
    backgroundColor: "#161B22",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E293B",
    padding: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "Exo2_700Bold",
    fontSize: 16,
  },
  userInfo: { flex: 1 },
  userName: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 14,
    color: "#F1F5F9",
  },
  userEmail: {
    fontFamily: "Exo2_400Regular",
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  permsBlock: {
    width: "100%",
    backgroundColor: "#161B22",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E293B",
    padding: 14,
    gap: 8,
  },
  permsTitle: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 12,
    color: "#64748B",
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  permRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  permText: {
    fontFamily: "Exo2_400Regular",
    fontSize: 13,
    color: "#CBD5E1",
    flex: 1,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  btnCancel: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancelText: {
    fontFamily: "Exo2_600SemiBold",
    fontSize: 15,
    color: "#64748B",
  },
  btnAllow: {
    flex: 2,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnAllowText: {
    fontFamily: "Exo2_700Bold",
    fontSize: 15,
    color: "#fff",
    letterSpacing: 0.5,
  },
  disclaimer: {
    fontFamily: "Exo2_400Regular",
    fontSize: 10,
    color: "#334155",
    textAlign: "center",
    lineHeight: 15,
    marginTop: -4,
  },
});
