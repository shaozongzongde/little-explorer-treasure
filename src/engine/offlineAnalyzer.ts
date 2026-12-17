import type {
  AppraisalResult,
  CategoryPreference,
  ColorFamily,
  TraitScores,
  TreasureCategory,
  VisualFeatures,
} from '../types/treasure';
import {
  COLOR_PREFIXES,
  COLOR_TAGS,
  PRAISE_BY_RARITY,
  TREASURE_ARCHETYPES,
  type TreasureArchetype,
} from './knowledgeBase';
import { scoreToRarity } from './rarityConfig';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
      break;
  }
  return [h * 60, s, l];
}

function toHex(r: number, g: number, b: number): string {
  const hex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

function classifyPixelColor(h: number, s: number, l: number): ColorFamily {
  if (l > 0.78 && s < 0.25) return 'pearl';
  if (l < 0.22) return 'obsidian';
  if (s < 0.14) {
    if (l > 0.62) return 'pearl';
    if (l < 0.36) return 'obsidian';
    return 'earth';
  }
  if (h >= 342 || h < 14) return l > 0.58 ? 'coral' : 'crimson';
  if (h >= 14 && h < 34) return l > 0.6 ? 'coral' : s > 0.42 ? 'amber' : 'earth';
  if (h >= 34 && h < 66) return s > 0.32 ? 'amber' : 'earth';
  if (h >= 66 && h < 168) return 'jade';
  if (h >= 168 && h < 248) return 'ocean';
  if (h >= 248 && h < 318) return 'amethyst';
  return 'coral';
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法读取照片像素数据'));
    img.src = dataUrl;
  });
}

