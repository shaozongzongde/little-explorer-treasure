import type { TreasureItem } from '../types/treasure';
import { RARITY_META } from './rarityConfig';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法加载图片'));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const chars = Array.from(text);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = chars[i];
      currentY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export async function exportTreasurePoster(item: TreasureItem): Promise<void> {
  const width = 900;
  const height = 1320;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法生成收藏卡');

  const meta = RARITY_META[item.rarity];

  // Background parchment
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#FFFDF7');
  bgGrad.addColorStop(1, '#F5ECD9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Decorative outer card border
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 40);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = meta.borderColor;
  ctx.stroke();

  // Header brand
  ctx.fillStyle = '#1E2D3B';
  ctx.font = 'bold 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('小小寻宝家 · 贝石鉴宝收藏卡', 68, 96);

  // Rarity pill
  drawRoundedRect(ctx, width - 250, 56, 182, 56, 28);
  ctx.fillStyle = meta.accentHex;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${item.rarity} · ${meta.label}`, width - 159, 94);
  ctx.textAlign = 'left';

  // Photo container
  const img = await loadImage(item.photoDataUrl);
  const photoX = 68;
  const photoY = 136;
  const photoW = width - 136;
  const photoH = 540;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 28);
  ctx.clip();
  const imgRatio = img.width / img.height;
  const boxRatio = photoW / photoH;
  let drawW = photoW;
  let drawH = photoH;
  let drawX = photoX;
  let drawY = photoY;
  if (imgRatio > boxRatio) {
    drawW = photoH * imgRatio;
    drawX = photoX - (drawW - photoW) / 2;
  } else {
    drawH = photoW / imgRatio;
    drawY = photoY - (drawH - photoH) / 2;
  }
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  // Score badge over photo corner
  drawRoundedRect(ctx, photoX + photoW - 156, photoY + photoH - 74, 136, 54, 27);
  ctx.fillStyle = 'rgba(30, 45, 59, 0.85)';
  ctx.fill();
  ctx.fillStyle = '#FFE082';
  ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${item.score} 分`, photoX + photoW - 88, photoY + photoH - 37);
  ctx.textAlign = 'left';

  // Title & scientific subtitle
  ctx.fillStyle = '#1E2D3B';
  ctx.font = 'bold 46px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(item.name, 68, 746);

  ctx.fillStyle = '#5A6B7B';
  ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif';
  const catLabel = item.category === 'shell' ? '海洋贝壳' : '奇趣石头';
  ctx.fillText(`${catLabel}  |  ${item.scientificName}  |  ${'★'.repeat(meta.stars)}`, 68, 792);

  // Trait bars (2x2 grid)
  const traitRows = [
    { label: '色彩颜值', val: item.traits.color, color: '#F28F3B' },
    { label: '晶莹光泽', val: item.traits.luster, color: '#1F8A8C' },
    { label: '奇特纹路', val: item.traits.pattern, color: '#8B5CF6' },
    { label: '造型完整', val: item.traits.shape, color: '#E76F51' },
  ];
  traitRows.forEach((t, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 68 + col * 394;
    const by = 828 + row * 68;
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(t.label, bx, by + 22);
    ctx.textAlign = 'right';
    ctx.fillText(`${t.val}`, bx + 368, by + 22);
    ctx.textAlign = 'left';

    drawRoundedRect(ctx, bx, by + 34, 368, 16, 8);
    ctx.fillStyle = '#EFE9DD';
    ctx.fill();

    drawRoundedRect(ctx, bx, by + 34, Math.max(16, (368 * t.val) / 100), 16, 8);
    ctx.fillStyle = t.color;
    ctx.fill();
  });

  // Science & Story Box
  drawRoundedRect(ctx, 68, 978, width - 136, 224, 24);
  ctx.fillStyle = '#FAF5EB';
  ctx.fill();

  ctx.fillStyle = meta.accentHex;
  ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('自然小课堂 & 宝藏故事', 96, 1022);

  ctx.fillStyle = '#2B3A4A';
  ctx.font = '23px "PingFang SC", "Microsoft YaHei", sans-serif';
  const nextY = wrapText(ctx, item.scienceFact, 96, 1062, width - 192, 34, 2);
  ctx.fillStyle = '#52606D';
  wrapText(ctx, `“${item.story}”`, 96, nextY + 12, width - 192, 34, 2);

  // Footer meta
  const dateStr = new Date(item.createdAt).toLocaleDateString('zh-CN');
  ctx.fillStyle = '#7B8794';
  ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
  const loc = item.locationNote ? ` · 发现地：${item.locationNote}` : '';
  ctx.fillText(`发现者：${item.explorerName}${loc} · ${dateStr}`, 68, 1252);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `小小寻宝家-${item.name}-${item.rarity}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
