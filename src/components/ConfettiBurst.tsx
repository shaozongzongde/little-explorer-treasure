import { useMemo } from 'react';
import type { RarityTier } from '../types/treasure';

interface ConfettiBurstProps {
  rarity: RarityTier;
  active: boolean;
}

const COLORS = ['#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#10B981', '#F97316', '#FDE047'];

export function ConfettiBurst({ rarity, active }: ConfettiBurstProps) {
  const count = rarity === 'UR' ? 46 : rarity === 'SSR' ? 34 : rarity === 'SR' ? 20 : 0;

  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => ({
        id: idx,
        left: `${(idx * 37 + 11) % 98}%`,
        color: COLORS[idx % COLORS.length],
        delay: `${(idx % 9) * 0.09}s`,
        duration: `${1.8 + (idx % 5) * 0.35}s`,
        size: 8 + (idx % 4) * 3,
      })),
    [count]
  );

  if (!active || count === 0) return null;

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${Math.round(p.size * 1.4)}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}
