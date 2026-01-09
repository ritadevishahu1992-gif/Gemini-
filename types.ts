
export enum AppTab {
  DASHBOARD = 'dashboard',
  LIVE_VOICE = 'live-voice',
  IMAGE_STUDIO = 'image-studio',
  VIDEO_STUDIO = 'video-studio',
  CHAT = 'chat',
  ANALYSIS = 'analysis',
  SPEECH = 'speech',
  SAVED_SESSIONS = 'saved-sessions'
}

export interface User {
  email: string;
  password?: string;
  id: string;
}

export interface SavedSession {
  id: string;
  userId: string;
  type: 'chat' | 'image' | 'video' | 'analysis';
  title: string;
  timestamp: number;
  data: any; // Serialized state
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
  groundingSources?: any[];
  images?: string[];
  videos?: string[];
}

export interface ImageGenConfig {
  aspectRatio: "1:1" | "2:3" | "3:2" | "3:4" | "4:3" | "9:16" | "16:9" | "21:9";
  imageSize: "1K" | "2K" | "4K";
}

export interface VideoGenConfig {
  aspectRatio: '16:9' | '9:16';
  resolution: '720p' | '1080p';
}

export interface MediaFile {
  data: string; // base64
  mimeType: string;
  name: string;
}
