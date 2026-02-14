/**
 * SoulSync API Client  —  services/api.ts
 *
 * Drop this file into: src/services/api.ts  (replacing the original)
 *
 * Changes from the original:
 *  - Sends JWT Bearer token on every authenticated request
 *  - Adds register() and login() methods
 *  - All user data is now keyed by real userId from JWT, not a hardcoded string
 *  - localStorage is still used as an offline fallback (circuit-breaker pattern)
 *  - Token is persisted in localStorage so users stay logged in across refreshes
 */

import { Mood, CommunityMessage, UserStats, MoodLogEntry } from '../types';

// ─── Config ───────────────────────────────────────────────────────────────────

const BASE_URL = 'http://localhost:4000/api';

// ─── Token Storage ────────────────────────────────────────────────────────────

const TOKEN_KEY   = 'soulSync_token';
const USER_KEY    = 'soulSync_user';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  // Clear all per-user cached data so the next user starts fresh
  localStorage.removeItem('soulSync_stats');
  localStorage.removeItem('soulSync_moodLogs');
  // Clear community caches for all moods
  const moods = ['Sad','Angry','Lonely','Happy','Motivated','Anxious','Stressed','Love','Excited'];
  moods.forEach(mood => localStorage.removeItem(`soulSync_community_${mood}`));
}

export function getSavedUser(): { id: string; username: string; email: string } | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

function saveUser(user: { id: string; username: string; email: string }) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// ─── Core HTTP Helper ─────────────────────────────────────────────────────────

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (requiresAuth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// ─── API Object ───────────────────────────────────────────────────────────────

export const SoulSyncAPI = {

  // ── Health ─────────────────────────────────────────────────────────────────

  async checkHealth(): Promise<boolean> {
    try {
      const res = await request<{ status: string }>('/health', {}, false);
      return res.status === 'connected';
    } catch {
      return false;
    }
  },

  // ── Auth ───────────────────────────────────────────────────────────────────

  /**
   * Register a new account. Returns the new user + stats on success.
   */
  async register(
    username: string,
    email: string,
    password: string,
  ): Promise<{ user: { id: string; username: string; email: string }; stats: UserStats }> {
    const data = await request<{
      token: string;
      user: { id: string; username: string; email: string };
      stats: UserStats;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    }, false);

    setToken(data.token);
    saveUser(data.user);
    return { user: data.user, stats: data.stats };
  },

  /**
   * Login with email + password.
   */
  async login(
    email: string,
    password: string,
  ): Promise<{ user: { id: string; username: string; email: string }; stats: UserStats }> {
    const data = await request<{
      token: string;
      user: { id: string; username: string; email: string };
      stats: UserStats;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false);

    setToken(data.token);
    saveUser(data.user);
    return { user: data.user, stats: data.stats };
  },

  /**
   * Resume a previous session using the persisted token.
   * Falls back to localStorage-only mode if the backend is unreachable.
   */
  async resumeSession(): Promise<{
    user: { id: string; username: string; email: string } | null;
    stats: UserStats;
    isOnline: boolean;
  }> {
    const savedUser = getSavedUser();
    if (!savedUser || !getToken()) {
      return { user: null, stats: { points: 0, streak: 0, badges: [], lastLogDate: '' }, isOnline: false };
    }

    try {
      // Fetch fresh stats from backend and update local cache
      const stats = await request<UserStats>('/user/stats');
      localStorage.setItem('soulSync_stats', JSON.stringify(stats));
      return { user: savedUser, stats, isOnline: true };
    } catch {
      // Backend unreachable — serve the local cache
      const localStats = localStorage.getItem('soulSync_stats');
      return {
        user: savedUser,
        stats: localStats
          ? JSON.parse(localStats)
          : { points: 0, streak: 0, badges: [], lastLogDate: '' },
        isOnline: false,
      };
    }
  },

  logout() {
    clearToken();
  },

  // ── User Stats ─────────────────────────────────────────────────────────────

  async updateStats(stats: UserStats): Promise<UserStats> {
    try {
      await request('/user/stats', {
        method: 'POST',
        body: JSON.stringify(stats),
      });
      // Only update local cache after backend confirms the write
      localStorage.setItem('soulSync_stats', JSON.stringify(stats));
    } catch (err) {
      // Backend unreachable — still update local cache so offline UI is correct
      localStorage.setItem('soulSync_stats', JSON.stringify(stats));
      console.warn('Stats saved locally only (backend unreachable):', err);
    }
    return stats;
  },

  // ── Mood Logs ──────────────────────────────────────────────────────────────

  async getMoodLogs(): Promise<MoodLogEntry[]> {
    try {
      const logs = await request<MoodLogEntry[]>('/user/logs');
      // Cache locally so offline reads work
      localStorage.setItem('soulSync_moodLogs', JSON.stringify(logs));
      return logs;
    } catch {
      const saved = localStorage.getItem('soulSync_moodLogs');
      return saved ? JSON.parse(saved) : [];
    }
  },

  async saveMoodLog(entry: MoodLogEntry): Promise<MoodLogEntry> {
    try {
      const saved = await request<MoodLogEntry>('/user/logs', {
        method: 'POST',
        body: JSON.stringify({
          score:   entry.score,
          factors: entry.factors,
          note:    entry.note,
        }),
      });
      // Update local cache with the server's confirmed entry
      const cached = localStorage.getItem('soulSync_moodLogs');
      const existing: MoodLogEntry[] = cached ? JSON.parse(cached) : [];
      localStorage.setItem('soulSync_moodLogs', JSON.stringify([...existing, saved]));
      return saved;
    } catch {
      // Offline fallback — save locally so it shows up even without backend
      const cached = localStorage.getItem('soulSync_moodLogs');
      const existing: MoodLogEntry[] = cached ? JSON.parse(cached) : [];
      const updated = [...existing, entry];
      localStorage.setItem('soulSync_moodLogs', JSON.stringify(updated));
      return entry;
    }
  },

  // ── Community ──────────────────────────────────────────────────────────────

  async getCommunityMessages(mood: Mood): Promise<CommunityMessage[]> {
    try {
      const messages = await request<CommunityMessage[]>(`/community/${mood}`);
      localStorage.setItem(`soulSync_community_${mood}`, JSON.stringify(messages));
      return messages;
    } catch {
      const saved = localStorage.getItem(`soulSync_community_${mood}`);
      if (saved) return JSON.parse(saved);
      return [
        {
          id:            'local-1',
          user:          'SoulSync',
          text:          `You are not alone in feeling ${mood}. This space holds you.`,
          mood,
          timestamp:     new Date(),
          isProfessional: false,
        },
      ];
    }
  },

  async postCommunityMessage(msg: CommunityMessage): Promise<CommunityMessage> {
    try {
      return await request<CommunityMessage>('/community', {
        method: 'POST',
        body: JSON.stringify({
          mood:           msg.mood,
          text:           msg.text,
          isProfessional: msg.isProfessional,
        }),
      });
    } catch {
      // Offline: save locally
      const saved = await this.getCommunityMessages(msg.mood);
      const updated = [msg, ...saved];
      localStorage.setItem(`soulSync_community_${msg.mood}`, JSON.stringify(updated));
      return msg;
    }
  },
};
