import { useMemo, useState } from 'react';
import { Gem, Heart, Shell, Sparkles } from 'lucide-react';
import type { RarityTier, TreasureItem } from '../types/treasure';
import { RARITY_META, RARITY_ORDER } from '../engine/rarityConfig';

interface CollectionTabProps {
  treasures: TreasureItem[];
  onOpenTreasure: (item: TreasureItem) => void;
  onGoHome: () => void;
}

type FilterType = 'all' | 'stone' | 'shell' | 'favorite';

export function CollectionTab({
  treasures,
  onOpenTreasure,
  onGoHome,
}: CollectionTabProps) {
  const [catFilter, setCatFilter] = useState<FilterType>('all');
  const [rarityFilter, setRarityFilter] = useState<RarityTier | 'ALL'>('ALL');

  const stats = useMemo(() => {
    const stones = treasures.filter((t) => t.category === 'stone').length;
    const shells = treasures.filter((t) => t.category === 'shell').length;
    const highRare = treasures.filter(
      (t) => t.rarity === 'SR' || t.rarity === 'SSR' || t.rarity === 'UR'
    ).length;
    return { stones, shells, highRare };
  }, [treasures]);

  const filtered = useMemo(() => {
    return treasures.filter((t) => {
      if (catFilter === 'stone' && t.category !== 'stone') return false;
      if (catFilter === 'shell' && t.category !== 'shell') return false;
      if (catFilter === 'favorite' && !t.isFavorite) return false;
      if (rarityFilter !== 'ALL' && t.rarity !== rarityFilter) return false;
      return true;
    });
  }, [treasures, catFilter, rarityFilter]);

  return (
    <div>
      <header className="top-bar">
        <div>
          <div className="brand-title">我的宝藏图鉴</div>
          <div className="brand-sub">每一次海边与山野的奇遇都在这里</div>
        </div>
      </header>

      <div className="stats-banner">
        <div className="stat-box">
          <div className="stat-num">{treasures.length}</div>
          <div className="stat-label">全部宝贝</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">
            {stats.stones} / {stats.shells}
          </div>
          <div className="stat-label">石头 / 贝壳</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: '#D97706' }}>
            {stats.highRare}
          </div>
          <div className="stat-label">SR 及以上</div>
        </div>
      </div>

      <div className="filter-row">
        {[
          { id: 'all', label: '全部' },
          { id: 'stone', label: '神奇石头' },
          { id: 'shell', label: '海边贝壳' },
          { id: 'favorite', label: '我的最爱' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            className={`filter-chip ${catFilter === f.id ? 'active' : ''}`}
            onClick={() => setCatFilter(f.id as FilterType)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="filter-row">
        <button
          type="button"
          className={`filter-chip ${rarityFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => setRarityFilter('ALL')}
        >
          全部稀有度
        </button>
        {RARITY_ORDER.map((tier) => {
          const count = treasures.filter((t) => t.rarity === tier).length;
          return (
            <button
              key={tier}
              type="button"
              className={`filter-chip ${rarityFilter === tier ? 'active' : ''}`}
              onClick={() => setRarityFilter(tier)}
            >
              {tier} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-box">
          <div className="empty-emoji" style={{ display: 'flex', justifyContent: 'center', gap: 14, color: '#1F8A8C' }}>
            <Gem size={42} />
            <Shell size={42} color="#F28F3B" />
          </div>
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>
            {treasures.length === 0 ? '宝箱还是空空的哦' : '没有符合筛选条件的宝贝'}
          </div>
          <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 16px' }}>
            {treasures.length === 0
              ? '快去捡一块有趣的石头或贝壳，拍张照看看它的稀有度吧！'
              : '试试切换上面的分类或稀有度标签查看全部藏品。'}
          </p>
          {treasures.length === 0 && (
            <button
              type="button"
              className="btn-solid btn-teal"
              onClick={onGoHome}
            >
              <Sparkles size={16} /> 去拍第一个宝贝
            </button>
          )}
        </div>
      ) : (
        <div className="treasure-grid">
          {filtered.map((item) => {
            const meta = RARITY_META[item.rarity];
            const dateStr = new Date(item.createdAt).toLocaleDateString('zh-CN', {
              month: 'numeric',
              day: 'numeric',
            });
            return (
              <button
                key={item.id}
                type="button"
                className="treasure-card-mini"
                style={{ borderColor: meta.borderColor }}
                onClick={() => onOpenTreasure(item)}
              >
                <div className="treasure-mini-img-box">
                  <img src={item.thumbnailDataUrl} alt={item.name} />
                  <span
                    className="thumb-rarity-tag"
                    style={{ background: meta.badgeBg }}
                  >
                    {item.rarity}
                  </span>
                  {item.isFavorite && (
                    <span className="mini-fav-badge">
                      <Heart size={12} fill="#E11D48" />
                    </span>
                  )}
                  <span className="mini-score-pill">{item.score}分</span>
                </div>
                <div className="treasure-mini-body">
                  <div className="treasure-mini-name">{item.name}</div>
                  <div className="treasure-mini-meta">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {item.category === 'shell' ? <Shell size={12} /> : <Gem size={12} />}
                      {item.category === 'shell' ? '贝壳' : '石头'}
                    </span>
                    <span>{dateStr}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
