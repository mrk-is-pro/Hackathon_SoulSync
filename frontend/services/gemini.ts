/**
 * SoulSync AI Service  —  services/gemini.ts
 *
 * All AI calls go through the backend proxy at /api/ai/*
 * The Gemini API key is stored server-side only — never exposed to the browser.
 */

import { getToken } from './api';

const BASE_URL = 'http://localhost:4000/api';

// ─── Fallback responses ────────────────────────────────────────────────────────

const FALLBACK_CHAT =
  "I'm here for you. My connection flickered for a moment, but I'm still listening — could you try sharing that again?";

const FALLBACK_AFFIRMATIONS = [
  'You are allowed to take life one gentle step at a time.',
  'Even quiet progress is still progress.',
  'You are stronger than this moment feels.',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function authHeaders(): Record<string, string> {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ─── Streaming chat ───────────────────────────────────────────────────────────

/**
 * Streams POST /api/ai/chat via SSE. Calls onChunk with each text fragment.
 * Returns the full assembled text.
 */
export async function getGeminiResponseStream(
  userMessage: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  onChunk: (chunk: string) => void,
): Promise<string> {
  try {
    const response = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        message: userMessage,
        history: history.map(h => ({ role: h.role, text: h.parts.map(p => p.text).join('') })),
      }),
    });

    if (!response.ok || !response.body) {
      onChunk(FALLBACK_CHAT);
      return FALLBACK_CHAT;
    }

    const reader  = response.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') continue;
        try {
          const parsed = JSON.parse(data);
          if (parsed.text) {
            accumulated += parsed.text;
            onChunk(parsed.text);
          }
        } catch { /* ignore malformed SSE lines */ }
      }
    }

    return accumulated || FALLBACK_CHAT;
  } catch (err) {
    console.error('AI stream error:', err);
    onChunk(FALLBACK_CHAT);
    return FALLBACK_CHAT;
  }
}

/** Non-streaming version — collects the full response. */
export async function getGeminiResponse(
  userMessage: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
): Promise<string> {
  let full = '';
  await getGeminiResponseStream(userMessage, history, chunk => { full += chunk; });
  return full;
}

// ─── Affirmations ─────────────────────────────────────────────────────────────

export async function getAffirmations(mood: string): Promise<string[]> {
  try {
    const response = await fetch(`${BASE_URL}/ai/affirmations`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ mood }),
    });
    if (!response.ok) return FALLBACK_AFFIRMATIONS;
    const data = await response.json();
    return Array.isArray(data.affirmations) && data.affirmations.length > 0
      ? data.affirmations
      : FALLBACK_AFFIRMATIONS;
  } catch {
    return FALLBACK_AFFIRMATIONS;
  }
}
