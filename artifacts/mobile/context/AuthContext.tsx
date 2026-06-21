import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Platform = "PS5" | "Xbox Series X" | "PC" | "Switch" | "PS4" | "Xbox One";

export interface User {
  id: string;
  username: string;
  email: string;
  platform: Platform;
  psr: number;
  wins: number;
  losses: number;
  goals: number;
  assists: number;
  saves: number;
  favoriteGame: string;
  joinedAt: string;
  // Profile setup fields
  nickname?: string;
  favoriteTeam?: string;
  country?: string;
  avatar?: string;
  profileComplete?: boolean;
}

export type SocialPlatform = "google" | "apple" | "playstation" | "xbox" | "facebook";

export interface SocialData {
  platform: SocialPlatform;
  name: string;
  email: string;
  nickname: string;
  avatar?: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  socialLogin: (data: SocialData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  platform: Platform;
  favoriteGame: string;
}

const STORAGE_USERS = "PLAYRANK_USERS";
const STORAGE_CURRENT = "PLAYRANK_CURRENT_USER";
const STORAGE_PASSWORDS = "PLAYRANK_PASSWORDS";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentId = await AsyncStorage.getItem(STORAGE_CURRENT);
      if (currentId) {
        const usersRaw = await AsyncStorage.getItem(STORAGE_USERS);
        const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
        const found = users.find((u) => u.id === currentId);
        if (found) setUser(found);
      }
    } catch (_) {}
    setIsLoading(false);
  };

  const login = useCallback(async (email: string, password: string) => {
    const usersRaw = await AsyncStorage.getItem(STORAGE_USERS);
    const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { success: false, error: "No account found with that email." };

    const pwRaw = await AsyncStorage.getItem(STORAGE_PASSWORDS);
    const passwords: Record<string, string> = pwRaw ? JSON.parse(pwRaw) : {};
    if (passwords[found.id] !== password) return { success: false, error: "Incorrect password." };

    await AsyncStorage.setItem(STORAGE_CURRENT, found.id);
    setUser(found);
    return { success: true };
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    const usersRaw = await AsyncStorage.getItem(STORAGE_USERS);
    const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];

    if (users.find((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { success: false, error: "Email already registered." };
    }
    if (users.find((u) => u.username.toLowerCase() === data.username.toLowerCase())) {
      return { success: false, error: "Username already taken." };
    }

    const newUser: User = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
      username: data.username,
      email: data.email,
      platform: data.platform,
      psr: 1000,
      wins: 0,
      losses: 0,
      goals: 0,
      assists: 0,
      saves: 0,
      favoriteGame: data.favoriteGame,
      joinedAt: new Date().toISOString(),
    };

    const pwRaw = await AsyncStorage.getItem(STORAGE_PASSWORDS);
    const passwords: Record<string, string> = pwRaw ? JSON.parse(pwRaw) : {};
    passwords[newUser.id] = data.password;

    await AsyncStorage.setItem(STORAGE_USERS, JSON.stringify([...users, newUser]));
    await AsyncStorage.setItem(STORAGE_PASSWORDS, JSON.stringify(passwords));
    await AsyncStorage.setItem(STORAGE_CURRENT, newUser.id);
    setUser(newUser);
    return { success: true };
  }, []);

  const socialLogin = useCallback(async (data: SocialData) => {
    const usersRaw = await AsyncStorage.getItem(STORAGE_USERS);
    const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
    const existing = users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (existing) {
      await AsyncStorage.setItem(STORAGE_CURRENT, existing.id);
      setUser(existing);
      return;
    }
    const platformMap: Record<SocialPlatform, Platform> = {
      google: "PC",
      apple: "PC",
      playstation: "PS5",
      xbox: "Xbox Series X",
      facebook: "PC",
    };
    const newUser: User = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
      username: data.nickname,
      email: data.email,
      platform: platformMap[data.platform],
      psr: 1000,
      wins: 0,
      losses: 0,
      goals: 0,
      assists: 0,
      saves: 0,
      favoriteGame: "FIFA",
      joinedAt: new Date().toISOString(),
      nickname: data.nickname,
      avatar: data.avatar,
      profileComplete: false,
    };
    await AsyncStorage.setItem(STORAGE_USERS, JSON.stringify([...users, newUser]));
    await AsyncStorage.setItem(STORAGE_CURRENT, newUser.id);
    setUser(newUser);
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_CURRENT);
    setUser(null);
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    const usersRaw = await AsyncStorage.getItem(STORAGE_USERS);
    const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) users[idx] = updated;
    else users.push(updated);
    await AsyncStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    setUser(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, socialLogin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
