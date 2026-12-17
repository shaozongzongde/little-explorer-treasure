import {
  Camera,
  Compass,
  Gem,
  Image as ImageIcon,
  Shell,
  Sparkles,
  WifiOff,
  Wand2,
} from 'lucide-react';
import type {
  AppSettings,
  CategoryPreference,
  TreasureItem,
} from '../types/treasure';
import { RARITY_META, RARITY_ORDER } from '../engine/rarityConfig';
import { DEMO_SAMPLES } from '../engine/demoSamples';

interface HomeTabProps {
  settings: AppSettings;
  preference: CategoryPreference;
  onPreferenceChange: (pref: CategoryPreference) => void;
  treasures: TreasureItem[];
  onCaptureCamera: () => void;
  onPickGallery: () => void;
  onRunDemo: (dataUrl: string, category: 'stone' | 'shell') => void;
  onOpenTreasure: (item: TreasureItem) => void;
  onGoCollection: () => void;
  onGoSettings: () => void;
}

export function HomeTab({
  settings,
  preference,
  onPreferenceChange,
  treasures,
  onCaptureCamera,
  onPickGallery,
  onRunDemo,
  onOpenTreasure,
  onGoCollection,
  onGoSettings,
}: HomeTabProps) {
  const aiActive = settings.aiEnabled && settings.aiApiKey.trim().length > 0;
  const recent = treasures.slice(0, 3);

  return (
    <div>
      <header className="top-bar">
        <div className="brand-wrap">
          <div className="brand-icon">
            <Compass size={23} />
          </div>
          <div>
            <div className="brand-title">小小寻宝家</div>
            <div className="brand-sub">
              {settings.explorerName} · 已收录 {treasures.length} 件宝贝
            </div>
          </div>
        </div>
        <button
          type="button"
          className={`engine-pill ${aiActive ? 'ai-active' : ''}`}
          onClick={onGoSettings}
        >
          {aiActive ? <Wand2 size={13} /> : <WifiOff size={13} />}
          {aiActive ? 'AI 鉴宝' : '离线模式'}
        </button>
      </header>

      <section className="hero-card">
        <div className="hero-kicker">
          <Sparkles size={13} /> 贝石自然博物馆 · 拍照即鉴宝
        </div>
        <h1 className="hero-heading">捡到神奇石头或贝壳了吗？</h1>
        <p className="hero-desc">
          拍张清楚的近景照片，看看大自然送你的宝贝有多稀有，还能解锁科普小知识！
        </p>

        <div className="category-switch" role="group" aria-label="宝贝类型">
          <button
            type="button"
            className={`cat-btn ${preference === 'auto' ? 'active' : ''}`}
            onClick={() => onPreferenceChange('auto')}
          >
            <Sparkles size={14} />
            自动猜猜
          </button>
          <button
            type="button"
            className={`cat-btn ${preference === 'stone' ? 'active' : ''}`}
            onClick={() => onPreferenceChange('stone')}
          >
            <Gem size={14} />
            神奇石头
          </button>
          <button
            type="button"
            className={`cat-btn ${preference === 'shell' ? 'active' : ''}`}
            onClick={() => onPreferenceChange('shell')}
          >
            <Shell size={14} />
            海边贝壳
          </button>
        </div>

        <div className="capture-actions">
          <button
            type="button"
            className="btn-primary-capture"
            onClick={onCaptureCamera}
          >
            <Camera size={21} />
            拍照鉴宝
          </button>
          <button
            type="button"
            className="btn-secondary-capture"
            onClick={onPickGallery}
          >
            <ImageIcon size={18} />
            选照片
          </button>
        </div>
      </section>

      <section className="section-card">
        <div className="section-header">
          <div className="section-title">
            <Sparkles size={16} color="#F28F3B" />
            还没出门？先试试示例宝贝
          </div>
        </div>
        <div className="demo-grid">
          {DEMO_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="demo-btn"
              onClick={() => onRunDemo(sample.generateDataUrl(), sample.category)}
            >
              <span
                className="demo-dot"
                style={{
                  background:
                    sample.category === 'stone' ? '#FCE7D6' : '#FFE4EC',
                  color: sample.category === 'stone' ? '#C2410C' : '#BE185D',
                }}
              >
                {sample.category === 'stone' ? (
                  <Gem size={15} />
                ) : (
                  <Shell size={15} />
                )}
              </span>
              <span>{sample.label}</span>
            </button>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="section-card">
          <div className="section-header">
            <div className="section-title">🎒 最近收入宝箱</div>
            <button
              type="button"
              className="section-link"
              onClick={onGoCollection}
            >
              全部图鉴 →
            </button>
          </div>
          <div className="recent-strip">
            {recent.map((item) => {
              const meta = RARITY_META[item.rarity];
              return (
                <button
                  key={item.id}
                  type="button"
                  className="recent-thumb-card"
                  onClick={() => onOpenTreasure(item)}
                >
                  <div className="recent-thumb-wrap">
                    <img src={item.thumbnailDataUrl} alt={item.name} />
                    <span
                      className="thumb-rarity-tag"
                      style={{ background: meta.badgeBg }}
                    >
                      {item.rarity}
                    </span>
                  </div>
                  <div className="recent-thumb-name">{item.name}</div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="section-card">
        <div className="section-header">
          <div className="section-title">🏅 五大稀有度图鉴等级</div>
        </div>
        <div className="rarity-legend">
          {[...RARITY_ORDER].reverse().map((tier) => {
            const meta = RARITY_META[tier];
            return (
              <div key={tier} className="rarity-legend-item">
                <span
                  className="rarity-pill-mini"
                  style={{ background: meta.badgeBg }}
                >
                  {tier}
                </span>
                <div className="rarity-legend-name">{meta.label}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
