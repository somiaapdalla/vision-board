import { AppSettings, CardStyle, CornerRadius, FontId, TextScale, VisionBoard } from '../types/models';

export const ACCENT_SWATCHES: { name: string; hex: string }[] = [
  { name: 'Cobalt', hex: '#2D5BFF' },
  { name: 'Emerald', hex: '#0E7A5F' },
  { name: 'Berry', hex: '#C43866' },
  { name: 'Teal', hex: '#0B7285' },
  { name: 'Coral', hex: '#DC5345' },
  { name: 'Plum', hex: '#7A3E75' },
  { name: 'Amber', hex: '#C47718' },
  { name: 'Graphite', hex: '#1E222B' },
];

export const LIGHT_BG_SWATCHES: { name: string; hex: string }[] = [
  { name: 'Gallery White', hex: '#F7F8FA' },
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Cool Mist', hex: '#EFF3F8' },
  { name: 'Mint Air', hex: '#EFF6F3' },
  { name: 'Soft Blush', hex: '#F9F1F3' },
  { name: 'Lilac Haze', hex: '#F3F1F8' },
  { name: 'Sky Tint', hex: '#EDF4FA' },
  { name: 'Warm Stone', hex: '#F2F2EE' },
];

export const DARK_BG_SWATCHES: { name: string; hex: string }[] = [
  { name: 'Obsidian', hex: '#0E1014' },
  { name: 'Deep Slate', hex: '#11161F' },
  { name: 'Midnight Teal', hex: '#0C1618' },
  { name: 'Forest Night', hex: '#0E1612' },
  { name: 'Velvet Plum', hex: '#161017' },
  { name: 'Carbon', hex: '#18181B' },
];

export const GRADIENT_PRESETS: { id: string; name: string; css: string; isDark?: boolean }[] = [
  {
    id: 'ocean',
    name: 'Ocean Air',
    css: 'radial-gradient(circle at 15% 20%, #DBEAFE 0%, transparent 50%), radial-gradient(circle at 85% 75%, #CCFBF1 0%, transparent 50%), #F5F9FC',
  },
  {
    id: 'blossom',
    name: 'Cloud Rose',
    css: 'radial-gradient(circle at 20% 25%, #FCE7F3 0%, transparent 52%), radial-gradient(circle at 80% 70%, #E0E7FF 0%, transparent 52%), #FAF8FC',
  },
  {
    id: 'horizon',
    name: 'Morning Sky',
    css: 'linear-gradient(135deg, #E0F2FE 0%, #F0F9FF 45%, #FEF3C7 100%)',
  },
  {
    id: 'botanical',
    name: 'Fresh Sage',
    css: 'radial-gradient(circle at 12% 80%, #D1FAE5 0%, transparent 50%), radial-gradient(circle at 88% 18%, #E0F2FE 0%, transparent 50%), #F4F9F7',
  },
  {
    id: 'noir',
    name: 'Night Aurora',
    css: 'radial-gradient(circle at 20% 20%, rgba(45, 91, 255, 0.25) 0%, transparent 55%), radial-gradient(circle at 85% 75%, rgba(14, 165, 164, 0.20) 0%, transparent 55%), #0D1017',
    isDark: true,
  },
  {
    id: 'twilight',
    name: 'Twilight',
    css: 'radial-gradient(circle at 15% 15%, rgba(196, 56, 102, 0.22) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(56, 97, 251, 0.22) 0%, transparent 55%), #111118',
    isDark: true,
  },
];

export const NOTE_COLOR_PRESETS: { name: string; bg: string; text: string }[] = [
  { name: 'Clean White', bg: '#FFFFFF', text: '#111318' },
  { name: 'Sky Blue', bg: '#DBEAFE', text: '#102A4C' },
  { name: 'Mint', bg: '#D1FAE5', text: '#0B3A2C' },
  { name: 'Blush', bg: '#FCE7F3', text: '#4C1433' },
  { name: 'Butter', bg: '#FEF3C7', text: '#4A3107' },
  { name: 'Lavender', bg: '#E0E7FF', text: '#1E2457' },
  { name: 'Coral Soft', bg: '#FEE2E2', text: '#4F1616' },
  { name: 'Midnight', bg: '#161920', text: '#F4F5F8' },
];

