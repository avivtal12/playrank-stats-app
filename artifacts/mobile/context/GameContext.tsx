import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { User } from "./AuthContext";

export interface Match {
  id: string;
  date: string;
  game: string;
  leagueId: string | null;
  leagueName: string | null;
  uploadedById: string;
  uploadedByUsername: string;
  opponentUsername: string;
  myScore: number;
  opponentScore: number;
  myGoals: number;
  myAssists: number;
  mySaves: number;
  screenshotUri: string | null;
  status: "pending" | "approved" | "rejected";
  psrChange: number;
}

export interface League {
  id: string;
  name: string;
  game: string;
  description: string;
  createdById: string;
  memberIds: string[];
  createdAt: string;
  matchCount: number;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  platform: string;
  psr: number;
  wins: number;
  losses: number;
  rank: number;
  favoriteGame: string;
}

interface GameContextValue {
  matches: Match[];
  leagues: League[];
  leaderboard: LeaderboardEntry[];
  isLoading: boolean;
  uploadMatch: (data: UploadMatchData, currentUser: User) => Promise<void>;
  createLeague: (data: CreateLeagueData, currentUser: User) => Promise<void>;
  joinLeague: (leagueId: string, currentUser: User) => Promise<void>;
  getMyMatches: (userId: string) => Match[];
  refreshAll: () => Promise<void>;
}

export interface UploadMatchData {
  game: string;
  leagueId: string | null;
  leagueName?: string | null;
  opponentUsername: string;
  myScore: number;
  opponentScore: number;
  myGoals: number;
  myAssists: number;
  mySaves: number;
  screenshotUri: string | null;
}

export interface CreateLeagueData {
  name: string;
  game: string;
  description: string;
}

const STORAGE_MATCHES = "PLAYRANK_MATCHES";
const STORAGE_LEAGUES = "PLAYRANK_LEAGUES";
const STORAGE_SEEDED = "PLAYRANK_SEEDED_V2";
const STORAGE_USERS = "PLAYRANK_USERS";

const MOCK_PLAYERS: User[] = [
  { id: "p1", username: "NeonBlaze", email: "neon@pr.gg", platform: "PS5", psr: 2480, wins: 94, losses: 21, goals: 312, assists: 88, saves: 142, favoriteGame: "Rocket League", joinedAt: "2024-01-10T00:00:00Z" },
  { id: "p2", username: "ShadowStrike", email: "shadow@pr.gg", platform: "PC", psr: 2310, wins: 87, losses: 28, goals: 201, assists: 120, saves: 95, favoriteGame: "Valorant", joinedAt: "2024-01-15T00:00:00Z" },
  { id: "p3", username: "VoltKing", email: "volt@pr.gg", platform: "Xbox Series X", psr: 2180, wins: 79, losses: 33, goals: 278, assists: 67, saves: 110, favoriteGame: "Rocket League", joinedAt: "2024-02-01T00:00:00Z" },
  { id: "p4", username: "IceFury", email: "ice@pr.gg", platform: "PC", psr: 2050, wins: 71, losses: 38, goals: 189, assists: 95, saves: 78, favoriteGame: "FIFA 24", joinedAt: "2024-02-10T00:00:00Z" },
  { id: "p5", username: "PhoenixAce", email: "phoenix@pr.gg", platform: "PS5", psr: 1940, wins: 64, losses: 42, goals: 221, assists: 44, saves: 130, favoriteGame: "Rocket League", joinedAt: "2024-02-20T00:00:00Z" },
  { id: "p6", username: "StormRider", email: "storm@pr.gg", platform: "Switch", psr: 1820, wins: 58, losses: 47, goals: 156, assists: 72, saves: 88, favoriteGame: "Fortnite", joinedAt: "2024-03-01T00:00:00Z" },
  { id: "p7", username: "CrimsonFox", email: "crimson@pr.gg", platform: "Xbox Series X", psr: 1710, wins: 52, losses: 51, goals: 143, assists: 61, saves: 65, favoriteGame: "Call of Duty", joinedAt: "2024-03-10T00:00:00Z" },
  { id: "p8", username: "ArcticWolf", email: "arctic@pr.gg", platform: "PS5", psr: 1590, wins: 45, losses: 56, goals: 118, assists: 83, saves: 57, favoriteGame: "FIFA 24", joinedAt: "2024-03-20T00:00:00Z" },
  { id: "p9", username: "ThunderFist", email: "thunder@pr.gg", platform: "PC", psr: 1450, wins: 38, losses: 62, goals: 97, assists: 39, saves: 44, favoriteGame: "Street Fighter 6", joinedAt: "2024-04-01T00:00:00Z" },
  { id: "p10", username: "GhostByte", email: "ghost@pr.gg", platform: "Xbox One", psr: 1320, wins: 31, losses: 68, goals: 88, assists: 29, saves: 37, favoriteGame: "Call of Duty", joinedAt: "2024-04-10T00:00:00Z" },
  { id: "p11", username: "NovaStar", email: "nova@pr.gg", platform: "PS4", psr: 1190, wins: 24, losses: 74, goals: 67, assists: 22, saves: 29, favoriteGame: "Fortnite", joinedAt: "2024-04-20T00:00:00Z" },
  { id: "p12", username: "BlazeTitan", email: "blaze@pr.gg", platform: "PC", psr: 1040, wins: 17, losses: 81, goals: 44, assists: 18, saves: 22, favoriteGame: "Valorant", joinedAt: "2024-05-01T00:00:00Z" },
];

