
export enum Mood {
  SAD = 'Sad',
  ANGRY = 'Angry',
  LONELY = 'Lonely',
  HAPPY = 'Happy',
  MOTIVATED = 'Motivated',
  ANXIOUS = 'Anxious',
  STRESSED = 'Stressed',
  LOVE = 'Love',
  EXCITED = 'Excited'
}

export interface Message {
  id: string;
  sender: 'user' | 'ai' | 'counselor';
  text: string;
  timestamp: Date;
  isCrisis?: boolean;
}

export interface CommunityMessage {
  id: string;
  user: string;
  text: string;
  mood: Mood;
  timestamp: Date;
  isProfessional?: boolean;
}

export interface Counselor {
  id: string;
  name: string;
  specialty: string;
  imageUrl: string;
  status: 'online' | 'offline';
  bio: string;
}

export interface Appointment {
  id: string;
  counselorId: string;
  timestamp: Date;
  modality: 'video' | 'audio' | 'chat';
  status: 'confirmed' | 'pending' | 'completed';
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'breathing' | 'journaling' | 'affirmation' | 'music';
}

export interface SoundTrack {
  id: string;
  name: string;
  icon: string;
  url: string;
  suggestedMoods: Mood[];
}

export interface GlobalAudioState {
  activeSounds: Record<string, { playing: boolean; volume: number; buffering?: boolean }>;
  remainingTime: number | null;
}

export interface MoodLogEntry {
  id: string;
  score: number; // 1-10
  timestamp: Date;
  factors: string[];
  note?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: number;
  type: 'points' | 'streak' | 'tools' | 'community';
}

export interface UserStats {
  points: number;
  streak: number;
  lastLogDate?: string;
  badges: string[]; // IDs of unlocked badges
}
