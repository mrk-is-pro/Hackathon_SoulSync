
import React from 'react';
import { Mood, Tool, Counselor, Badge, SoundTrack } from './types';

export const MOOD_CONFIG: Record<Mood, { color: string; bg: string; icon: string; aura: string }> = {
  [Mood.SAD]: { color: 'text-blue-600', bg: 'bg-blue-50', icon: '💧', aura: 'rgba(59, 130, 246, 0.1)' },
  [Mood.ANGRY]: { color: 'text-rose-600', bg: 'bg-rose-50', icon: '🔥', aura: 'rgba(244, 63, 94, 0.1)' },
  [Mood.LONELY]: { color: 'text-indigo-600', bg: 'bg-indigo-50', icon: '☁️', aura: 'rgba(99, 102, 241, 0.1)' },
  [Mood.HAPPY]: { color: 'text-amber-600', bg: 'bg-amber-50', icon: '☀️', aura: 'rgba(245, 158, 11, 0.1)' },
  [Mood.MOTIVATED]: { color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '🚀', aura: 'rgba(16, 185, 129, 0.1)' },
  [Mood.ANXIOUS]: { color: 'text-orange-600', bg: 'bg-orange-50', icon: '🌪️', aura: 'rgba(249, 115, 22, 0.1)' },
  [Mood.STRESSED]: { color: 'text-purple-600', bg: 'bg-purple-50', icon: '⚖️', aura: 'rgba(168, 85, 247, 0.1)' },
  [Mood.LOVE]: { color: 'text-pink-600', bg: 'bg-pink-50', icon: '❤️', aura: 'rgba(244, 114, 182, 0.1)' },
  [Mood.EXCITED]: { color: 'text-teal-500', bg: 'bg-teal-50', icon: '✨', aura: 'rgba(20, 184, 166, 0.1)' },
};

export const TOOLS: Tool[] = [
  { id: '1', name: 'Infinite Bloom', description: 'Harmonize your breath with nature.', icon: '🌸', type: 'breathing' },
  { id: '2', name: 'Mirror Journal', description: 'Reflect on your inner light.', icon: '🪞', type: 'journaling' },
  { id: '3', name: 'Star Affirmations', description: 'Celestial words for self-love.', icon: '✨', type: 'affirmation' },
  { id: '4', name: 'Sound Sanctuary', description: 'Layered nature therapy.', icon: '🍃', type: 'music' },
];

export const SOUNDS: SoundTrack[] = [
  { id: 'rain', name: 'Rainy Zen', icon: '🌧️', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', suggestedMoods: [Mood.ANXIOUS, Mood.STRESSED] },
  { id: 'river', name: 'River Flow', icon: '🏞️', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', suggestedMoods: [Mood.SAD, Mood.LONELY] },
  { id: 'waves', name: 'Sea Echo', icon: '🌊', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', suggestedMoods: [Mood.STRESSED, Mood.ANGRY] },
  { id: 'forest', name: 'Forest Life', icon: '🐦', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', suggestedMoods: [Mood.HAPPY, Mood.MOTIVATED] },
];

export const COUNSELORS: Counselor[] = [
  {
    id: 'c1',
    name: 'Dr. Sarah Mitchell',
    specialty: 'Mindfulness & Resilience',
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200',
    status: 'online',
    bio: 'Guided by compassion, I help you find stillness in the chaos using evidence-based CBT and mindfulness practices.'
  },
  {
    id: 'c2',
    name: 'Marcus Chen',
    specialty: 'Relationships & Healing',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200',
    status: 'offline',
    bio: 'Together, we navigate the complex landscape of human connection and personal loss to find your path to peace.'
  },
  {
    id: 'c3',
    name: 'Elena Rodriguez',
    specialty: 'Youth & Identity Support',
    imageUrl: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&q=80&w=200&h=200',
    status: 'online',
    bio: 'Passionate about empowering young minds to embrace their authentic selves in a safe, judgment-free environment.'
  }
];

export const BADGES: Badge[] = [
  { id: 'b1', name: 'First Light', description: 'Log your mood for 3 days', icon: '🌅', requirement: 3, type: 'streak' },
  { id: 'b2', name: 'Inner Peace', description: 'Log mood for 7 days', icon: '🧘', requirement: 7, type: 'streak' },
  { id: 'b3', name: 'Soul Star', description: 'Earn 1,000 total points', icon: '⭐', requirement: 1000, type: 'points' },
  { id: 'b4', name: 'Zen Weaver', description: 'Complete 15 wellness exercises', icon: '🎐', requirement: 15, type: 'tools' },
  { id: 'b5', name: 'Safe Haven', description: 'Post 10 times in community', icon: '🏠', requirement: 10, type: 'community' },
];

export const CONTRIBUTING_FACTORS = [
  'Sleep', 'Work', 'Leisure', 'Health', 'Friends', 'Nature', 'Family', 'Creativity', 'Movement', 'Food'
];

export const POINT_VALUES = {
  MOOD_LOG: 100,
  COMMUNITY_POST: 50,
  TOOL_USE: 200,
  CHAT_INTERACTION: 10,
};

export const SYSTEM_INSTRUCTION = `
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