const MOCK_LEAGUES: League[] = [
  { id: "l1", name: "Rocket League Premier", game: "Rocket League", description: "Top tier Rocket League competition across all platforms.", createdById: "p1", memberIds: ["p1", "p3", "p5"], createdAt: "2024-01-20T00:00:00Z", matchCount: 47 },
  { id: "l2", name: "FIFA Champions Cup", game: "FIFA 24", description: "The ultimate FIFA league for serious competitors.", createdById: "p4", memberIds: ["p4", "p8"], createdAt: "2024-02-15T00:00:00Z", matchCount: 32 },
  { id: "l3", name: "FPS Dominance League", game: "Call of Duty", description: "Cross-platform FPS rivalry at its finest.", createdById: "p2", memberIds: ["p2", "p7", "p10"], createdAt: "2024-03-05T00:00:00Z", matchCount: 28 },
];

const MOCK_MATCHES: Match[] = [
  { id: "m1", date: new Date(Date.now() - 86400000).toISOString(), game: "Rocket League", leagueId: "l1", leagueName: "Rocket League Premier", uploadedById: "p1", uploadedByUsername: "NeonBlaze", opponentUsername: "VoltKing", myScore: 4, opponentScore: 2, myGoals: 4, myAssists: 1, mySaves: 3, screenshotUri: null, status: "approved", psrChange: 32 },
  { id: "m2", date: new Date(Date.now() - 172800000).toISOString(), game: "Rocket League", leagueId: "l1", leagueName: "Rocket League Premier", uploadedById: "p1", uploadedByUsername: "NeonBlaze", opponentUsername: "PhoenixAce", myScore: 2, opponentScore: 3, myGoals: 2, myAssists: 2, mySaves: 5, screenshotUri: null, status: "approved", psrChange: -14 },
  { id: "m3", date: new Date(Date.now() - 259200000).toISOString(), game: "Rocket League", leagueId: null, leagueName: null, uploadedById: "p3", uploadedByUsername: "VoltKing", opponentUsername: "IceFury", myScore: 5, opponentScore: 1, myGoals: 5, myAssists: 0, mySaves: 2, screenshotUri: null, status: "approved", psrChange: 38 },
];

