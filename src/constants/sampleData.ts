import {
  MoodOption,
  MoodType,
  DiaryEntry,
  PublicStory,
  StoryComment,
  AppNotification,
  UserProfile,
  MessageThread,
  DirectMessage,
} from '../types';

export const MOOD_OPTIONS: MoodOption[] = [
  { id: 'peaceful', label: 'Peaceful', emoji: '🌊', color: '#5A9BD5', bgColor: '#E6F1FC', score: 5 },
  { id: 'grateful', label: 'Grateful', emoji: '🕊️', color: '#5AA882', bgColor: '#E8F6EF', score: 5 },
  { id: 'joyful', label: 'Joyful', emoji: '☀️', color: '#D99B52', bgColor: '#FDF4E7', score: 5 },
  { id: 'hopeful', label: 'Hopeful', emoji: '🌱', color: '#6AA89E', bgColor: '#E9F5F3', score: 4 },
  { id: 'reflective', label: 'Reflective', emoji: '🌙', color: '#7D8CC4', bgColor: '#ECEFFD', score: 3 },
  { id: 'melancholy', label: 'Melancholy', emoji: '🌧️', color: '#768FA8', bgColor: '#EAF0F6', score: 2 },
  { id: 'anxious', label: 'Anxious', emoji: '🍂', color: '#C2827A', bgColor: '#FAEDEB', score: 1 },
];

export const getMoodMeta = (mood: MoodType): MoodOption => {
  return MOOD_OPTIONS.find((m) => m.id === mood) ?? MOOD_OPTIONS[0];
};

export const STORY_TAGS = [
  'All',
  'Healing',
  'Gratitude',
  'Quiet Mornings',
  'Letting Go',
  'Growth',
  'Unsent Words',
] as const;

export const DAILY_PROMPTS = [
  'What small moment today made you feel quietly understood?',
  'If you could send a gentle note to yourself a year ago, what would it say?',
  'What is one weight you are ready to set down tonight?',
  'Describe a sound, scent, or light that brought you peace this week.',
  'What are three quiet things you are grateful for right now?',
];

export const SAMPLE_PUBLIC_PROFILES: Record<string, UserProfile> = {};
export const INITIAL_DIARY_ENTRIES: DiaryEntry[] = [];
export const INITIAL_PUBLIC_STORIES: PublicStory[] = [];
export const INITIAL_COMMENTS: StoryComment[] = [];
export const INITIAL_NOTIFICATIONS: AppNotification[] = [];
export const INITIAL_MESSAGE_THREADS: MessageThread[] = [];
export const INITIAL_DIRECT_MESSAGES: DirectMessage[] = [];
