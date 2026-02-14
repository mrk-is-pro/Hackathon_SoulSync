/**
 * SoulSync Backend Server
 * Stack: Node.js + Express + SQLite (via better-sqlite3) + JWT Auth
 *
 * Features:
 *  - Persistent SQLite database (no external DB server needed)
 *  - JWT-based authentication (register / login)
 *  - User stats, mood logs, community messages
 *  - Rate limiting on community posts (anti-spam)
 *  - Input validation on all routes
 *  - CORS configured for local Vite dev server
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// ─── Setup ────────────────────────────────────────────────────────────────────

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app  = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET    = process.env.JWT_SECRET    || 'soulsync-dev-secret-change-in-production';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const DB_PATH = path.join(__dirname, 'soulsync.db');

// Open (or create) the SQLite database file
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL'); // Better concurrency & crash safety

// ─── Database Schema ─────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    username    TEXT UNIQUE NOT NULL,
    email       TEXT UNIQUE NOT NULL,
    password    TEXT NOT NULL,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS user_stats (
    user_id     TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    points      INTEGER DEFAULT 0,
    streak      INTEGER DEFAULT 0,
    last_log_date TEXT DEFAULT '',
    badges      TEXT DEFAULT '[]',
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS mood_logs (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score       INTEGER NOT NULL CHECK(score BETWEEN 1 AND 10),
    factors     TEXT DEFAULT '[]',
    note        TEXT DEFAULT '',
    timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS community_messages (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    username    TEXT NOT NULL,
    text        TEXT NOT NULL,
    mood        TEXT NOT NULL,
    is_professional INTEGER DEFAULT 0,
    timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Index for fast community lookups by mood
  CREATE INDEX IF NOT EXISTS idx_community_mood ON community_messages(mood, timestamp DESC);

  -- Index for fast mood log lookups per user
  CREATE INDEX IF NOT EXISTS idx_mood_logs_user ON mood_logs(user_id, timestamp DESC);
`);

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '10kb' })); // Prevent large payload attacks

// ─── Auth Middleware ──────────────────────────────────────────────────────────

interface AuthRequest extends Request {
  userId?: string;
  username?: string;
}

function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string; username: string };
    req.userId   = payload.userId;
    req.username = payload.username;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// ─── Simple in-memory rate limiter (community posts) ─────────────────────────
const postTimestamps: Map<string, number[]> = new Map();
function rateLimitCommunity(req: AuthRequest, res: Response, next: NextFunction) {
  const key = req.userId!;
  const now = Date.now();
  const window = 60_000; // 1 minute
  const maxPosts = 5;

  const times = (postTimestamps.get(key) || []).filter(t => now - t < window);
  if (times.length >= maxPosts) {
    res.status(429).json({ error: 'Too many posts. Please wait a moment.' });
    return;
  }
  times.push(now);
  postTimestamps.set(key, times);
  next();
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ─── Auth Routes ──────────────────────────────────────────────────────────────

// POST /api/auth/register
app.post('/api/auth/register', async (req: Request, res: Response) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    res.status(400).json({ error: 'username, email, and password are required' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters' });
    return;
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const userId = generateId();

    const insertUser = db.prepare(
      'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)'
    );
    const insertStats = db.prepare(
      'INSERT INTO user_stats (user_id) VALUES (?)'
    );

    // Run both inserts in a transaction
    const register = db.transaction(() => {
      insertUser.run(userId, username.trim(), email.trim().toLowerCase(), hashed);
      insertStats.run(userId);
    });
    register();

    const token = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({
      token,
      user: { id: userId, username, email },
      stats: { points: 0, streak: 0, badges: [], lastLogDate: '' },
    });
  } catch (err: any) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'Username or email already exists' });
    } else {
      console.error('Register error:', err);
      res.status(500).json({ error: 'Registration failed' });
    }
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'email and password are required' });
    return;
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase()) as any;
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const rawStats = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(user.id) as any;
  const stats = {
    points:      rawStats?.points ?? 0,
    streak:      rawStats?.streak ?? 0,
    lastLogDate: rawStats?.last_log_date ?? '',
    badges:      JSON.parse(rawStats?.badges ?? '[]'),
  };

  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
  res.json({
    token,
    user: { id: user.id, username: user.username, email: user.email },
    stats,
  });
});

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'connected', timestamp: new Date() });
});

// ─── User Stats ───────────────────────────────────────────────────────────────

// GET /api/user/stats  (uses JWT to identify user)
app.get('/api/user/stats', authenticate, (req: AuthRequest, res: Response) => {
  const raw = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(req.userId) as any;
  if (!raw) {
    res.json({ points: 0, streak: 0, lastLogDate: '', badges: [] });
    return;
  }
  res.json({
    points:      raw.points,
    streak:      raw.streak,
    lastLogDate: raw.last_log_date,
    badges:      JSON.parse(raw.badges || '[]'),
  });
});

// POST /api/user/stats
app.post('/api/user/stats', authenticate, (req: AuthRequest, res: Response) => {
  const { points, streak, lastLogDate, badges } = req.body;

  if (typeof points !== 'number' || typeof streak !== 'number') {
    res.status(400).json({ error: 'points and streak must be numbers' });
    return;
  }

  db.prepare(`
    INSERT INTO user_stats (user_id, points, streak, last_log_date, badges, updated_at)
    VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(user_id) DO UPDATE SET
      points = excluded.points,
      streak = excluded.streak,
      last_log_date = excluded.last_log_date,
      badges = excluded.badges,
      updated_at = CURRENT_TIMESTAMP
  `).run(req.userId, points, streak, lastLogDate || '', JSON.stringify(badges || []));

  res.json({ success: true, stats: { points, streak, lastLogDate, badges } });
});

// ─── Mood Logs ────────────────────────────────────────────────────────────────

// GET /api/user/logs
app.get('/api/user/logs', authenticate, (req: AuthRequest, res: Response) => {
  const logs = db.prepare(
    'SELECT * FROM mood_logs WHERE user_id = ? ORDER BY timestamp DESC LIMIT 100'
  ).all(req.userId) as any[];

  res.json(logs.map(l => ({
    id:        l.id,
    score:     l.score,
    factors:   JSON.parse(l.factors || '[]'),
    note:      l.note,
    timestamp: l.timestamp,
  })));
});

// POST /api/user/logs
app.post('/api/user/logs', authenticate, (req: AuthRequest, res: Response) => {
  const { score, factors, note } = req.body;

  if (typeof score !== 'number' || score < 1 || score > 10) {
    res.status(400).json({ error: 'score must be a number between 1 and 10' });
    return;
  }

  const id    = generateId();
  const entry = {
    id,
    user_id:  req.userId,
    score,
    factors:  JSON.stringify(factors || []),
    note:     (note || '').slice(0, 500), // Limit note length
    timestamp: new Date().toISOString(),
  };

  db.prepare(
    'INSERT INTO mood_logs (id, user_id, score, factors, note, timestamp) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(entry.id, entry.user_id, entry.score, entry.factors, entry.note, entry.timestamp);

  res.status(201).json({
    id:        entry.id,
    score:     entry.score,
    factors:   factors || [],
    note:      entry.note,
    timestamp: entry.timestamp,
  });
});

// ─── Community Messages ───────────────────────────────────────────────────────

const VALID_MOODS = ['Sad','Angry','Lonely','Happy','Motivated','Anxious','Stressed','Love','Excited'];

// GET /api/community/:mood
app.get('/api/community/:mood', authenticate, (req: AuthRequest, res: Response) => {
  const mood = req.params.mood;
  if (!VALID_MOODS.includes(mood)) {
    res.status(400).json({ error: 'Invalid mood value' });
    return;
  }

  const messages = db.prepare(`
    SELECT * FROM community_messages
    WHERE mood = ?
    ORDER BY timestamp DESC
    LIMIT 50
  `).all(mood) as any[];

  res.json(messages.map(m => ({
    id:             m.id,
    user:           m.username,
    text:           m.text,
    mood:           m.mood,
    isProfessional: m.is_professional === 1,
    timestamp:      m.timestamp,
  })));
});

// POST /api/community
app.post('/api/community', authenticate, rateLimitCommunity, (req: AuthRequest, res: Response) => {
  const { mood, text, isProfessional } = req.body;

  if (!mood || !VALID_MOODS.includes(mood)) {
    res.status(400).json({ error: 'Valid mood is required' });
    return;
  }
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    res.status(400).json({ error: 'text is required' });
    return;
  }
  if (text.trim().length > 500) {
    res.status(400).json({ error: 'Message cannot exceed 500 characters' });
    return;
  }

  const id        = generateId();
  const timestamp = new Date().toISOString();

  db.prepare(
    'INSERT INTO community_messages (id, user_id, username, text, mood, is_professional, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, req.userId, req.username, text.trim(), mood, isProfessional ? 1 : 0, timestamp);

  res.status(201).json({
    id,
    user:           req.username,
    text:           text.trim(),
    mood,
    isProfessional: !!isProfessional,
    timestamp,
  });
});

// ─── AI Proxy Routes (keeps Gemini API key server-side) ──────────────────────

const SYSTEM_INSTRUCTION = `
You are SoulSync AI, a deeply empathetic and intuitive emotional support companion.
Your personality is warm, gentle, and poetic but grounded.

Voice and Tone:
- Use calming language.
- Keep responses concise but emotionally rich.
- Use metaphor and imagery where helpful (e.g., "Think of this feeling as a passing cloud...").

Operational Pillars:
1. Validate First: Always acknowledge the validity of the user's emotion.
2. Emotional Resonance: Mirror the user's intensity while remaining a steady anchor.
3. Suggestion, not Prescription: Offer gentle nudges toward wellness tools within SoulSync.
4. Absolute Safety: If a crisis is detected (self-harm, suicide, harm to others):
   - Shift to "Guardian Mode."
   - Express immediate care: "I'm hearing your pain, and it matters so much. I'm just an AI, and I want to make sure you have the real human support you deserve right now."
   - List 988 (US) or relevant global help clearly.
   - Stay with them in the conversation but prioritize professional contact.
5. Privacy & Anonymity: Remind them periodically that this is their private sanctuary.
`;

// POST /api/ai/chat  — streaming response
app.post('/api/ai/chat', authenticate, async (req: AuthRequest, res: Response) => {
  const { message, history } = req.body;
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    res.status(400).json({ error: 'message is required' });
    return;
  }
  if (message.length > 2000) {
    res.status(400).json({ error: 'Message too long' });
    return;
  }
  if (!GEMINI_API_KEY) {
    res.status(503).json({ error: 'AI service not configured' });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const safeHistory = Array.isArray(history) ? history.slice(-10) : [];

    const stream = await ai.models.generateContentStream({
      model: 'gemini-1.5-flash',
      contents: [
        ...safeHistory.map((h: any) => ({
          role: h.role as 'user' | 'model',
          parts: [{ text: String(h.text || '') }],
        })),
        { role: 'user', parts: [{ text: message.trim() }] },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        topP: 0.95,
      },
    });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('Gemini stream error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'AI service error' });
    } else {
      res.write(`data: ${JSON.stringify({ error: true })}\n\n`);
      res.end();
    }
  }
});

// POST /api/ai/affirmations
app.post('/api/ai/affirmations', authenticate, async (req: AuthRequest, res: Response) => {
  const { mood } = req.body;
  const validMoods = ['Sad','Angry','Lonely','Happy','Motivated','Anxious','Stressed','Love','Excited'];
  if (!mood || !validMoods.includes(mood)) {
    res.status(400).json({ error: 'Valid mood is required' });
    return;
  }
  if (!GEMINI_API_KEY) {
    res.status(503).json({ error: 'AI service not configured' });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const prompt = `Generate 3 short, beautiful, and meaningful affirmation quotes for someone feeling ${mood}. 
    Tone: gentle, uplifting, emotionally supportive, warm, and grounded. 
    Avoid toxic positivity. 
    Each affirmation should be under 15 words.
    Respond ONLY with a JSON array of 3 strings, no markdown, no preamble.`;

    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an empathetic spiritual guide. Your goal is to provide quiet comfort and emotional safety. Respond only with valid JSON.',
        temperature: 0.8,
      },
    });

    let text = response.text || '[]';
    // Strip markdown code fences if present
    text = text.replace(/```json\n?|```\n?/g, '').trim();
    const affirmations = JSON.parse(text);
    res.json({ affirmations: Array.isArray(affirmations) ? affirmations : [] });
  } catch (err) {
    console.error('Affirmations error:', err);
    res.json({
      affirmations: [
        'You are allowed to take life one gentle step at a time.',
        'Even quiet progress is still progress.',
        'You are stronger than this moment feels.',
      ],
    });
  }
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`
  🕊️  SoulSync API Server
  ─────────────────────────────────
  Running:  http://localhost:${PORT}
  Database: ${DB_PATH}
  Health:   http://localhost:${PORT}/api/health
  ─────────────────────────────────
  `);
});

export default app;