function computePSRChange(won: boolean, goalDiff: number, goals: number, assists: number, saves: number): number {
  let delta = won ? 30 : -15;
  delta += Math.max(-8, Math.min(8, goalDiff * 2));
  delta += goals * 1.5 + assists * 0.8 + saves * 0.5;
  return Math.round(delta);
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    init();
  }, []);

  const buildLeaderboard = useCallback((users: User[]): LeaderboardEntry[] => {
    return users
      .sort((a, b) => b.psr - a.psr)
      .map((u, i) => ({
        userId: u.id,
        username: u.username,
        platform: u.platform,
        psr: u.psr,
        wins: u.wins,
        losses: u.losses,
        rank: i + 1,
        favoriteGame: u.favoriteGame,
      }));
  }, []);

  const init = async () => {
    try {
      const seeded = await AsyncStorage.getItem(STORAGE_SEEDED);
      if (!seeded) {
        await AsyncStorage.setItem(STORAGE_USERS, JSON.stringify(MOCK_PLAYERS));
        await AsyncStorage.setItem(STORAGE_MATCHES, JSON.stringify(MOCK_MATCHES));
        await AsyncStorage.setItem(STORAGE_LEAGUES, JSON.stringify(MOCK_LEAGUES));
        await AsyncStorage.setItem(STORAGE_SEEDED, "true");
        setMatches(MOCK_MATCHES);
        setLeagues(MOCK_LEAGUES);
        setLeaderboard(buildLeaderboard(MOCK_PLAYERS));
      } else {
        await refreshAll();
        return;
      }
    } catch (_) {}
    setIsLoading(false);
  };

  const refreshAll = useCallback(async () => {
    try {
      const [mr, lr, ur] = await Promise.all([
        AsyncStorage.getItem(STORAGE_MATCHES),
        AsyncStorage.getItem(STORAGE_LEAGUES),
        AsyncStorage.getItem(STORAGE_USERS),
      ]);
      const allMatches: Match[] = mr ? JSON.parse(mr) : [];
      const allLeagues: League[] = lr ? JSON.parse(lr) : [];
      const allUsers: User[] = ur ? JSON.parse(ur) : [];
      setMatches(allMatches);
      setLeagues(allLeagues);
      setLeaderboard(buildLeaderboard(allUsers));
    } catch (_) {}
    setIsLoading(false);
  }, [buildLeaderboard]);

  const getMyMatches = useCallback((userId: string) => {
    return matches.filter((m) => m.uploadedById === userId);
  }, [matches]);

  const uploadMatch = useCallback(async (data: UploadMatchData, currentUser: User) => {
    const won = data.myScore > data.opponentScore;
    const goalDiff = data.myScore - data.opponentScore;
    const psrChange = computePSRChange(won, goalDiff, data.myGoals, data.myAssists, data.mySaves);

    const leagueName = data.leagueId
      ? leagues.find((l) => l.id === data.leagueId)?.name ?? null
      : null;

    const match: Match = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      date: new Date().toISOString(),
      game: data.game,
      leagueId: data.leagueId,
      leagueName,
      uploadedById: currentUser.id,
      uploadedByUsername: currentUser.username,
      opponentUsername: data.opponentUsername,
      myScore: data.myScore,
      opponentScore: data.opponentScore,
      myGoals: data.myGoals,
      myAssists: data.myAssists,
      mySaves: data.mySaves,
      screenshotUri: data.screenshotUri,
      status: "pending",
      psrChange,
    };

    const existing = await AsyncStorage.getItem(STORAGE_MATCHES);
    const all: Match[] = existing ? JSON.parse(existing) : [];
    all.unshift(match);
    await AsyncStorage.setItem(STORAGE_MATCHES, JSON.stringify(all));

    const usersRaw = await AsyncStorage.getItem(STORAGE_USERS);
    const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
    const idx = users.findIndex((u) => u.id === currentUser.id);
    if (idx !== -1) {
      users[idx].psr = Math.max(0, users[idx].psr + psrChange);
      users[idx].wins += won ? 1 : 0;
      users[idx].losses += won ? 0 : 1;
      users[idx].goals += data.myGoals;
      users[idx].assists += data.myAssists;
      users[idx].saves += data.mySaves;
      await AsyncStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    }

    setMatches((prev) => [match, ...prev]);
    setLeaderboard(buildLeaderboard(users));
  }, [leagues, buildLeaderboard]);

  const createLeague = useCallback(async (data: CreateLeagueData, currentUser: User) => {
    const league: League = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      name: data.name,
      game: data.game,
      description: data.description,
      createdById: currentUser.id,
      memberIds: [currentUser.id],
      createdAt: new Date().toISOString(),
      matchCount: 0,
    };
    const existing = await AsyncStorage.getItem(STORAGE_LEAGUES);
    const all: League[] = existing ? JSON.parse(existing) : [];
    all.push(league);
    await AsyncStorage.setItem(STORAGE_LEAGUES, JSON.stringify(all));
    setLeagues((prev) => [...prev, league]);
  }, []);

  const joinLeague = useCallback(async (leagueId: string, currentUser: User) => {
    const existing = await AsyncStorage.getItem(STORAGE_LEAGUES);
    const all: League[] = existing ? JSON.parse(existing) : [];
    const idx = all.findIndex((l) => l.id === leagueId);
    if (idx !== -1 && !all[idx].memberIds.includes(currentUser.id)) {
      all[idx].memberIds.push(currentUser.id);
      await AsyncStorage.setItem(STORAGE_LEAGUES, JSON.stringify(all));
      setLeagues(all);
    }
  }, []);

  return (
    <GameContext.Provider value={{ matches, leagues, leaderboard, isLoading, uploadMatch, createLeague, joinLeague, getMyMatches, refreshAll }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be inside GameProvider");
  return ctx;
}