export async function extractVisualFeatures(dataUrl: string): Promise<VisualFeatures> {
  const img = await loadImage(dataUrl);
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('设备不支持图像处理画布');
  }

  // Center-crop square so the stone/shell in the middle gets full focus
  const minSide = Math.min(img.width, img.height);
  const sx = (img.width - minSide) / 2;
  const sy = (img.height - minSide) / 2;
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

  const { data } = ctx.getImageData(0, 0, size, size);

  // 1. Estimate border background average RGB
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgCount = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x < 8 || x >= size - 8 || y < 8 || y >= size - 8) {
        const idx = (y * size + x) * 4;
        bgR += data[idx];
        bgG += data[idx + 1];
        bgB += data[idx + 2];
        bgCount++;
      }
    }
  }
  bgR /= bgCount;
  bgG /= bgCount;
  bgB /= bgCount;

  // 2. Analyze foreground / center-weighted region
  const familyWeights: Record<ColorFamily, number> = {
    pearl: 0,
    amber: 0,
    coral: 0,
    jade: 0,
    ocean: 0,
    amethyst: 0,
    obsidian: 0,
    crimson: 0,
    earth: 0,
    rainbow: 0,
  };
  const hueBuckets = new Array<number>(12).fill(0);
  const lumGrid = new Float32Array(size * size);
  const fgMask = new Uint8Array(size * size);

  let totalWeight = 0;
  let sumSat = 0;
  let sumLum = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let highlightPixels = 0;
  let fgPixels = 0;
  let minFgX = size;
  let maxFgX = 0;
  let minFgY = size;
  let maxFgY = 0;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = y * size + x;
      const idx = p * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      lumGrid[p] = lum;

      const dx = (x - size / 2) / (size / 2);
      const dy = (y - size / 2) / (size / 2);
      const radialDist = Math.sqrt(dx * dx + dy * dy);
      if (radialDist > 0.85) continue;

      const bgDist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
      const isFg = bgDist > 26 || radialDist < 0.42;
      if (isFg) {
        fgMask[p] = 1;
        fgPixels++;
        if (x < minFgX) minFgX = x;
        if (x > maxFgX) maxFgX = x;
        if (y < minFgY) minFgY = y;
        if (y > maxFgY) maxFgY = y;
      }

      const w = (1 - radialDist * 0.72) * (isFg ? 1.8 : 0.45);
      const [h, s, l] = rgbToHsl(r, g, b);
      const family = classifyPixelColor(h, s, l);

      familyWeights[family] += w;
      if (s > 0.22 && l > 0.16 && l < 0.88) {
        hueBuckets[Math.floor((h % 360) / 30)] += w;
      }

      if (l > 0.84 && (s < 0.35 || bgDist > 35)) {
        highlightPixels += w;
      }

      sumSat += s * w;
      sumLum += l * w;
      sumR += r * w;
      sumG += g * w;
      sumB += b * w;
      totalWeight += w;
    }
  }

  const avgSat = totalWeight > 0 ? sumSat / totalWeight : 0.3;
  const avgLum = totalWeight > 0 ? sumLum / totalWeight : 0.5;
  const dominantHex = toHex(sumR / Math.max(totalWeight, 1), sumG / Math.max(totalWeight, 1), sumB / Math.max(totalWeight, 1));

  // Secondary accent color (brightest saturated pixel sample)
  let bestAccScore = -1;
  let accR = sumR / Math.max(totalWeight, 1);
  let accG = sumG / Math.max(totalWeight, 1);
  let accB = sumB / Math.max(totalWeight, 1);
  for (let y = 20; y < size - 20; y += 3) {
    for (let x = 20; x < size - 20; x += 3) {
      const idx = (y * size + x) * 4;
      const [_, s, l] = rgbToHsl(data[idx], data[idx + 1], data[idx + 2]);
      const score = s * (1 - Math.abs(l - 0.55));
      if (score > bestAccScore) {
        bestAccScore = score;
        accR = data[idx];
        accG = data[idx + 1];
        accB = data[idx + 2];
      }
    }
  }
  const secondaryHex = toHex(accR, accG, accB);

  // Rainbow / color richness: count active chromatic hue buckets
  const hueTotal = hueBuckets.reduce((a, b) => a + b, 0);
  const activeHueBuckets = hueBuckets.filter((v) => v > Math.max(hueTotal * 0.09, totalWeight * 0.025)).length;
  const colorRichness = clamp((activeHueBuckets / 5) * 0.65 + avgSat * 0.45, 0, 1);

  // Pick dominant color family
  const sortedFamilies = (Object.entries(familyWeights) as [ColorFamily, number][])
    .filter(([k]) => k !== 'rainbow')
    .sort((a, b) => b[1] - a[1]);

  let dominantColor: ColorFamily = sortedFamilies[0][0];
  if (activeHueBuckets >= 4 && avgSat > 0.28) {
    dominantColor = 'rainbow';
  } else if (
    dominantColor === 'earth' &&
    sortedFamilies[1] &&
    sortedFamilies[1][1] > sortedFamilies[0][1] * 0.58 &&
    ['amber', 'coral', 'crimson', 'jade', 'ocean', 'amethyst'].includes(sortedFamilies[1][0])
  ) {
    // Prefer vibrant secondary mineral/shell tone over neutral earth background bleed
    dominantColor = sortedFamilies[1][0];
  }

  // 3. Sobel edge texture & luster contrast inside central circle
  let edgeSum = 0;
  let edgeCount = 0;
  let localContrastPeaks = 0;
  let symmetryDiff = 0;
  let symmetryCount = 0;

  for (let y = 16; y < size - 16; y++) {
    for (let x = 16; x < size - 16; x++) {
      const p = y * size + x;
      const gx =
        -lumGrid[p - size - 1] +
        lumGrid[p - size + 1] -
        2 * lumGrid[p - 1] +
        2 * lumGrid[p + 1] -
        lumGrid[p + size - 1] +
        lumGrid[p + size + 1];
      const gy =
        -lumGrid[p - size - 1] -
        2 * lumGrid[p - size] -
        lumGrid[p - size + 1] +
        lumGrid[p + size - 1] +
        2 * lumGrid[p + size] +
        lumGrid[p + size + 1];
      const mag = Math.sqrt(gx * gx + gy * gy);
      edgeSum += mag;
      edgeCount++;

      if (lumGrid[p] > avgLum + 0.2 && mag > 0.25) {
        localContrastPeaks++;
      }

      if (x < size / 2) {
        const mirrorP = y * size + (size - 1 - x);
        symmetryDiff += Math.abs(lumGrid[p] - lumGrid[mirrorP]);
        symmetryCount++;
      }
    }
  }

  const avgEdge = edgeSum / Math.max(edgeCount, 1);
  const texture = clamp(avgEdge * 1.45, 0, 1);
  const specularRatio = highlightPixels / Math.max(totalWeight, 1);
  const peakRatio = localContrastPeaks / Math.max(edgeCount, 1);
  const luster = clamp(specularRatio * 1.8 + peakRatio * 4.2 + (1 - Math.abs(avgLum - 0.62)) * 0.22, 0.12, 1);

  // 4. Shape compactness & symmetry
  const boxW = Math.max(1, maxFgX - minFgX);
  const boxH = Math.max(1, maxFgY - minFgY);
  const aspect = Math.min(boxW, boxH) / Math.max(boxW, boxH);
  const fillRatio = clamp(fgPixels / Math.max(boxW * boxH, 1), 0.2, 1);
  // Circle fill ratio is pi/4 ≈ 0.785
  const circleCloseness = 1 - Math.abs(fillRatio - 0.785) * 1.4;
  const roundness = clamp(aspect * 0.55 + circleCloseness * 0.45, 0.15, 1);
  const symmetry = clamp(1 - (symmetryDiff / Math.max(symmetryCount, 1)) * 2.4, 0.2, 1);

  // 5. Shell vs Stone heuristic (used only when user selects "自动猜猜")
  const shellPaletteBoost =
    (familyWeights.pearl + familyWeights.coral * 1.2 + familyWeights.amber * 0.7) /
    Math.max(totalWeight, 1);
  const stonePaletteBoost =
    (familyWeights.obsidian + familyWeights.jade * 0.9 + familyWeights.earth * 0.75) /
    Math.max(totalWeight, 1);
  const shellLikelihood = clamp(
    0.42 +
      shellPaletteBoost * 0.35 -
      stonePaletteBoost * 0.25 +
      (avgLum > 0.58 ? 0.12 : -0.06) +
      (symmetry > 0.68 ? 0.1 : 0),
    0.05,
    0.95
  );

  // 6. Deterministic 32-bit perceptual hash (9x8 dHash)
  let hash = 2166136261;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const y = Math.floor(((row + 1) / 9) * size);
      const x1 = Math.floor(((col + 1) / 10) * size);
      const x2 = Math.floor(((col + 2) / 10) * size);
      const bit = lumGrid[y * size + x1] > lumGrid[y * size + x2] ? 1 : 0;
      hash ^= bit + ((row * 8 + col) & 7);
      hash = Math.imul(hash, 16777619);
    }
  }
  const fingerprint = hash >>> 0;

  return {
    dominantColor,
    dominantHex,
    secondaryHex,
    colorTag: COLOR_TAGS[dominantColor],
    colorRichness,
    saturation: avgSat,
    brightness: avgLum,
    luster,
    texture,
    roundness,
    symmetry,
    shellLikelihood,
    fingerprint,
  };
}

