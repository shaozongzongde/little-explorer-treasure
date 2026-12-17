import type { RarityTier } from '../types/treasure';

export interface RarityMeta {
  tier: RarityTier;
  label: string;
  subtitle: string;
  stars: number;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  cardGradient: string;
  glowColor: string;
  accentHex: string;
  celebrationLevel: 0 | 1 | 2 | 3;
}

export const RARITY_ORDER: RarityTier[] = ['UR', 'SSR', 'SR', 'R', 'N'];

export const RARITY_META: Record<RarityTier, RarityMeta> = {
  N: {
    tier: 'N',
    label: '自然小友',
    subtitle: '大自然的日常小礼物',
    stars: 1,
    badgeBg: 'linear-gradient(135deg, #6B9080, #4E7364)',
    badgeText: '#FFFFFF',
    borderColor: '#A4C3B2',
    cardGradient: 'linear-gradient(160deg, #F6FAF7 0%, #EAF4EE 100%)',
    glowColor: 'rgba(107, 144, 128, 0.22)',
    accentHex: '#4E7364',
    celebrationLevel: 0,
  },
  R: {
    tier: 'R',
    label: '精致珍藏',
    subtitle: '一眼就能看出的特别宝贝',
    stars: 2,
    badgeBg: 'linear-gradient(135deg, #2A9D8F, #1D6F8A)',
    badgeText: '#FFFFFF',
    borderColor: '#72B7C4',
    cardGradient: 'linear-gradient(160deg, #F2FAFC 0%, #E2F2F7 100%)',
    glowColor: 'rgba(42, 157, 143, 0.28)',
    accentHex: '#1D6F8A',
    celebrationLevel: 1,
  },
  SR: {
    tier: 'SR',
    label: '闪耀宝物',
    subtitle: '光芒藏不住的稀有发现！',
    stars: 3,
    badgeBg: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
    badgeText: '#FFFFFF',
    borderColor: '#C4B5FD',
    cardGradient: 'linear-gradient(160deg, #F9F5FF 0%, #EFE8FF 100%)',
    glowColor: 'rgba(139, 92, 246, 0.34)',
    accentHex: '#6D28D9',
    celebrationLevel: 2,
  },
  SSR: {
    tier: 'SSR',
    label: '传说秘宝',
    subtitle: '百里挑一的超级大宝藏！',
    stars: 4,
    badgeBg: 'linear-gradient(135deg, #F59E0B, #EA580C)',
    badgeText: '#FFFFFF',
    borderColor: '#FCD34D',
    cardGradient: 'linear-gradient(160deg, #FFFBEB 0%, #FEF0C7 100%)',
    glowColor: 'rgba(245, 158, 11, 0.42)',
    accentHex: '#D97706',
    celebrationLevel: 3,
  },
  UR: {
    tier: 'UR',
    label: '史诗奇迹',
    subtitle: '万里挑一！星辰与海洋的奇迹！',
    stars: 5,
    badgeBg: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 48%, #06B6D4 100%)',
    badgeText: '#FFFFFF',
    borderColor: '#F472B6',
    cardGradient: 'linear-gradient(160deg, #FFF5FA 0%, #F3E8FF 52%, #E6FBFF 100%)',
    glowColor: 'rgba(236, 72, 153, 0.48)',
    accentHex: '#C026D3',
    celebrationLevel: 3,
  },
};

export function scoreToRarity(score: number): RarityTier {
  if (score >= 92) return 'UR';
  if (score >= 82) return 'SSR';
  if (score >= 69) return 'SR';
  if (score >= 54) return 'R';
  return 'N';
}
