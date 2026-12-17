import type {
  AiApiProtocol,
  AppraisalResult,
  AppSettings,
  CategoryPreference,
  RarityTier,
  TreasureCategory,
} from '../types/treasure';
import { runOfflineAppraisal } from './offlineAnalyzer';
import { scoreToRarity } from './rarityConfig';

export interface AiProviderPreset {
  id: string;
  label: string;
  hint: string;
  protocol: AiApiProtocol;
  baseUrl: string;
  model: string;
}

export const AI_PROVIDER_PRESETS: AiProviderPreset[] = [
  {
    id: 'zhipu',
    label: '智谱 GLM-4V',
    hint: '国内直连，glm-4v-flash 支持免费额度',
    protocol: 'openai',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4v-flash',
  },
  {
    id: 'qwen',
    label: '通义千问 VL',
    hint: '阿里云百炼，国内速度快、识物精准',
    protocol: 'openai',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-vl-plus',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    hint: 'Gemini 2.5 Flash 多模态识别强',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-2.5-flash',
  },
  {
    id: 'openai',
    label: 'OpenAI / 兼容中转',
    hint: '支持任意 OpenAI Vision 兼容接口',
    protocol: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
];

function buildPrompt(preference: CategoryPreference, luckBoost: boolean): string {
  const hint =
    preference === 'stone'
      ? '用户提示这可能是一块石头/矿物。'
      : preference === 'shell'
      ? '用户提示这可能是一枚贝壳/海螺。'
      : '请先判断照片主角更偏向石头(stone)还是贝壳(shell)。';

  return `你是一位温柔、懂地质与海洋生物的儿童自然博物馆鉴宝师。正在陪小朋友鉴赏捡到的石头或贝壳。
${hint}
请仔细观察照片里的真实颜色、纹理、光泽、形状和品种，严格只返回一个 JSON 对象（不要 markdown 代码块，不要多余解释），字段如下：
{
  "category": "stone" 或 "shell",
  "name": "富有童趣和诗意的宝贝名字，4到8个中文字符，如：落日珊瑚扇贝、星光白玉卵石",
  "scientificName": "通俗准确的自然科属/矿物猜测（中英文皆可），例如：石英质卵石 / 扇贝科海扇壳",
  "score": 45到99之间的整数（综合颜值、纹理、稀有度，${luckBoost ? '可略偏鼓励给高分' : '自然真实梯度'}）,
  "rarity": "N" 或 "R" 或 "SR" 或 "SSR" 或 "UR"（对应score：<54为N，54-68为R，69-81为SR，82-91为SSR，>=92为UR）,
  "traits": { "color": 45-99, "luster": 45-99, "pattern": 45-99, "shape": 45-99 },
  "colorTag": "3-6字色彩描述，如：晚霞珊瑚粉",
  "dominantHex": "#RRGGBB形式主色调",
  "scienceFact": "1-2句真实、准确且小朋友能听懂的地质或海洋小科普（40-70字）",
  "story": "1-2句温馨奇幻的童话小故事（30-55字）",
  "kidActivity": "1个立即可做的亲子互动小观察任务（25-50字）",
  "praise": "1句热情鼓励小朋友的话（20-40字）"
}`;
}

function parseAiJson(rawText: string): Partial<AppraisalResult> {
  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI 返回内容格式异常');
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as Partial<AppraisalResult>;
}

function normalizeAiResult(
  parsed: Partial<AppraisalResult>,
  fallback: AppraisalResult
): AppraisalResult {
  const clampScore = (v: unknown, fb: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(38, Math.min(99, Math.round(n))) : fb;
  };

  const score = clampScore(parsed.score, fallback.score);
  const validRarities: RarityTier[] = ['N', 'R', 'SR', 'SSR', 'UR'];
  const rarity = validRarities.includes(parsed.rarity as RarityTier)
    ? (parsed.rarity as RarityTier)
    : scoreToRarity(score);

  const category: TreasureCategory =
    parsed.category === 'stone' || parsed.category === 'shell'
      ? parsed.category
      : fallback.category;

  const hexOk =
    typeof parsed.dominantHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.dominantHex);

  return {
    category,
    name: (parsed.name && String(parsed.name).trim()) || fallback.name,
    scientificName:
      (parsed.scientificName && String(parsed.scientificName).trim()) ||
      fallback.scientificName,
    rarity,
    score,
    traits: {
      color: clampScore(parsed.traits?.color, fallback.traits.color),
      luster: clampScore(parsed.traits?.luster, fallback.traits.luster),
      pattern: clampScore(parsed.traits?.pattern, fallback.traits.pattern),
      shape: clampScore(parsed.traits?.shape, fallback.traits.shape),
    },
    colorTag: (parsed.colorTag && String(parsed.colorTag).trim()) || fallback.colorTag,
    dominantHex: hexOk ? (parsed.dominantHex as string) : fallback.dominantHex,
    scienceFact:
      (parsed.scienceFact && String(parsed.scienceFact).trim()) || fallback.scienceFact,
    story: (parsed.story && String(parsed.story).trim()) || fallback.story,
    kidActivity:
      (parsed.kidActivity && String(parsed.kidActivity).trim()) || fallback.kidActivity,
    praise: (parsed.praise && String(parsed.praise).trim()) || fallback.praise,
    engine: 'ai',
  };
}

