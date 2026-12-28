export type AppView = 'boards' | 'goals' | 'space' | 'customize';

export type SpaceTab = 'journal' | 'habits' | 'gratitude' | 'progress';

export type ColorMode = 'light' | 'dark';

export type FontId = 'jakarta' | 'fraunces' | 'bricolage' | 'lora' | 'mono';

export type TextScale = 'compact' | 'regular' | 'large';

export type CardStyle = 'minimal' | 'outlined' | 'polaroid' | 'glass';

export type CornerRadius = 'sharp' | 'soft' | 'rounded';

export type BoardLayout = 'masonry' | 'grid' | 'freeform';

export type BackgroundKind = 'default' | 'solid' | 'dots' | 'grid' | 'paper' | 'gradient' | 'image';

export interface BoardBackground {
  kind: BackgroundKind;
  color?: string;
  gradient?: string;
  imageData?: string;
}

export interface VisionBoard {
  id: string;
  name: string;
  description: string;
  layout: BoardLayout;
  background: BoardBackground;
  cardStyle?: CardStyle;
  customCategories: string[];
  createdAt: string;
  updatedAt: string;
}

export type VisionItemType = 'image' | 'url' | 'note' | 'quote' | 'sticker';

export type CardSize = 'sm' | 'md' | 'lg' | 'full';

export interface VisionItem {
  id: string;
  boardId: string;
  type: VisionItemType;
  title: string;
  description: string;
  quote: string;
  category: string; // User-defined free-form category (optional)
  imageData?: string;
  imageUrl?: string;
  stickerId?: string;
  stickerColor?: string;
  stickerText?: string;
  noteBgColor?: string;
  noteTextColor?: string;
  size: CardSize;
  aspect: 'tall' | 'square' | 'wide';
  order: number;
  // Freeform layout properties
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  createdAt: string;
  updatedAt: string;
}

export type GoalStatus = 'not_started' | 'in_progress' | 'almost_there' | 'completed';

export interface GoalItem {
  id: string;
  title: string;
  description: string;
  category: string; // Completely optional user-created label
  referenceImageData?: string;
  referenceImageUrl?: string;
  targetDate: string; // YYYY-MM-DD or ''
  status: GoalStatus;
  progress: number; // 0–100
  notes: string;
  createdAt: string;
  completedAt?: string;
}

export interface HabitItem {
  id: string;
  name: string;
  note: string;
  targetPerWeek: number;
  color?: string;
  createdAt: string;
}

export interface HabitLog {
  id: string; // `${habitId}::${date}`
  habitId: string;
  date: string;
  completed: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  kind: 'journal' | 'gratitude';
  title: string;
  content: string;
  mood: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnabledModules {
  journal: boolean;
  habits: boolean;
  gratitude: boolean;
  progress: boolean;
}

export interface AppSettings {
  id: 'app-settings';
  studioTitle: string;
  ownerName: string;
  colorMode: ColorMode;
  accentColor: string;
  customBgColor: string; // '' uses default light/dark neutral canvas
  globalBackground: BoardBackground;
  fontFamily: FontId;
  textScale: TextScale;
  cardStyle: CardStyle;
  cornerRadius: CornerRadius;
  defaultLayout: BoardLayout;
  celebrationsEnabled: boolean;
  modules: EnabledModules;
  activeBoardId: string;
  updatedAt: string;
}

export interface BackupPayload {
  app: 'my-2027-studio';
  version: number;
  exportedAt: string;
  boards: VisionBoard[];
  items: VisionItem[];
  goals: GoalItem[];
  habits: HabitItem[];
  habitLogs: HabitLog[];
  journalEntries: JournalEntry[];
  settings: AppSettings;
}

export const GOAL_STATUS_LABEL: Record<GoalStatus, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  almost_there: 'Almost there',
  completed: 'Completed',
};
