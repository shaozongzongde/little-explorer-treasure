import type { TreasureCategory } from '../types/treasure';

export interface DemoSample {
  id: string;
  label: string;
  category: TreasureCategory;
  generateDataUrl: () => string;
}

function drawRainbowAgateStone(): string {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 640;
  const ctx = c.getContext('2d')!;

  // Warm sand beach background
  const bg = ctx.createLinearGradient(0, 0, 640, 640);
  bg.addColorStop(0, '#E9DFCA');
  bg.addColorStop(1, '#D5C4A1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 640);

  // Sand grains
  for (let i = 0; i < 650; i++) {
    const x = (i * 97) % 640;
    const y = (i * 193) % 640;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(139,115,85,0.16)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(x, y, 3, 3);
  }

  // Soft shadow
  ctx.save();
  ctx.fillStyle = 'rgba(60, 45, 30, 0.25)';
  ctx.beginPath();
  ctx.ellipse(336, 360, 190, 152, -0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Banded agate stone body
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(320, 320, 188, 152, -0.14, 0, Math.PI * 2);
  ctx.clip();

  const stoneGrad = ctx.createRadialGradient(270, 260, 24, 320, 320, 220);
  stoneGrad.addColorStop(0, '#FFF6E8');
  stoneGrad.addColorStop(0.22, '#F7A072');
  stoneGrad.addColorStop(0.42, '#D94E4E');
  stoneGrad.addColorStop(0.62, '#F4C95D');
  stoneGrad.addColorStop(0.78, '#2A9D8F');
  stoneGrad.addColorStop(1, '#264653');
  ctx.fillStyle = stoneGrad;
  ctx.fillRect(100, 120, 440, 400);

  // Concentric natural agate bands
  const bandColors = ['rgba(255,255,255,0.45)', 'rgba(244,162,97,0.48)', 'rgba(139,92,246,0.34)', 'rgba(255,244,214,0.5)'];
  for (let i = 0; i < 10; i++) {
    ctx.strokeStyle = bandColors[i % bandColors.length];
    ctx.lineWidth = 7 + (i % 3) * 3;
    ctx.beginPath();
    ctx.ellipse(308 + i * 2, 314, 175 - i * 16, 138 - i * 12, -0.14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glossy specular shine
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.beginPath();
  ctx.ellipse(252, 246, 52, 22, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return c.toDataURL('image/jpeg', 0.9);
}

function drawCoralScallopShell(): string {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 640;
  const ctx = c.getContext('2d')!;

  // Shallow turquoise water + sand background
  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0, '#CBECEB');
  bg.addColorStop(1, '#F2E5CE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 640);

  // Shadow
  ctx.fillStyle = 'rgba(30, 60, 70, 0.18)';
  ctx.beginPath();
  ctx.arc(332, 344, 185, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(332, 515);
  ctx.closePath();
  ctx.fill();

  // Shell fan shape
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(320, 495);
  for (let i = 0; i <= 11; i++) {
    const t = i / 11;
    const angle = Math.PI * (0.95 + t * 1.1);
    const r = 198 + (i % 2 === 0 ? 12 : 0);
    ctx.lineTo(320 + Math.cos(angle) * r, 326 + Math.sin(angle) * r);
  }
  ctx.closePath();

  const shellGrad = ctx.createRadialGradient(320, 470, 18, 320, 310, 230);
  shellGrad.addColorStop(0, '#FFFDF9');
  shellGrad.addColorStop(0.35, '#FFD6C9');
  shellGrad.addColorStop(0.72, '#F78CA2');
  shellGrad.addColorStop(1, '#F2A65A');
  ctx.fillStyle = shellGrad;
  ctx.fill();

  // Fluted ribs
  for (let i = 1; i < 11; i++) {
    const t = i / 11;
    const angle = Math.PI * (0.95 + t * 1.1);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.72)' : 'rgba(196,86,96,0.28)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(320, 492);
    ctx.lineTo(320 + Math.cos(angle) * 195, 326 + Math.sin(angle) * 195);
    ctx.stroke();
  }

  // Growth rings
  for (let r = 70; r <= 185; r += 34) {
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(320, 460, r, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Pearl highlight
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.ellipse(278, 300, 42, 18, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return c.toDataURL('image/jpeg', 0.9);
}

export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: 'demo-agate',
    label: '彩纹玛瑙石',
    category: 'stone',
    generateDataUrl: drawRainbowAgateStone,
  },
  {
    id: 'demo-scallop',
    label: '珊瑚粉扇贝',
    category: 'shell',
    generateDataUrl: drawCoralScallopShell,
  },
];