async function callOpenAiCompatible(
  photoDataUrl: string,
  prompt: string,
  settings: AppSettings,
  signal: AbortSignal
): Promise<string> {
  const endpoint = `${settings.aiBaseUrl.replace(/\/+$/, '')}/chat/completions`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.aiApiKey.trim()}`,
    },
    body: JSON.stringify({
      model: settings.aiModel.trim(),
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: { url: photoDataUrl, detail: 'low' },
            },
          ],
        },
      ],
    }),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`AI 接口请求失败 (${res.status}) ${errText.slice(0, 80)}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = json.choices?.[0]?.message?.content;
  if (!content) throw new Error('AI 未返回有效鉴宝结果');
  return content;
}

async function callGeminiNative(
  photoDataUrl: string,
  prompt: string,
  settings: AppSettings,
  signal: AbortSignal
): Promise<string> {
  const match = photoDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) throw new Error('照片编码格式不支持');
  const [, mimeType, base64Data] = match;

  const base = settings.aiBaseUrl.replace(/\/+$/, '');
  const model = settings.aiModel.trim();
  const endpoint = `${base}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(settings.aiApiKey.trim())}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64Data } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
      },
    }),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini 接口请求失败 (${res.status}) ${errText.slice(0, 80)}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('');
  if (!text) throw new Error('Gemini 未返回有效内容');
  return text;
}

export async function appraiseTreasure(
  photoDataUrl: string,
  preference: CategoryPreference,
  settings: AppSettings
): Promise<AppraisalResult> {
  // Always compute fast offline baseline first so fallback is instant and rich
  const offlineResult = await runOfflineAppraisal(
    photoDataUrl,
    preference,
    settings.luckBoost
  );

  const shouldUseAi =
    settings.aiEnabled &&
    settings.aiApiKey.trim().length > 0 &&
    settings.aiBaseUrl.trim().length > 0 &&
    settings.aiModel.trim().length > 0;

  if (!shouldUseAi) {
    return offlineResult;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      ...offlineResult,
      fallbackNotice: '当前处于离线状态，已自动使用离线光影鉴宝',
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 20000);

  try {
    const prompt = buildPrompt(preference, settings.luckBoost);
    const raw =
      settings.aiProtocol === 'gemini'
        ? await callGeminiNative(photoDataUrl, prompt, settings, controller.signal)
        : await callOpenAiCompatible(photoDataUrl, prompt, settings, controller.signal);

    const parsed = parseAiJson(raw);
    return normalizeAiResult(parsed, offlineResult);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '网络异常';
    return {
      ...offlineResult,
      fallbackNotice: `AI 暂不可用（${msg.slice(0, 42)}），已自动无缝切换离线光影鉴宝`,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
