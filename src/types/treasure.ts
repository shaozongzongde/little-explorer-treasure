export type TreasureCategory = 'stone' | 'shell';
export type CategoryPreference = 'auto' | TreasureCategory;
export type RarityTier = 'N' | 'R' | 'SR' | 'SSR' | 'UR';
export type AppraisalEngineMode = 'offline' | 'ai';

export type ColorFamily =
  | 'pearl'
  | 'amber'
  | 'coral'
  | 'jade'
  | 'ocean'
  | 'amethyst'
  | 'obsidian'
  | 'crimson'
  | 'earth'
  | 'rainbow';

export interface TraitScores {
  color: number;   // 色彩颜值 0-100
  luster: number;  // 晶莹光泽 0-100
  pattern: number; // 奇特纹路 0-100
  shape: number;   // 造型完整 0-100
}

export interface VisualFeatures {
  dominantColor: ColorFamily;
  dominantHex: string;
  secondaryHex: string;
  colorTag: string;
  colorRichness: number; // 0-1
  saturation: number;    // 0-1
  brightness: number;    // 0-1
  luster: number;        // 0-1
  texture: number;       // 0-1
  roundness: number;     // 0-1
  symmetry: number;      // 0-1
  shellLikelihood: number; // 0-1
  fingerprint: number;   // deterministic 32-bit hash
}

export interface AppraisalResult {
  category: TreasureCategory;
  name: string;
  scientificName: string;
  rarity: RarityTier;
  score: number; // 0-100
  traits: TraitScores;
  colorTag: string;
  dominantHex: string;
  scienceFact: string;
  story: string;
  kidActivity: string;
  praise: string;
  engine: AppraisalEngineMode;
  fallbackNotice?: string;
}

export interface TreasureItem extends AppraisalResult {
  id: string;
  photoDataUrl: string;
  thumbnailDataUrl: string;
  createdAt: number;
  locationNote: string;
  explorerName: string;
  isFavorite: boolean;
}

export type AiApiProtocol = 'openai' | 'gemini';

export interface AppSettings {
  explorerName: string;
  soundEnabled: boolean;
  luckBoost: boolean; // 亲子惊喜模式：轻微提升高稀有度惊喜感，保持合理梯度
  aiEnabled: boolean;
  aiProtocol: AiApiProtocol;
  aiBaseUrl: string;
  aiModel: string;
  aiApiKey: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  explorerName: '小小寻宝家',
  soundEnabled: true,
  luckBoost: false,
  aiEnabled: false,
  aiProtocol: 'openai',
  aiBaseUrl: 'https://open.bigmodel.cn/api/paas/v4',
  aiModel: 'glm-4v-flash',
  aiApiKey: '',
};