function matchArchetype(
  features: VisualFeatures,
  category: TreasureCategory
): TreasureArchetype {
  const candidates = TREASURE_ARCHETYPES.filter((a) => a.category === category);
  let best = candidates[0];
  let bestScore = -999;

  for (const item of candidates) {
    let s = 0;
    const colorIdx = item.preferredColors.indexOf(features.dominantColor);
    if (colorIdx === 0) s += 32;
    else if (colorIdx > 0) s += 22 - colorIdx * 3;
    else s -= 4;

    if (item.lusterPref === 'high') s += features.luster * 14;
    else if (item.lusterPref === 'low') s += (1 - features.luster) * 10;
    else s += (1 - Math.abs(features.luster - 0.5)) * 10;

    if (item.texturePref === 'smooth') s += (1 - features.texture) * 14;
    else if (item.texturePref === 'rough') s += features.texture * 14;
    else s += (1 - Math.abs(features.texture - 0.45)) * 10;

    if (item.shapePref === 'round') s += features.roundness * 10;
    else if (item.shapePref === 'elongated') s += (1 - features.roundness) * 12;
    else s += 5;

    // Small deterministic tie-breaker from perceptual fingerprint
    const tie = ((features.fingerprint ^ item.id.length * 2654435761) >>> 0) % 7;
    s += tie * 0.8;

    if (s > bestScore) {
      bestScore = s;
      best = item;
    }
  }
  return best;
}