export const FONT_OPTIONS: { id: FontId; name: string; family: string; displayFamily: string; sample: string }[] = [
  {
    id: 'jakarta',
    name: 'Plus Jakarta Sans',
    family: "'Plus Jakarta Sans', system-ui, sans-serif",
    displayFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    sample: 'Clean & modern studio',
  },
  {
    id: 'bricolage',
    name: 'Bricolage Grotesque',
    family: "'Plus Jakarta Sans', system-ui, sans-serif",
    displayFamily: "'Bricolage Grotesque', system-ui, sans-serif",
    sample: 'Expressive & creative',
  },
  {
    id: 'fraunces',
    name: 'Fraunces',
    family: "'Plus Jakarta Sans', system-ui, sans-serif",
    displayFamily: "'Fraunces', Georgia, serif",
    sample: 'Editorial & refined',
  },
  {
    id: 'lora',
    name: 'Lora',
    family: "'Lora', Georgia, serif",
    displayFamily: "'Lora', Georgia, serif",
    sample: 'Classic literary feel',
  },
  {
    id: 'mono',
    name: 'DM Mono',
    family: "'DM Mono', ui-monospace, monospace",
    displayFamily: "'DM Mono', ui-monospace, monospace",
    sample: 'Minimal studio index',
  },
];

export const TEXT_SCALE_OPTIONS: { id: TextScale; label: string; px: string }[] = [
  { id: 'compact', label: 'Compact', px: '14.5px' },
  { id: 'regular', label: 'Regular', px: '16px' },
  { id: 'large', label: 'Large', px: '17.5px' },
];

export const CARD_STYLE_OPTIONS: { id: CardStyle; label: string; desc: string }[] = [
  { id: 'minimal', label: 'Clean', desc: 'Soft shadow, borderless' },
  { id: 'outlined', label: 'Gallery', desc: 'Crisp hairline frame' },
  { id: 'polaroid', label: 'Polaroid', desc: 'Classic photo border' },
  { id: 'glass', label: 'Glass', desc: 'Translucent blur' },
];

export const CORNER_RADIUS_OPTIONS: { id: CornerRadius; label: string; px: string }[] = [
  { id: 'sharp', label: 'Sharp', px: '4px' },
  { id: 'soft', label: 'Soft', px: '16px' },
  { id: 'rounded', label: 'Round', px: '26px' },
];

export interface StickerDef {
  id: string;
  label: string;
  defaultColor: string;
  defaultText?: string;
  category: 'shapes' | 'stamps' | 'labels';
}

export const STICKER_CATALOG: StickerDef[] = [
  { id: 'starburst', label: 'Starburst', defaultColor: '#2D5BFF', category: 'shapes' },
  { id: 'heart-outline', label: 'Heart', defaultColor: '#C43866', category: 'shapes' },
  { id: 'sun', label: 'Sun', defaultColor: '#D97706', category: 'shapes' },
  { id: 'crescent', label: 'Crescent', defaultColor: '#4F46E5', category: 'shapes' },
  { id: 'flower', label: 'Bloom', defaultColor: '#DB2777', category: 'shapes' },
  { id: 'check-seal', label: 'Seal', defaultColor: '#0E7A5F', category: 'shapes' },
  { id: 'tape', label: 'Washi Tape', defaultColor: '#60A5FA', category: 'stamps' },
  { id: 'stamp-frame', label: 'Postage Stamp', defaultColor: '#2D5BFF', defaultText: '2027', category: 'stamps' },
  { id: 'pill-label', label: 'Label Tag', defaultColor: '#111318', defaultText: 'Dream Big', category: 'labels' },
  { id: 'ribbon', label: 'Banner', defaultColor: '#0B7285', defaultText: 'Next Chapter', category: 'labels' },
  { id: 'burst-badge', label: 'Badge', defaultColor: '#DC5345', defaultText: 'Yes!', category: 'labels' },
  { id: 'spark-cluster', label: 'Stars', defaultColor: '#C47718', category: 'shapes' },
];

export function createInitialEmptyBoard(): VisionBoard {
  const now = new Date().toISOString();
  return {
    id: 'board-default',
    name: 'My Vision Board',
    description: '',
    layout: 'masonry',
    background: { kind: 'default' },
    customCategories: [],
    createdAt: now,
    updatedAt: now,
  };
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  id: 'app-settings',
  studioTitle: 'My 2027',
  ownerName: '',
  colorMode: 'light',
  accentColor: '#2D5BFF',
  customBgColor: '',
  globalBackground: { kind: 'default' },
  fontFamily: 'jakarta',
  textScale: 'regular',
  cardStyle: 'outlined',
  cornerRadius: 'soft',
  defaultLayout: 'masonry',
  celebrationsEnabled: true,
  modules: {
    journal: true,
    habits: true,
    gratitude: true,
    progress: true,
  },
  activeBoardId: 'board-default',
  updatedAt: new Date().toISOString(),
};