export async function runOfflineAppraisal(
  photoDataUrl: string,
  preference: CategoryPreference,
  luckBoost = false
): Promise<AppraisalResult> {
  const features = await extractVisualFeatures(photoDataUrl);
  const category: TreasureCategory =
    preference === 'auto'
      ? features.shellLikelihood >= 0.54
        ? 'shell'
        : 'stone'
      : preference;

  const archetype = matchArchetype(features, category);

  // 4 transparent, kid-understandable visual scores (42-99)
  const colorScore = Math.round(
    clamp(46 + features.colorRichness * 38 + features.saturation * 18 + (features.dominantColor === 'rainbow' ? 10 : 0), 42, 99)
  );
  const lusterScore = Math.round(clamp(44 + features.luster * 54, 42, 99));
  const patternScore = Math.round(
    clamp(45 + features.texture * 36 + features.colorRichness * 18, 42, 99)
  );
  const shapeScore = Math.round(
    clamp(46 + features.roundness * 26 + features.symmetry * 28, 42, 99)
  );

  const traits: TraitScores = {
    color: colorScore,
    luster: lusterScore,
    pattern: patternScore,
    shape: shapeScore,
  };

  // Weighted composite + natural archetype rarity + deterministic discovery variance
  const baseComposite =
    traits.color * 0.29 +
    traits.luster * 0.27 +
    traits.pattern * 0.24 +
    traits.shape * 0.2;

  // Deterministic "奇遇幸运值" (-6 to +11) derived from fingerprint so same photo stays consistent
  const luckSeed = (features.fingerprint % 100) / 100;
  let luckDelta = Math.round((luckSeed - 0.35) * 17);
  if (luckSeed > 0.91) luckDelta += 7; // Rare natural jackpot feel for special photos

  const parentBoost = luckBoost ? 8 : 0;
  const finalScore = Math.round(
    clamp(baseComposite + archetype.rarityBonus * 0.85 + luckDelta + parentBoost, 38, 99)
  );

  const rarity = scoreToRarity(finalScore);

  const prefixes = COLOR_PREFIXES[features.dominantColor];
  const prefix = prefixes[features.fingerprint % prefixes.length];
  // Avoid duplicating prefix if baseName already starts with a similar word
  const cleanName = archetype.baseName.startsWith(prefix.slice(0, 1))
    ? archetype.baseName
    : `${prefix}${archetype.baseName}`;

  const praises = PRAISE_BY_RARITY[rarity];
  const praise = praises[(features.fingerprint >>> 4) % praises.length];

  return {
    category,
    name: cleanName,
    scientificName: archetype.scientificName,
    rarity,
    score: finalScore,
    traits,
    colorTag: features.colorTag,
    dominantHex: features.dominantHex,
    scienceFact: archetype.scienceFact,
    story: archetype.story,
    kidActivity: archetype.kidActivity,
    praise,
    engine: 'offline',
  };
}
